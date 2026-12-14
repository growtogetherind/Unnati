import {
  addDoc,
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, isFirebaseConfigured, storage } from '@/firebase/config';

function sortByCreatedAtDesc(items) {
  return [...items].sort((a, b) => {
    const tA = a.createdAt?.toMillis ? a.createdAt.toMillis() : new Date(a.createdAt || 0).getTime();
    const tB = b.createdAt?.toMillis ? b.createdAt.toMillis() : new Date(b.createdAt || 0).getTime();
    return tB - tA;
  });
}

export async function uploadUserFile(file, folder = 'resumes', userId = 'anon') {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  if (
    cloudName &&
    uploadPreset &&
    cloudName !== 'your_cloudinary_cloud_name' &&
    uploadPreset !== 'your_unsigned_upload_preset'
  ) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);
    formData.append('folder', `unnati/${folder}/${userId}`);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
      method: 'POST',
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || 'Cloudinary upload failed.');
    }
    return data.secure_url;
  }

  if (storage) {
    const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const fileRef = ref(storage, `${folder}/${userId}/${safeName}`);
    await uploadBytes(fileRef, file);
    return getDownloadURL(fileRef);
  }

  throw new Error(
    'No file upload provider configured. Add VITE_CLOUDINARY_CLOUD_NAME & VITE_CLOUDINARY_UPLOAD_PRESET in .env, or paste a Google Drive link.'
  );
}

export async function getStudentBookings(studentId) {
  if (!isFirebaseConfigured || !db || !studentId) return [];
  const q = query(collection(db, 'bookings'), where('studentId', '==', studentId));
  const snap = await getDocs(q);
  return sortByCreatedAtDesc(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
}

export function subscribeStudentCollection(collectionName, studentId, onData, onError) {
  if (!isFirebaseConfigured || !db || !studentId) {
    onData([]);
    return () => {};
  }
  const q = query(collection(db, collectionName), where('studentId', '==', studentId));
  return onSnapshot(
    q,
    (snap) => {
      const list = sortByCreatedAtDesc(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      onData(list);
    },
    (err) => {
      console.warn(`Realtime listener error on ${collectionName}:`, err.message);
      onError?.(err);
    }
  );
}

export async function getConsultantBookings(consultantId) {
  if (!isFirebaseConfigured || !db || !consultantId) return [];
  const q = query(collection(db, 'bookings'), where('consultantId', '==', consultantId));
  const snap = await getDocs(q);
  return sortByCreatedAtDesc(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
}

export async function updateBookingStatus(bookingId, status, extra = {}) {
  if (!db) throw new Error('Firebase is not configured.');
  await updateDoc(doc(db, 'bookings', bookingId), {
    status,
    ...extra,
    updatedAt: serverTimestamp(),
  });
}

export async function getStudentReports(studentId) {
  if (!isFirebaseConfigured || !db || !studentId) return [];
  const q = query(collection(db, 'consultationReports'), where('studentId', '==', studentId));
  const snap = await getDocs(q);
  return sortByCreatedAtDesc(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
}

export async function getStudentMaterials(studentId) {
  if (!isFirebaseConfigured || !db || !studentId) return [];
  const q = query(collection(db, 'studentMaterials'), where('studentId', '==', studentId));
  const snap = await getDocs(q);
  return sortByCreatedAtDesc(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
}

export async function submitConsultationReport(payload) {
  if (!db) throw new Error('Firebase is not configured.');
  const docRef = await addDoc(collection(db, 'consultationReports'), {
    ...payload,
    createdAt: serverTimestamp(),
  });
  if (payload.bookingId) {
    await updateDoc(doc(db, 'bookings', payload.bookingId), {
      status: 'Completed',
      reportId: docRef.id,
      updatedAt: serverTimestamp(),
    });
  }
  return docRef.id;
}

export async function submitReview(payload) {
  if (!db) throw new Error('Firebase is not configured.');
  const refDoc = await addDoc(collection(db, 'reviews'), {
    ...payload,
    createdAt: serverTimestamp(),
  });
  return refDoc.id;
}

export async function requestBookingRefund({ bookingId, studentId, studentName, amount, reason }) {
  if (!db) throw new Error('Firebase is not configured.');
  await addDoc(collection(db, 'refundRequests'), {
    bookingId,
    studentId,
    studentName,
    amount,
    reason,
    status: 'pending',
    createdAt: serverTimestamp(),
  });
  await updateDoc(doc(db, 'bookings', bookingId), {
    status: 'Refund Requested',
    refundReason: reason,
    updatedAt: serverTimestamp(),
  });
}

export async function getUserNotifications(userId) {
  if (!isFirebaseConfigured || !db || !userId) return [];
  const q = query(collection(db, 'notifications'), where('userId', '==', userId));
  const snap = await getDocs(q);
  return sortByCreatedAtDesc(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
}

export function subscribeUserNotifications(userId, onData) {
  if (!isFirebaseConfigured || !db || !userId) {
    onData([]);
    return () => {};
  }
  const q = query(collection(db, 'notifications'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      onData(sortByCreatedAtDesc(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
    },
    (err) => {
      console.warn('Notifications listener error:', err.message);
    }
  );
}

export async function markNotificationRead(notifId) {
  if (!db || !notifId) return;
  await updateDoc(doc(db, 'notifications', notifId), { read: true });
}

export async function markAllNotificationsRead(unreadIds = []) {
  if (!db || !unreadIds.length) return;
  const batch = writeBatch(db);
  unreadIds.slice(0, 100).forEach((id) => {
    batch.update(doc(db, 'notifications', id), { read: true });
  });
  await batch.commit();
}

export async function submitContactInquiry(payload) {
  if (!isFirebaseConfigured || !db) return 'local-demo-inquiry';
  const refDoc = await addDoc(collection(db, 'notifications'), {
    type: 'contact_inquiry',
    userId: 'admin',
    ...payload,
    read: false,
    createdAt: serverTimestamp(),
  });
  return refDoc.id;
}

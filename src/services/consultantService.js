import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/firebase/config';
import { SEED_CONSULTANTS } from '@/utils/constants';

export async function getApprovedConsultants() {
  if (!isFirebaseConfigured || !db) {
    return SEED_CONSULTANTS;
  }
  try {
    const q = query(
      collection(db, 'consultants'),
      where('approvalStatus', '==', 'approved')
    );
    const snap = await getDocs(q);
    if (snap.empty) return SEED_CONSULTANTS;
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.warn('Falling back to default consultants:', err.message);
    return SEED_CONSULTANTS;
  }
}

export async function getConsultantById(consultantId) {
  if (!isFirebaseConfigured || !db) {
    return SEED_CONSULTANTS.find((c) => c.id === consultantId) || null;
  }
  const snap = await getDoc(doc(db, 'consultants', consultantId));
  if (snap.exists()) {
    return { id: snap.id, ...snap.data() };
  }
  return SEED_CONSULTANTS.find((c) => c.id === consultantId) || null;
}

export async function updateConsultantProfile(consultantId, data) {
  if (!db) throw new Error('Firebase is not configured.');
  const ref = doc(db, 'consultants', consultantId);
  await updateDoc(ref, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function getConsultantAvailability(consultantId, dateStr) {
  if (!isFirebaseConfigured || !db) return null;
  const slotDocId = `${consultantId}_${dateStr}`;
  const snap = await getDoc(doc(db, 'availability', slotDocId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function setConsultantAvailability(consultantId, dateStr, slots) {
  if (!db) throw new Error('Firebase is not configured.');
  const slotDocId = `${consultantId}_${dateStr}`;
  await setDoc(
    doc(db, 'availability', slotDocId),
    {
      consultantId,
      date: dateStr,
      slots,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function getBookedSlotsForDate(consultantId, dateStr) {
  if (!isFirebaseConfigured || !db) return [];
  const q = query(
    collection(db, 'bookings'),
    where('consultantId', '==', consultantId),
    where('date', '==', dateStr)
  );
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => d.data())
    .filter((b) => b.status === 'Confirmed' || b.status === 'Pending Payment')
    .map((b) => b.timeSlot);
}

export async function getConsultantReviews(consultantId) {
  if (!isFirebaseConfigured || !db) return [];
  const q = query(collection(db, 'reviews'), where('consultantId', '==', consultantId));
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => {
      const tA = a.createdAt?.toMillis ? a.createdAt.toMillis() : new Date(a.createdAt || 0).getTime();
      const tB = b.createdAt?.toMillis ? b.createdAt.toMillis() : new Date(b.createdAt || 0).getTime();
      return tB - tA;
    });
}

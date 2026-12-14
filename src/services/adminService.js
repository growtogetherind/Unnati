import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions, isFirebaseConfigured } from '@/firebase/config';
import { SEED_CONSULTANTS, SERVICE_CATEGORIES } from '@/utils/constants';

export async function fetchAdminOverviewData() {
  if (!isFirebaseConfigured || !db) {
    return {
      users: [
        { id: 'u-1', name: 'Siddharth Verma', email: 'siddharth@nit.edu.in', role: 'student', disabled: false },
        { id: 'u-2', name: 'Meera Krishnan', email: 'meera@example.com', role: 'student', disabled: false },
        { id: 'c-ananya-sharma', name: 'Ananya Sharma', email: 'ananya.sharma@unnati.in', role: 'consultant', disabled: false },
        { id: 'u-admin', name: 'Platform Admin', email: 'admin@unnaticareer.in', role: 'admin', disabled: false },
      ],
      consultants: [
        ...SEED_CONSULTANTS,
        {
          id: 'c-pending-1',
          name: 'Karan Malhotra',
          email: 'karan.m@example.com',
          headline: 'Engineering Manager @ Swiggy | System Design Coach',
          approvalStatus: 'pending',
          pricePer30Min: 999,
          pricePer45Min: 1399,
        },
      ],
      bookings: [
        {
          id: 'bk-101',
          date: '2026-12-14',
          timeSlot: '05:00 PM',
          studentName: 'Siddharth Verma',
          consultantName: 'Ananya Sharma',
          serviceTitle: 'Mock Interview (Paid)',
          amount: 1399,
          status: 'Confirmed',
          meetingLink: 'https://meet.google.com/unn-demo-101',
        },
        {
          id: 'bk-102',
          date: '2026-12-15',
          timeSlot: '11:00 AM',
          studentName: 'Meera Krishnan',
          consultantName: 'Rohan Mehta',
          serviceTitle: 'Resume & LinkedIn Review',
          amount: 899,
          status: 'Completed',
          meetingLink: 'https://meet.google.com/unn-demo-102',
        },
      ],
      payments: [
        {
          id: 'pay_demo_101',
          orderId: 'order_demo_101',
          paymentId: 'pay_demo_101',
          serviceTitle: 'Mock Interview (Paid)',
          amount: 1399,
          status: 'paid',
          createdAt: new Date().toISOString(),
        },
        {
          id: 'pay_demo_102',
          orderId: 'order_demo_102',
          paymentId: 'pay_demo_102',
          serviceTitle: 'Resume & LinkedIn Review',
          amount: 899,
          status: 'paid',
          createdAt: new Date().toISOString(),
        },
      ],
      services: SERVICE_CATEGORIES,
      refundRequests: [
        {
          id: 'ref-1',
          bookingId: 'bk-101',
          studentName: 'Siddharth Verma',
          amount: 1399,
          reason: 'Rescheduling due to campus exam clash',
          status: 'pending',
          createdAt: new Date().toISOString(),
        },
      ],
      reviews: [
        {
          id: 'rev-1',
          studentName: 'Siddharth Verma',
          rating: 5,
          comment: 'Detailed system design feedback and very practical roadmap.',
          createdAt: new Date().toISOString(),
        },
      ],
      coupons: [],
      payouts: [],
      inquiries: [],
      materials: [],
      reports: [],
    };
  }

  const [
    usersSnap,
    consultantsSnap,
    bookingsSnap,
    paymentsSnap,
    servicesSnap,
    refundsSnap,
    reviewsSnap,
    couponsSnap,
    payoutsSnap,
    inquiriesSnap,
    materialsSnap,
    reportsSnap,
  ] = await Promise.allSettled([
    getDocs(collection(db, 'users')),
    getDocs(collection(db, 'consultants')),
    getDocs(query(collection(db, 'bookings'), orderBy('createdAt', 'desc'))),
    getDocs(query(collection(db, 'payments'), orderBy('createdAt', 'desc'))),
    getDocs(collection(db, 'services')),
    getDocs(query(collection(db, 'refundRequests'), orderBy('createdAt', 'desc'))),
    getDocs(query(collection(db, 'reviews'), orderBy('createdAt', 'desc'))),
    getDocs(collection(db, 'coupons')),
    getDocs(query(collection(db, 'payouts'), orderBy('createdAt', 'desc'))),
    getDocs(query(collection(db, 'notifications'), where('type', '==', 'contact_inquiry'))),
    getDocs(query(collection(db, 'studentMaterials'), orderBy('createdAt', 'desc'))),
    getDocs(query(collection(db, 'consultationReports'), orderBy('createdAt', 'desc'))),
  ]);

  const mapDocs = (res) =>
    res.status === 'fulfilled' ? res.value.docs.map((d) => ({ id: d.id, ...d.data() })) : [];

  return {
    users: mapDocs(usersSnap),
    consultants: mapDocs(consultantsSnap),
    bookings: mapDocs(bookingsSnap),
    payments: mapDocs(paymentsSnap),
    services:
      servicesSnap.status === 'fulfilled' && !servicesSnap.value.empty
        ? servicesSnap.value.docs.map((d) => ({ id: d.id, ...d.data() }))
        : SERVICE_CATEGORIES,
    refundRequests: mapDocs(refundsSnap),
    reviews: mapDocs(reviewsSnap),
    coupons: mapDocs(couponsSnap),
    payouts: mapDocs(payoutsSnap),
    inquiries: mapDocs(inquiriesSnap),
    materials: mapDocs(materialsSnap),
    reports: mapDocs(reportsSnap),
  };
}

export async function updateConsultantApproval(consultantId, approvalStatus) {
  if (!db) throw new Error('Firebase is not configured.');
  await updateDoc(doc(db, 'consultants', consultantId), {
    approvalStatus,
    isActive: approvalStatus === 'approved',
    updatedAt: serverTimestamp(),
  });
}

export async function setUserRole(targetUid, role) {
  if (functions) {
    try {
      const fn = httpsCallable(functions, 'adminSetUserRole');
      const res = await fn({ targetUid, role });
      return res.data;
    } catch (err) {
      console.warn('adminSetUserRole fallback to Firestore:', err.message);
    }
  }
  if (!db) throw new Error('Firebase is not configured.');
  await updateDoc(doc(db, 'users', targetUid), {
    role,
    updatedAt: serverTimestamp(),
  });
  return { ok: true };
}

export async function toggleUserDisabled(targetUid, disabled) {
  if (functions) {
    const fn = httpsCallable(functions, 'adminToggleUserDisabled');
    const res = await fn({ targetUid, disabled });
    return res.data;
  }
  if (!db) throw new Error('Firebase is not configured.');
  await updateDoc(doc(db, 'users', targetUid), {
    disabled,
    updatedAt: serverTimestamp(),
  });
  return { ok: true };
}

export async function manageBookingAdmin(bookingId, { status, meetingLink }) {
  if (functions) {
    try {
      const fn = httpsCallable(functions, 'adminManageBooking');
      const res = await fn({ bookingId, status, meetingLink });
      return res.data;
    } catch (err) {
      console.warn('adminManageBooking fallback to Firestore:', err.message);
    }
  }
  if (!db) throw new Error('Firebase is not configured.');
  const updates = { updatedAt: serverTimestamp() };
  if (status) updates.status = status;
  if (typeof meetingLink === 'string') updates.meetingLink = meetingLink;
  await updateDoc(doc(db, 'bookings', bookingId), updates);
  return { ok: true };
}

export async function deleteReviewAdmin(reviewId) {
  if (functions) {
    try {
      const fn = httpsCallable(functions, 'adminDeleteReview');
      const res = await fn({ reviewId });
      return res.data;
    } catch (err) {
      console.warn('adminDeleteReview fallback to Firestore:', err.message);
    }
  }
  if (!db) throw new Error('Firebase is not configured.');
  await deleteDoc(doc(db, 'reviews', reviewId));
  return { ok: true };
}

export async function updateServicePricing(serviceId, updates) {
  if (!db) throw new Error('Firebase is not configured.');
  await setDoc(
    doc(db, 'services', serviceId),
    {
      ...updates,
      id: serviceId,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function processRefundRequest(refundId, bookingId, decision) {
  if (functions) {
    try {
      const fn = httpsCallable(functions, 'processRefundDecision');
      const res = await fn({ refundId, bookingId, decision });
      return res.data;
    } catch (err) {
      console.warn('Cloud function fallback to Firestore update:', err.message);
    }
  }
  if (!db) throw new Error('Firebase is not configured.');
  await updateDoc(doc(db, 'refundRequests', refundId), {
    status: decision,
    processedAt: serverTimestamp(),
  });
  await updateDoc(doc(db, 'bookings', bookingId), {
    status: decision === 'approved' ? 'Cancelled' : 'Confirmed',
    updatedAt: serverTimestamp(),
  });
  return { ok: true };
}

export async function seedInitialCatalog() {
  if (!db) throw new Error('Firebase is not configured.');
  await Promise.all([
    ...SERVICE_CATEGORIES.map((s) =>
      setDoc(doc(db, 'services', s.id), { ...s, updatedAt: serverTimestamp() }, { merge: true })
    ),
    ...SEED_CONSULTANTS.map((c) =>
      setDoc(doc(db, 'consultants', c.id), { ...c, updatedAt: serverTimestamp() }, { merge: true })
    ),
  ]);
}

export async function saveCoupon({ code, discountType, value, maxUses }) {
  if (!db) throw new Error('Firebase is not configured.');
  const cleanCode = String(code || '').trim().toUpperCase();
  if (cleanCode.length < 2) throw new Error('Coupon code must be at least 2 characters.');
  await setDoc(
    doc(db, 'coupons', cleanCode),
    {
      code: cleanCode,
      discountType: discountType === 'flat' ? 'flat' : 'percent',
      value: Number(value) || 10,
      maxUses: Number(maxUses) || 100,
      usedCount: 0,
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
  return cleanCode;
}

export async function toggleCouponStatus(code, isActive) {
  if (!db) throw new Error('Firebase is not configured.');
  await updateDoc(doc(db, 'coupons', code), {
    isActive,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteCouponAdmin(code) {
  if (!db) throw new Error('Firebase is not configured.');
  await deleteDoc(doc(db, 'coupons', code));
}

export async function validateCouponCode(code) {
  if (!db) throw new Error('Firebase is not configured.');
  const cleanCode = String(code || '').trim().toUpperCase();
  if (!cleanCode) return null;
  const snap = await getDoc(doc(db, 'coupons', cleanCode));
  if (!snap.exists()) throw new Error('Invalid promo code.');
  const c = snap.data();
  if (!c.isActive) throw new Error('This promo code is currently paused.');
  if (c.maxUses && (c.usedCount || 0) >= c.maxUses) {
    throw new Error('This promo code has reached its usage limit.');
  }
  return c;
}

export async function markPayoutPaidAdmin(payload) {
  if (functions) {
    try {
      const fn = httpsCallable(functions, 'adminMarkPayoutPaid');
      const res = await fn(payload);
      return res.data;
    } catch (err) {
      console.warn('adminMarkPayoutPaid fallback to Firestore:', err.message);
    }
  }
  if (!db) throw new Error('Firebase is not configured.');
  await addDoc(collection(db, 'payouts'), {
    ...payload,
    status: 'paid',
    createdAt: serverTimestamp(),
  });
  return { ok: true };
}

export async function sendBroadcastAdmin({ targetRole, title, message }) {
  if (functions) {
    try {
      const fn = httpsCallable(functions, 'adminSendBroadcast');
      const res = await fn({ targetRole, title, message });
      return res.data;
    } catch (err) {
      console.warn('adminSendBroadcast fallback to Firestore batch:', err.message);
    }
  }
  if (!db) throw new Error('Firebase is not configured.');
  const usersQuery =
    targetRole === 'student' || targetRole === 'consultant'
      ? query(collection(db, 'users'), where('role', '==', targetRole))
      : collection(db, 'users');
  const snap = await getDocs(usersQuery);
  const batch = writeBatch(db);
  let count = 0;

  snap.docs.forEach((docSnap) => {
    if (count >= 450) return;
    const ref = doc(collection(db, 'notifications'));
    batch.set(ref, {
      userId: docSnap.id,
      type: 'announcement',
      title: String(title || '').trim(),
      message: String(message || '').trim(),
      read: false,
      createdAt: serverTimestamp(),
    });
    count += 1;
  });

  if (count > 0) await batch.commit();
  return { ok: true, sentCount: count };
}

export async function markInquiryResolvedAdmin(inquiryId) {
  if (!db) throw new Error('Firebase is not configured.');
  await updateDoc(doc(db, 'notifications', inquiryId), {
    read: true,
    resolvedAt: serverTimestamp(),
  });
}

export async function getPublicServices() {
  if (!isFirebaseConfigured || !db) return SERVICE_CATEGORIES;
  try {
    const snap = await getDocs(collection(db, 'services'));
    if (snap.empty) return SERVICE_CATEGORIES;
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.warn('Using default services:', err.message);
    return SERVICE_CATEGORIES;
  }
}

export async function sendStudentMaterialAdmin({
  studentId,
  studentName,
  title,
  notes,
  fileUrl,
}) {
  if (!db) throw new Error('Firebase is not configured.');
  if (!studentId || !title || !fileUrl) {
    throw new Error('Student, title, and material file/link are required.');
  }
  const refDoc = await addDoc(collection(db, 'studentMaterials'), {
    studentId,
    studentName: studentName || 'Student',
    title: title.trim(),
    notes: (notes || '').trim(),
    fileUrl: fileUrl.trim(),
    createdAt: serverTimestamp(),
  });
  await addDoc(collection(db, 'notifications'), {
    userId: studentId,
    type: 'material_received',
    title: 'New Study Material',
    message: `Admin sent you "${title.trim()}". Check Study Materials in your dashboard.`,
    read: false,
    createdAt: serverTimestamp(),
  });
  return refDoc.id;
}

export async function deleteStudentMaterialAdmin(materialId) {
  if (!db) throw new Error('Firebase is not configured.');
  await deleteDoc(doc(db, 'studentMaterials', materialId));
}

export async function createAdminBooking({
  studentId,
  studentName,
  studentEmail,
  consultantId,
  consultantName,
  serviceId,
  serviceTitle,
  duration,
  date,
  timeSlot,
  amount,
  meetingLink,
  status = 'Confirmed',
}) {
  if (!db) throw new Error('Firebase is not configured.');
  const refDoc = await addDoc(collection(db, 'bookings'), {
    studentId,
    studentName: studentName || 'Student',
    studentEmail: studentEmail || '',
    consultantId,
    consultantName: consultantName || 'Career Mentor',
    serviceId,
    serviceTitle,
    duration: Number(duration || 45),
    date,
    timeSlot,
    amount: Number(amount || 0),
    currency: 'INR',
    status,
    meetingLink: (meetingLink || '').trim(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  await addDoc(collection(db, 'notifications'), {
    userId: studentId,
    type: 'booking_confirmed',
    title: 'New Appointment Scheduled',
    message: `${serviceTitle} with ${consultantName || 'Mentor'} on ${date} at ${timeSlot}.`,
    read: false,
    createdAt: serverTimestamp(),
  });
  return refDoc.id;
}

export async function sendAdminReport({
  studentId,
  consultantId,
  consultantName,
  bookingId = 'admin-assigned',
  title,
  overallScore,
  strengths,
  improvements,
  actionPlan,
}) {
  if (!db) throw new Error('Firebase is not configured.');
  const refDoc = await addDoc(collection(db, 'consultationReports'), {
    bookingId: bookingId || 'admin-assigned',
    studentId,
    consultantId: consultantId || 'admin',
    consultantName: consultantName || 'Unnati Mentor',
    title: title.trim(),
    overallScore: Number(overallScore || 8),
    strengths: strengths.trim(),
    improvements: improvements.trim(),
    actionPlan: actionPlan.trim(),
    createdAt: serverTimestamp(),
  });
  await addDoc(collection(db, 'notifications'), {
    userId: studentId,
    type: 'report_ready',
    title: 'New Evaluation Report',
    message: `Your evaluation report "${title.trim()}" (${overallScore}/10) is ready to view.`,
    read: false,
    createdAt: serverTimestamp(),
  });
  return refDoc.id;
}

export async function deleteAdminReport(reportId) {
  if (!db) throw new Error('Firebase is not configured.');
  await deleteDoc(doc(db, 'consultationReports', reportId));
}

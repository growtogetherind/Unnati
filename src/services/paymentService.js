import { httpsCallable } from 'firebase/functions';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db, functions, isFirebaseConfigured } from '@/firebase/config';

export async function createRazorpayOrder(bookingPayload) {
  if (!isFirebaseConfigured || !functions) {
    throw new Error('Firebase Cloud Functions are not configured.');
  }
  const fn = httpsCallable(functions, 'createRazorpayOrder');
  const result = await fn(bookingPayload);
  return result.data;
}

export async function verifyRazorpayPayment(verificationPayload) {
  if (!isFirebaseConfigured || !functions) {
    throw new Error('Firebase Cloud Functions are not configured.');
  }
  const fn = httpsCallable(functions, 'verifyRazorpayPayment');
  const result = await fn(verificationPayload);
  return result.data;
}

export async function getStudentPayments(studentId) {
  if (!isFirebaseConfigured || !db || !studentId) return [];
  const q = query(collection(db, 'payments'), where('studentId', '==', studentId));
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => {
      const tA = a.createdAt?.toMillis ? a.createdAt.toMillis() : new Date(a.createdAt || 0).getTime();
      const tB = b.createdAt?.toMillis ? b.createdAt.toMillis() : new Date(b.createdAt || 0).getTime();
      return tB - tA;
    });
}

export function launchRazorpayCheckout({
  orderId,
  amountInPaise,
  currency = 'INR',
  name = 'Unnati Career Consultancy',
  description,
  prefill,
  onSuccess,
  onFailure,
}) {
  if (typeof window === 'undefined' || !window.Razorpay) {
    throw new Error('Razorpay SDK failed to load. Please refresh and try again.');
  }

  const key = import.meta.env.VITE_RAZORPAY_KEY_ID;
  if (!key || key === 'rzp_test_your_key_id') {
    throw new Error('VITE_RAZORPAY_KEY_ID is not configured in .env.');
  }

  const options = {
    key,
    amount: amountInPaise,
    currency,
    name,
    description,
    order_id: orderId,
    prefill,
    theme: { color: '#4f46e5' },
    handler: (response) => onSuccess?.(response),
    modal: {
      ondismiss: () => onFailure?.(new Error('Payment window closed before completion.')),
    },
  };

  const rzp = new window.Razorpay(options);
  rzp.on('payment.failed', (resp) => {
    onFailure?.(new Error(resp?.error?.description || 'Payment failed'));
  });
  rzp.open();
}

const crypto = require('crypto');
const { onCall, onRequest, HttpsError } = require('firebase-functions/v2/https');
const { setGlobalOptions } = require('firebase-functions/v2');
const { defineSecret } = require('firebase-functions/params');
const admin = require('firebase-admin');
const Razorpay = require('razorpay');

admin.initializeApp();
const db = admin.firestore();

const RAZORPAY_KEY_ID = defineSecret('RAZORPAY_KEY_ID');
const RAZORPAY_KEY_SECRET = defineSecret('RAZORPAY_KEY_SECRET');

setGlobalOptions({ region: 'asia-south1' });

function getRazorpayClient() {
  const key_id = RAZORPAY_KEY_ID.value() || process.env.RAZORPAY_KEY_ID;
  const key_secret = RAZORPAY_KEY_SECRET.value() || process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) {
    throw new HttpsError('failed-precondition', 'Razorpay server keys are not configured.');
  }
  return new Razorpay({ key_id, key_secret });
}

exports.createRazorpayOrder = onCall(
  { secrets: [RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET] },
  async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'You must be signed in to book a session.');
  }

  const {
    consultantId,
    consultantName,
    serviceId,
    serviceTitle,
    duration,
    date,
    timeSlot,
    notes = '',
    resumeUrl = '',
    couponCode = '',
  } = request.data || {};

  if (!consultantId || !serviceId || !duration || !date || !timeSlot) {
    throw new HttpsError('invalid-argument', 'Missing required booking fields.');
  }

  const uid = request.auth.uid;
  const userSnap = await db.collection('users').doc(uid).get();
  const userData = userSnap.exists ? userSnap.data() : {};

  const consultantSnap = await db.collection('consultants').doc(consultantId).get();
  if (!consultantSnap.exists) {
    throw new HttpsError('not-found', 'Consultant not found.');
  }
  const consultant = consultantSnap.data();

  const durationNum = Number(duration);
  let amount = consultant.pricePer45Min || 1199;
  if (durationNum === 30) amount = consultant.pricePer30Min || 799;
  if (durationNum === 60) amount = consultant.pricePer60Min || 1499;

  let appliedCoupon = '';
  let discountAmount = 0;
  const cleanCode = String(couponCode || '').trim().toUpperCase();
  if (cleanCode) {
    const couponSnap = await db.collection('coupons').doc(cleanCode).get();
    if (couponSnap.exists) {
      const c = couponSnap.data();
      if (c.isActive && (!c.maxUses || (c.usedCount || 0) < c.maxUses)) {
        discountAmount =
          c.discountType === 'percent'
            ? Math.round((amount * Number(c.value || 0)) / 100)
            : Math.round(Number(c.value || 0));
        discountAmount = Math.min(discountAmount, Math.max(0, amount - 1));
        amount = Math.max(1, amount - discountAmount);
        appliedCoupon = cleanCode;
        await db
          .collection('coupons')
          .doc(cleanCode)
          .update({ usedCount: admin.firestore.FieldValue.increment(1) });
      }
    }
  }

  const amountInPaise = Math.round(amount * 100);
  const razorpay = getRazorpayClient();

  const bookingRef = db.collection('bookings').doc();
  const slotLockId = `${consultantId}_${date}_${timeSlot.replace(/\s+/g, '_')}`;
  const slotLockRef = db.collection('slotLocks').doc(slotLockId);

  await db.runTransaction(async (tx) => {
    const lockSnap = await tx.get(slotLockRef);
    if (lockSnap.exists && lockSnap.data().status === 'Confirmed') {
      throw new HttpsError('already-exists', 'This time slot has already been booked.');
    }

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `rcpt_${bookingRef.id}`,
      notes: {
        bookingId: bookingRef.id,
        studentId: uid,
        consultantId,
        serviceId,
      },
    });

    tx.set(bookingRef, {
      studentId: uid,
      studentName: userData.name || request.auth.token.name || 'Student',
      studentEmail: request.auth.token.email || '',
      consultantId,
      consultantName: consultantName || consultant.name,
      serviceId,
      serviceTitle,
      duration: durationNum,
      date,
      timeSlot,
      notes,
      resumeUrl,
      amount,
      discountAmount,
      couponCode: appliedCoupon,
      currency: 'INR',
      razorpayOrderId: order.id,
      status: 'Pending Payment',
      meetingLink: '',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    tx.set(slotLockRef, {
      bookingId: bookingRef.id,
      consultantId,
      date,
      timeSlot,
      status: 'Pending Payment',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  });

  const createdBooking = await bookingRef.get();
  return {
    bookingId: bookingRef.id,
    orderId: createdBooking.data().razorpayOrderId,
    amountInPaise,
    currency: 'INR',
  };
});

exports.verifyRazorpayPayment = onCall(
  { secrets: [RAZORPAY_KEY_SECRET] },
  async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Authentication required.');
  }

  const { bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    request.data || {};

  if (!bookingId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    throw new HttpsError('invalid-argument', 'Missing Razorpay verification fields.');
  }

  const secret = RAZORPAY_KEY_SECRET.value() || process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    throw new HttpsError('failed-precondition', 'Razorpay secret not configured.');
  }

  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const isValid =
    expectedSignature.length === razorpay_signature.length &&
    crypto.timingSafeEqual(
      Buffer.from(expectedSignature, 'utf8'),
      Buffer.from(razorpay_signature, 'utf8')
    );

  if (!isValid) {
    throw new HttpsError('permission-denied', 'Invalid Razorpay payment signature.');
  }

  const bookingRef = db.collection('bookings').doc(bookingId);
  const meetingCode = crypto.randomBytes(4).toString('hex');
  const meetingLink = `https://meet.google.com/unn-${meetingCode.slice(0, 4)}-${meetingCode.slice(4)}`;

  await db.runTransaction(async (tx) => {
    const bookingSnap = await tx.get(bookingRef);
    if (!bookingSnap.exists) {
      throw new HttpsError('not-found', 'Booking record not found.');
    }

    const booking = bookingSnap.data();
    if (booking.studentId !== request.auth.uid) {
      throw new HttpsError('permission-denied', 'Unauthorized booking verification.');
    }

    if (booking.razorpayOrderId !== razorpay_order_id) {
      throw new HttpsError('invalid-argument', 'Order ID mismatch.');
    }

    const slotLockId = `${booking.consultantId}_${booking.date}_${booking.timeSlot.replace(/\s+/g, '_')}`;
    const slotLockRef = db.collection('slotLocks').doc(slotLockId);
    const lockSnap = await tx.get(slotLockRef);

    if (
      lockSnap.exists &&
      lockSnap.data().status === 'Confirmed' &&
      lockSnap.data().bookingId !== bookingId
    ) {
      throw new HttpsError('already-exists', 'Slot was already confirmed by another booking.');
    }

    tx.update(bookingRef, {
      status: 'Confirmed',
      razorpayPaymentId: razorpay_payment_id,
      meetingLink,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    tx.set(
      slotLockRef,
      {
        bookingId,
        consultantId: booking.consultantId,
        date: booking.date,
        timeSlot: booking.timeSlot,
        status: 'Confirmed',
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    const paymentRef = db.collection('payments').doc(razorpay_payment_id);
    tx.set(paymentRef, {
      bookingId,
      studentId: booking.studentId,
      consultantId: booking.consultantId,
      serviceTitle: booking.serviceTitle,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      amount: booking.amount,
      currency: 'INR',
      status: 'paid',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    const notifRef = db.collection('notifications').doc();
    tx.set(notifRef, {
      userId: booking.studentId,
      type: 'booking_confirmed',
      title: 'Session Confirmed',
      message: `Your ${booking.serviceTitle} with ${booking.consultantName} on ${booking.date} at ${booking.timeSlot} is confirmed.`,
      read: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  });

  return { verified: true, meetingLink };
});

async function requireAdmin(request) {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Authentication required.');
  }
  const adminSnap = await db.collection('users').doc(request.auth.uid).get();
  if (!adminSnap.exists || adminSnap.data().role !== 'admin') {
    throw new HttpsError('permission-denied', 'Admin access required.');
  }
  return request.auth.uid;
}

exports.processRefundDecision = onCall(
  { secrets: [RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET] },
  async (request) => {
  const adminUid = await requireAdmin(request);

  const { refundId, bookingId, decision } = request.data || {};
  if (!refundId || !bookingId || !['approved', 'rejected'].includes(decision)) {
    throw new HttpsError('invalid-argument', 'Invalid refund decision parameters.');
  }

  let razorpayRefundId = null;
  const bookingSnapPre = await db.collection('bookings').doc(bookingId).get();
  if (decision === 'approved' && bookingSnapPre.exists) {
    const paymentId = bookingSnapPre.data().razorpayPaymentId;
    if (paymentId) {
      const razorpay = getRazorpayClient();
      const rzpRefund = await razorpay.payments.refund(paymentId, {
        notes: { refundId, bookingId, processedBy: adminUid },
      });
      razorpayRefundId = rzpRefund.id;
    }
  }

  await db.runTransaction(async (tx) => {
    const refundRef = db.collection('refundRequests').doc(refundId);
    const bookingRef = db.collection('bookings').doc(bookingId);
    const bookingSnap = await tx.get(bookingRef);

    tx.update(refundRef, {
      status: decision,
      razorpayRefundId,
      processedBy: adminUid,
      processedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    tx.update(bookingRef, {
      status: decision === 'approved' ? 'Cancelled' : 'Confirmed',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    if (decision === 'approved' && bookingSnap.exists) {
      const b = bookingSnap.data();
      const slotLockId = `${b.consultantId}_${b.date}_${b.timeSlot.replace(/\s+/g, '_')}`;
      tx.delete(db.collection('slotLocks').doc(slotLockId));

      if (b.razorpayPaymentId) {
        tx.set(
          db.collection('payments').doc(b.razorpayPaymentId),
          {
            status: 'refunded',
            razorpayRefundId,
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          },
          { merge: true }
        );
      }

      tx.set(db.collection('notifications').doc(), {
        userId: b.studentId,
        type: 'refund_approved',
        title: 'Refund Approved',
        message: `Your refund for ${b.serviceTitle} on ${b.date} has been approved.`,
        read: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }
  });

  return { ok: true, decision, razorpayRefundId };
});

exports.adminSetUserRole = onCall(async (request) => {
  await requireAdmin(request);
  const { targetUid, role } = request.data || {};
  if (!targetUid || !['student', 'consultant', 'admin'].includes(role)) {
    throw new HttpsError('invalid-argument', 'Valid targetUid and role are required.');
  }

  const userRef = db.collection('users').doc(targetUid);
  const userSnap = await userRef.get();
  if (!userSnap.exists) {
    throw new HttpsError('not-found', 'User not found.');
  }

  await userRef.update({
    role,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  await admin.auth().setCustomUserClaims(targetUid, { role });

  if (role === 'consultant') {
    const cRef = db.collection('consultants').doc(targetUid);
    const cSnap = await cRef.get();
    if (!cSnap.exists) {
      const u = userSnap.data();
      await cRef.set({
        userId: targetUid,
        name: u.name || 'Consultant',
        email: u.email || '',
        headline: 'Career & Interview Mentor',
        bio: '',
        expertise: [],
        qualifications: '',
        experienceYears: 3,
        company: '',
        photoURL: u.photoURL || '',
        pricePer30Min: 799,
        pricePer45Min: 1199,
        pricePer60Min: 1499,
        rating: 5.0,
        reviewCount: 0,
        totalSessions: 0,
        approvalStatus: 'approved',
        isActive: true,
        languages: ['English', 'Hindi'],
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }
  }

  return { ok: true, targetUid, role };
});

exports.adminToggleUserDisabled = onCall(async (request) => {
  const adminUid = await requireAdmin(request);
  const { targetUid, disabled } = request.data || {};
  if (!targetUid || typeof disabled !== 'boolean') {
    throw new HttpsError('invalid-argument', 'targetUid and boolean disabled are required.');
  }
  if (targetUid === adminUid) {
    throw new HttpsError('failed-precondition', 'You cannot disable your own admin account.');
  }

  await admin.auth().updateUser(targetUid, { disabled });
  await db.collection('users').doc(targetUid).update({
    disabled,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { ok: true, targetUid, disabled };
});

exports.adminManageBooking = onCall(async (request) => {
  await requireAdmin(request);
  const { bookingId, status, meetingLink } = request.data || {};
  const allowed = ['Pending Payment', 'Confirmed', 'Completed', 'Cancelled', 'Refund Requested'];
  if (!bookingId || (status && !allowed.includes(status))) {
    throw new HttpsError('invalid-argument', 'Invalid bookingId or status.');
  }

  const bookingRef = db.collection('bookings').doc(bookingId);
  const snap = await bookingRef.get();
  if (!snap.exists) {
    throw new HttpsError('not-found', 'Booking not found.');
  }

  const updates = {
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };
  if (status) updates.status = status;
  if (typeof meetingLink === 'string') updates.meetingLink = meetingLink;

  await bookingRef.update(updates);

  if (status === 'Cancelled') {
    const b = snap.data();
    const slotLockId = `${b.consultantId}_${b.date}_${b.timeSlot.replace(/\s+/g, '_')}`;
    await db.collection('slotLocks').doc(slotLockId).delete();
  }

  return { ok: true, bookingId };
});

exports.adminDeleteReview = onCall(async (request) => {
  await requireAdmin(request);
  const { reviewId } = request.data || {};
  if (!reviewId) {
    throw new HttpsError('invalid-argument', 'reviewId is required.');
  }

  const reviewRef = db.collection('reviews').doc(reviewId);
  const reviewSnap = await reviewRef.get();
  if (!reviewSnap.exists) {
    throw new HttpsError('not-found', 'Review not found.');
  }

  const { consultantId } = reviewSnap.data();
  await reviewRef.delete();

  if (consultantId) {
    const remaining = await db
      .collection('reviews')
      .where('consultantId', '==', consultantId)
      .get();
    const count = remaining.size;
    const avg =
      count === 0
        ? 5.0
        : Number(
            (
              remaining.docs.reduce((sum, d) => sum + (Number(d.data().rating) || 5), 0) / count
            ).toFixed(1)
          );
    await db.collection('consultants').doc(consultantId).update({
      rating: avg,
      reviewCount: count,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  }

  return { ok: true, reviewId };
});

exports.adminMarkPayoutPaid = onCall(async (request) => {
  const adminUid = await requireAdmin(request);
  const { consultantId, consultantName, grossAmount, platformFee, netPayout, referenceId } =
    request.data || {};
  if (!consultantId || !netPayout) {
    throw new HttpsError('invalid-argument', 'consultantId and netPayout are required.');
  }

  const payoutRef = db.collection('payouts').doc();
  await payoutRef.set({
    consultantId,
    consultantName: consultantName || 'Consultant',
    grossAmount: Number(grossAmount || 0),
    platformFee: Number(platformFee || 0),
    netPayout: Number(netPayout),
    referenceId: String(referenceId || '').trim(),
    status: 'paid',
    processedBy: adminUid,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  await db.collection('notifications').doc().set({
    userId: consultantId,
    type: 'payout_settled',
    title: 'Payout Settled',
    message: `Your payout of ₹${netPayout} has been processed (Ref: ${referenceId || 'N/A'}).`,
    read: false,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { ok: true, payoutId: payoutRef.id };
});

exports.adminSendBroadcast = onCall(async (request) => {
  await requireAdmin(request);
  const { targetRole = 'all', title, message } = request.data || {};
  if (!title || !message) {
    throw new HttpsError('invalid-argument', 'title and message are required.');
  }

  let usersQuery = db.collection('users');
  if (targetRole === 'student' || targetRole === 'consultant') {
    usersQuery = usersQuery.where('role', '==', targetRole);
  }
  const snap = await usersQuery.get();
  const batch = db.batch();
  let count = 0;

  snap.docs.forEach((docSnap) => {
    if (count >= 450) return;
    const ref = db.collection('notifications').doc();
    batch.set(ref, {
      userId: docSnap.id,
      type: 'announcement',
      title: String(title).trim(),
      message: String(message).trim(),
      read: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    count += 1;
  });

  if (count > 0) await batch.commit();
  return { ok: true, sentCount: count };
});

exports.razorpayWebhook = onRequest(
  { secrets: [RAZORPAY_KEY_SECRET] },
  async (req, res) => {
    if (req.method !== 'POST') {
      res.status(405).send('Method Not Allowed');
      return;
    }

    const signature = req.headers['x-razorpay-signature'];
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || RAZORPAY_KEY_SECRET.value();
    if (!signature || !webhookSecret) {
      res.status(400).send('Missing signature or secret');
      return;
    }

    const expected = crypto
      .createHmac('sha256', webhookSecret)
      .update(req.rawBody)
      .digest('hex');

    const valid =
      expected.length === signature.length &&
      crypto.timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(signature, 'utf8'));

    if (!valid) {
      res.status(400).send('Invalid webhook signature');
      return;
    }

    const event = req.body?.event;
    const paymentEntity = req.body?.payload?.payment?.entity;
    if (event === 'payment.captured' && paymentEntity?.notes?.bookingId) {
      const { bookingId } = paymentEntity.notes;
      await db.collection('payments').doc(paymentEntity.id).set(
        {
          bookingId,
          orderId: paymentEntity.order_id,
          paymentId: paymentEntity.id,
          amount: Math.round((paymentEntity.amount || 0) / 100),
          currency: paymentEntity.currency || 'INR',
          status: 'paid',
          webhookCapturedAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
    }

    res.status(200).json({ received: true });
  }
);

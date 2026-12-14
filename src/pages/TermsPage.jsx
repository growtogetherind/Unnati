import React from 'react';
import { PageTransition } from '@/components/PageTransition';

export default function TermsPage() {
  return (
    <PageTransition>
      <div className="container max-w-3xl py-16 space-y-6">
        <h1 className="text-3xl font-extrabold text-slate-900">Terms &amp; Conditions</h1>
        <p className="text-sm text-slate-500">Last updated: December 2026</p>
        <div className="space-y-4 text-sm leading-relaxed text-slate-700">
          <h2 className="text-lg font-bold text-slate-900">1. Booking &amp; Confirmation</h2>
          <p>
            A consultation or mock interview slot is confirmed only after successful Razorpay
            payment verification on our backend. Unpaid or abandoned checkouts do not reserve a
            time slot.
          </p>
          <h2 className="text-lg font-bold text-slate-900">2. Cancellations &amp; Refunds</h2>
          <p>
            Students may request cancellation and a refund from the My Bookings page at least 12
            hours prior to the scheduled session. Approved refunds are processed back to the
            original payment method within 5–7 business days.
          </p>
          <h2 className="text-lg font-bold text-slate-900">3. Professional Conduct</h2>
          <p>
            Both students and consultants agree to maintain respectful conduct during 1-on-1 video
            consultations and not share confidential interview materials outside the platform.
          </p>
        </div>
      </div>
    </PageTransition>
  );
}

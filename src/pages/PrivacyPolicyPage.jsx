import React from 'react';
import { PageTransition } from '@/components/PageTransition';

export default function PrivacyPolicyPage() {
  return (
    <PageTransition>
      <div className="container max-w-3xl py-16 space-y-6">
        <h1 className="text-3xl font-extrabold text-slate-900">Privacy Policy</h1>
        <p className="text-sm text-slate-500">Last updated: December 2026</p>
        <div className="space-y-4 text-sm leading-relaxed text-slate-700">
          <p>
            Unnati Career Studio respects your privacy and protects the personal information you
            share with us, including your profile details, uploaded resumes, booking history, and
            evaluation reports.
          </p>
          <h2 className="text-lg font-bold text-slate-900">1. Data Collection &amp; Storage</h2>
          <p>
            Authentication, profile records, bookings, and uploaded resumes are stored securely
            using Google Firebase (Authentication, Cloud Firestore, and Cloud Storage) with
            role-based security rules.
          </p>
          <h2 className="text-lg font-bold text-slate-900">2. Payments</h2>
          <p>
            All payments are processed via Razorpay. We do not store raw card numbers, CVVs, or
            UPI PINs on our servers. Only payment order IDs, transaction IDs, and verification
            status are recorded.
          </p>
          <h2 className="text-lg font-bold text-slate-900">3. Access Control</h2>
          <p>
            Your resumes and consultation reports are accessible only to you, your assigned
            consultant for the booked session, and authorized platform administrators.
          </p>
        </div>
      </div>
    </PageTransition>
  );
}

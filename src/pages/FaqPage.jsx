import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { PageTransition } from '@/components/PageTransition';
import { Badge } from '@/components/ui/badge';
import { FAQS } from '@/utils/constants';

export default function FaqPage() {
  const [open, setOpen] = useState(0);

  return (
    <PageTransition>
      <section className="border-b border-slate-200 bg-white py-14">
        <div className="container max-w-3xl text-center space-y-3">
          <Badge variant="secondary">Help Center</Badge>
          <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="text-slate-600">
            Everything you need to know about bookings, Razorpay payments, and evaluation reports.
          </p>
        </div>
      </section>

      <section className="container max-w-3xl py-14 space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = open === idx;
          return (
            <div key={item.q} className="rounded-2xl border border-slate-200 bg-white">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? -1 : idx)}
                className="flex w-full items-center justify-between px-6 py-4 text-left font-semibold text-slate-900"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-slate-100 px-6 py-4 text-sm text-slate-600">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </section>
    </PageTransition>
  );
}

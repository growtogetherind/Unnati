import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { PageTransition } from '@/components/PageTransition';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PRICING_PLANS, SERVICE_CATEGORIES } from '@/utils/constants';
import { formatINR } from '@/lib/utils';

export default function PricingPage() {
  return (
    <PageTransition>
      <section className="border-b border-slate-200 bg-white py-16">
        <div className="container max-w-3xl text-center space-y-4">
          <Badge>Pricing</Badge>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            Simple, pay-per-session pricing
          </h1>
          <p className="text-slate-600">
            Choose a 30, 45, or 60-minute session with any approved consultant. Pay securely via
            UPI, debit/credit card, or net banking.
          </p>
        </div>
      </section>

      <section className="container py-16 space-y-16">
        <div className="grid gap-6 lg:grid-cols-3">
          {PRICING_PLANS.map((plan) => (
            <Card
              key={plan.id}
              className={plan.featured ? 'border-2 border-indigo-600 shadow-lg' : ''}
            >
              <CardContent className="flex h-full flex-col justify-between p-7">
                <div>
                  <div className="flex items-center justify-between">
                    <Badge variant={plan.featured ? 'default' : 'secondary'}>{plan.badge}</Badge>
                    <span className="text-xs font-semibold text-slate-500">{plan.duration}</span>
                  </div>
                  <h2 className="mt-4 text-xl font-bold text-slate-900">{plan.name}</h2>
                  <p className="mt-1.5 text-sm text-slate-600">{plan.description}</p>
                  <p className="mt-5 text-4xl font-extrabold text-slate-900">
                    {formatINR(plan.price)}
                  </p>
                  <ul className="mt-6 space-y-3 text-sm text-slate-600">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link to={`/book?service=${plan.serviceId}`} className="mt-8 block">
                  <Button
                    className="w-full"
                    size="lg"
                    variant={plan.featured ? 'default' : 'outline'}
                  >
                    {plan.cta}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8">
          <h3 className="text-xl font-bold text-slate-900">Service Base Rates</h3>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {SERVICE_CATEGORIES.map((s) => (
              <div key={s.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="font-bold text-slate-900">{s.title}</p>
                <p className="mt-1 text-2xl font-extrabold text-indigo-600">
                  {formatINR(s.basePrice)}
                  <span className="text-xs font-normal text-slate-500"> starting</span>
                </p>
                <Link
                  to={s.route}
                  className="mt-3 inline-block text-xs font-semibold text-indigo-600 hover:underline"
                >
                  View details &rarr;
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

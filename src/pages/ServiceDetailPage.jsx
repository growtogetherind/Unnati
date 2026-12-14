import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileText, ShieldCheck, Video } from 'lucide-react';
import { PageTransition } from '@/components/PageTransition';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { SERVICE_CATEGORIES } from '@/utils/constants';
import { formatINR } from '@/lib/utils';

export default function ServiceDetailPage({ serviceId }) {
  const service =
    SERVICE_CATEGORIES.find((s) => s.id === serviceId) || SERVICE_CATEGORIES[0];

  return (
    <PageTransition>
      <section className="border-b border-slate-200 bg-gradient-to-b from-indigo-50/60 to-white py-16">
        <div className="container max-w-4xl space-y-5">
          <Badge>Service Deep-Dive</Badge>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            {service.title}
          </h1>
          <p className="text-lg text-slate-600">{service.shortDesc}</p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link to={`/book?service=${service.id}`}>
              <Button size="lg">
                Book This Service (From {formatINR(service.basePrice)})
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/consultants">
              <Button size="lg" variant="outline">
                Choose a Consultant
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="container py-14">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <Card>
              <CardContent className="p-6 sm:p-8 space-y-4">
                <h2 className="text-xl font-bold text-slate-900">What&apos;s Included</h2>
                <ul className="space-y-3">
                  {service.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-slate-700">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <div className="grid gap-4 sm:grid-cols-2">
              <Card>
                <CardContent className="p-6 space-y-2">
                  <Video className="h-6 w-6 text-indigo-600" />
                  <h3 className="font-bold text-slate-900">Live 1-on-1 Format</h3>
                  <p className="text-sm text-slate-600">
                    Conducted over Google Meet or Zoom with screen-sharing and live Q&amp;A.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 space-y-2">
                  <FileText className="h-6 w-6 text-indigo-600" />
                  <h3 className="font-bold text-slate-900">Evaluation Report</h3>
                  <p className="text-sm text-slate-600">
                    Receive structured written feedback and next steps in your Student Dashboard.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="lg:col-span-5">
            <Card className="border-indigo-200 bg-indigo-50/40">
              <CardContent className="p-6 space-y-4">
                <h3 className="text-lg font-bold text-slate-900">Session Durations &amp; Pricing</h3>
                <p className="text-sm text-slate-600">
                  Final fee depends on your selected consultant and duration:
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between rounded-lg bg-white p-3 border border-slate-200">
                    <span>30 Minutes</span>
                    <span className="font-bold">From {formatINR(service.basePrice)}</span>
                  </div>
                  <div className="flex justify-between rounded-lg bg-white p-3 border border-slate-200">
                    <span>45 Minutes</span>
                    <span className="font-bold">From {formatINR(service.basePrice + 400)}</span>
                  </div>
                  <div className="flex justify-between rounded-lg bg-white p-3 border border-slate-200">
                    <span>60 Minutes</span>
                    <span className="font-bold">From {formatINR(service.basePrice + 700)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600 pt-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  100% secure Razorpay checkout (UPI, Cards, Net Banking).
                </div>
                <Link to={`/book?service=${service.id}`} className="block pt-2">
                  <Button className="w-full" size="lg">
                    Proceed to Booking
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

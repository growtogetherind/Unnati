import React from 'react';
import { Link } from 'react-router-dom';
import { Award, ShieldCheck, Target, Users } from 'lucide-react';
import { PageTransition } from '@/components/PageTransition';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function AboutPage() {
  return (
    <PageTransition>
      <section className="border-b border-slate-200 bg-white py-16 lg:py-24">
        <div className="container max-w-4xl text-center space-y-5">
          <Badge>About Unnati</Badge>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Bridging ambition and industry readiness
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed">
            Unnati Career Studio connects students, freshers, and working professionals with
            vetted hiring managers, staff engineers, product leaders, and HR specialists for
            structured, high-impact 1-on-1 preparation.
          </p>
        </div>
      </section>

      <section className="container py-16">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Users,
              title: '12,000+ Sessions',
              desc: '1-on-1 career consultations and mock interviews delivered across India.',
            },
            {
              icon: Award,
              title: 'Vetted Experts',
              desc: 'Every consultant is manually reviewed and approved by our admin team.',
            },
            {
              icon: Target,
              title: 'Outcome Focused',
              desc: 'Every session ends with a concrete, downloadable action plan or scorecard.',
            },
            {
              icon: ShieldCheck,
              title: 'Transparent & Secure',
              desc: 'Backend-verified Razorpay payments and fair refund protection.',
            },
          ].map((item) => (
            <Card key={item.title}>
              <CardContent className="p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{item.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-12 rounded-3xl bg-slate-900 p-8 text-center text-white sm:p-12">
          <h2 className="text-2xl font-bold sm:text-3xl">Ready to accelerate your career?</h2>
          <p className="mx-auto mt-2 max-w-xl text-slate-300">
            Book your first mock interview, resume audit, or career roadmap session today.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/consultants">
              <Button size="lg" className="bg-indigo-500 hover:bg-indigo-400">
                Explore Consultants
              </Button>
            </Link>
            <Link to="/register">
              <Button size="lg" variant="outline" className="text-slate-900">
                Join as Consultant
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

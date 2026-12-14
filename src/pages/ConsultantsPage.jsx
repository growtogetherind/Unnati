import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Search, SlidersHorizontal } from 'lucide-react';
import { PageTransition } from '@/components/PageTransition';
import {
  CompassIllustration,
  LaptopIllustration,
  ResumeIllustration,
  RocketIllustration,
} from '@/components/ServiceIllustrations';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { getPublicServices } from '@/services/adminService';
import { PRICING_PLANS, SERVICE_CATEGORIES } from '@/utils/constants';
import { formatINR } from '@/lib/utils';

const ILLUSTRATIONS = {
  'career-guidance': CompassIllustration,
  'mock-interview': LaptopIllustration,
  'resume-review': ResumeIllustration,
  'placement-prep': RocketIllustration,
};

export default function ConsultantsPage() {
  const [services, setServices] = useState(SERVICE_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('default');

  useEffect(() => {
    getPublicServices()
      .then((list) => {
        if (list?.length) setServices(list);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...services]
      .filter((s) => {
        if (!q) return true;
        return (
          s.title?.toLowerCase().includes(q) ||
          s.shortDesc?.toLowerCase().includes(q) ||
          (s.highlights || []).some((h) => h.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === 'price_low') return (a.basePrice || 0) - (b.basePrice || 0);
        if (sortBy === 'price_high') return (b.basePrice || 0) - (a.basePrice || 0);
        return 0;
      });
  }, [services, search, sortBy]);

  return (
    <PageTransition>
      <section className="border-b border-slate-200 bg-gradient-to-b from-violet-50/60 to-white py-12">
        <div className="container space-y-3">
          <Badge>Career &amp; Interview Packages</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Explore Our Consultation &amp; Prep Packages
          </h1>
          <p className="max-w-2xl text-slate-600">
            Choose a specialized 1-on-1 career guidance, mock interview, resume review, or
            placement preparation package tailored to your goals.
          </p>

          <div className="mt-6 grid gap-3 pt-4 md:grid-cols-12">
            <div className="relative md:col-span-8">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search packages (e.g. Mock Interview, Resume, Placement, Career)..."
                className="pl-9"
              />
            </div>
            <div className="md:col-span-4">
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort packages"
              >
                <option value="default">Sort: Recommended</option>
                <option value="price_low">Sort: Price Low to High</option>
                <option value="price_high">Sort: Price High to Low</option>
              </Select>
            </div>
          </div>
        </div>
      </section>

      <section className="container py-12 space-y-16">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <Skeleton key={n} className="h-80 w-full rounded-3xl" />
            ))}
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <SlidersHorizontal className="mx-auto h-8 w-8 text-slate-400" />
            <h3 className="mt-3 text-lg font-bold text-slate-900">No packages matched</h3>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing your search query to view all available packages.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {filteredServices.map((service) => {
              const Illustration = ILLUSTRATIONS[service.id] || CompassIllustration;
              const highlights = Array.isArray(service.highlights) ? service.highlights : [];
              return (
                <Card
                  key={service.id}
                  className="flex flex-col justify-between rounded-3xl border-slate-200/80 bg-white shadow-lg shadow-indigo-950/[0.04] transition-all hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl"
                >
                  <CardContent className="p-6">
                    <div className="flex justify-center py-2">
                      <Illustration />
                    </div>
                    <h3 className="mt-3 text-lg font-bold text-slate-900">{service.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                      {service.shortDesc}
                    </p>
                    <ul className="mt-4 space-y-2 text-xs text-slate-600">
                      {highlights.slice(0, 4).map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Starting at
                      </span>
                      <p className="text-base font-extrabold text-slate-900">
                        {formatINR(service.basePrice)}
                      </p>
                    </div>
                    <Link to={`/book?service=${service.id}`}>
                      <Button
                        size="sm"
                        className="rounded-full bg-violet-600 text-white hover:bg-violet-700"
                      >
                        Book Now <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* Featured Session Packages */}
        <div className="space-y-6">
          <div className="text-center">
            <Badge variant="secondary">Popular Bundles</Badge>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Quick-Book Session Plans
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {PRICING_PLANS.map((plan) => (
              <Card
                key={plan.id}
                className={
                  plan.featured
                    ? 'relative rounded-3xl border-2 border-violet-600 bg-white shadow-xl'
                    : 'relative rounded-3xl border-slate-200/80 bg-white shadow-md'
                }
              >
                {plan.featured && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-violet-600 px-4 py-1 text-xs font-bold text-white">
                    Most Popular
                  </span>
                )}
                <CardContent className="flex h-full flex-col justify-between p-7">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                        {plan.badge}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                        <Clock className="h-3.5 w-3.5" /> {plan.duration}
                      </span>
                    </div>
                    <h3 className="mt-4 text-xl font-bold text-slate-900">{plan.name}</h3>
                    <p className="mt-1.5 text-xs text-slate-500">{plan.description}</p>
                    <p className="mt-5 text-3xl font-extrabold text-slate-950">
                      {formatINR(plan.price)}
                    </p>
                    <ul className="mt-5 space-y-2.5 text-sm text-slate-600">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link to={`/book?service=${plan.serviceId}`} className="mt-8 block">
                    <Button
                      className={
                        plan.featured
                          ? 'w-full rounded-full bg-violet-600 text-white hover:bg-violet-700'
                          : 'w-full rounded-full border-violet-200 text-violet-700 hover:bg-violet-50'
                      }
                      size="lg"
                      variant={plan.featured ? 'default' : 'outline'}
                    >
                      {plan.cta} <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

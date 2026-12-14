import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  Calendar,
  Globe,
  GraduationCap,
  Star,
} from 'lucide-react';
import { PageTransition } from '@/components/PageTransition';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getConsultantById, getConsultantReviews } from '@/services/consultantService';
import { formatDate, formatINR } from '@/lib/utils';

export default function ConsultantProfilePage() {
  const { id } = useParams();
  const [consultant, setConsultant] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getConsultantById(id), getConsultantReviews(id)])
      .then(([c, r]) => {
        setConsultant(c);
        setReviews(r);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="container py-12 space-y-6">
        <Skeleton className="h-48 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (!consultant) {
    return (
      <div className="container py-20 text-center">
        <h2 className="text-2xl font-bold text-slate-900">Consultant not found</h2>
        <Link to="/consultants" className="mt-4 inline-block">
          <Button variant="outline">Back to Consultants</Button>
        </Link>
      </div>
    );
  }

  return (
    <PageTransition>
      <div className="container py-10 space-y-8">
        <Link
          to="/consultants"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" /> All Consultants
        </Link>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <Card>
              <CardContent className="p-6 sm:p-8">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                  <Avatar
                    src={consultant.photoURL}
                    name={consultant.name}
                    className="h-24 w-24 shrink-0"
                  />
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                        {consultant.name}
                      </h1>
                      <BadgeCheck className="h-5 w-5 text-indigo-600" />
                    </div>
                    <p className="text-base font-medium text-slate-700">{consultant.headline}</p>
                    <div className="flex flex-wrap gap-4 pt-1 text-sm text-slate-500">
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                        {consultant.rating || 4.9} ({consultant.reviewCount || 0} reviews)
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Briefcase className="h-4 w-4" /> {consultant.experienceYears || 5}+ years
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <GraduationCap className="h-4 w-4" /> {consultant.qualifications || 'Industry Mentor'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Globe className="h-4 w-4" /> {(consultant.languages || ['English']).join(', ')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-6">
                  <h2 className="text-lg font-bold text-slate-900">About</h2>
                  <p className="mt-2 leading-relaxed text-slate-600">{consultant.bio}</p>
                </div>

                <div className="mt-6">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                    Areas of Expertise
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(consultant.expertise || []).map((tag) => (
                      <Badge key={tag} variant="default">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 sm:p-8">
                <h2 className="text-lg font-bold text-slate-900">Student Reviews</h2>
                {reviews.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">
                    No written reviews yet. Book a session to be the first to leave feedback!
                  </p>
                ) : (
                  <div className="mt-4 space-y-4">
                    {reviews.map((rev) => (
                      <div key={rev.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-900">
                            {rev.studentName || 'Verified Student'}
                          </span>
                          <span className="text-xs text-slate-400">{formatDate(rev.createdAt)}</span>
                        </div>
                        <div className="mt-1 flex gap-1 text-amber-400">
                          {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                            <Star key={i} className="h-3.5 w-3.5 fill-amber-400" />
                          ))}
                        </div>
                        <p className="mt-2 text-sm text-slate-600">{rev.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Pricing & Booking Sidebar */}
          <div className="lg:col-span-4">
            <Card className="sticky top-24 border-indigo-200 shadow-lg">
              <CardContent className="p-6 space-y-5">
                <div>
                  <Badge>1-on-1 Video Session</Badge>
                  <h3 className="mt-2 text-xl font-bold text-slate-900">Session Pricing</h3>
                  <p className="text-xs text-slate-500">Select your duration during booking</p>
                </div>

                <div className="space-y-2.5">
                  {[
                    { mins: 30, price: consultant.pricePer30Min || 799 },
                    { mins: 45, price: consultant.pricePer45Min || 1199 },
                    { mins: 60, price: consultant.pricePer60Min || 1499 },
                  ].map((tier) => (
                    <div
                      key={tier.mins}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
                    >
                      <span className="text-sm font-semibold text-slate-700">
                        {tier.mins} Minutes
                      </span>
                      <span className="text-base font-extrabold text-slate-900">
                        {formatINR(tier.price)}
                      </span>
                    </div>
                  ))}
                </div>

                <Link to={`/book?consultant=${consultant.id}`} className="block">
                  <Button size="lg" className="w-full">
                    <Calendar className="h-4 w-4" /> Book Consultation Now
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

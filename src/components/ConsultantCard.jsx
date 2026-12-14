import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Briefcase, Star } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { formatINR } from '@/lib/utils';

export function ConsultantCard({ consultant }) {
  return (
    <Card className="group flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:border-indigo-200">
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <Avatar src={consultant.photoURL} name={consultant.name} className="h-14 w-14 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate text-base font-bold text-slate-900">{consultant.name}</h3>
              <BadgeCheck className="h-4 w-4 shrink-0 text-indigo-600" />
            </div>
            <p className="mt-0.5 line-clamp-2 text-xs font-medium text-slate-600">
              {consultant.headline}
            </p>
            <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {consultant.rating || 4.9} ({consultant.reviewCount || 0})
              </span>
              <span className="inline-flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5" />
                {consultant.experienceYears || 5}+ yrs
              </span>
            </div>
          </div>
        </div>

        <p className="mt-4 line-clamp-2 text-sm text-slate-600">{consultant.bio}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {(consultant.expertise || []).slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary" className="font-medium">
              {tag}
            </Badge>
          ))}
        </div>
      </CardContent>

      <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-6 py-4 rounded-b-2xl">
        <div>
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Starts at
          </span>
          <p className="text-base font-extrabold text-slate-900">
            {formatINR(consultant.pricePer30Min || 799)}
            <span className="text-xs font-normal text-slate-500"> / 30m</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link to={`/consultants/${consultant.id}`}>
            <Button variant="outline" size="sm">
              Profile
            </Button>
          </Link>
          <Link to={`/book?consultant=${consultant.id}`}>
            <Button size="sm">
              Book <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}

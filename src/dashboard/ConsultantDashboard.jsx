import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  FilePlus2,
  IndianRupee,
  Star,
  Video,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { PageTransition } from '@/components/PageTransition';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input, Label, Textarea } from '@/components/ui/input';
import { Tabs } from '@/components/ui/tabs';
import {
  getConsultantAvailability,
  getConsultantById,
  getConsultantReviews,
  setConsultantAvailability,
  updateConsultantProfile,
} from '@/services/consultantService';
import {
  getConsultantBookings,
  submitConsultationReport,
  updateBookingStatus,
  uploadUserFile,
} from '@/services/bookingService';
import { TIME_SLOTS } from '@/utils/constants';
import { cn, formatINR } from '@/lib/utils';

export default function ConsultantDashboard() {
  const { user, profile } = useAuth();
  const { toast } = useToast();

  const [tab, setTab] = useState('sessions');
  const [consultantDoc, setConsultantDoc] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [availDate, setAvailDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [selectedSlots, setSelectedSlots] = useState(TIME_SLOTS);

  const [reportTarget, setReportTarget] = useState(null);
  const [reportForm, setReportForm] = useState({
    title: 'Mock Interview & Career Evaluation',
    overallScore: '8',
    strengths: '',
    improvements: '',
    actionPlan: '',
  });

  const [profileForm, setProfileForm] = useState({
    headline: '',
    company: '',
    qualifications: '',
    experienceYears: 3,
    expertise: '',
    bio: '',
    pricePer30Min: 799,
    pricePer45Min: 1199,
    pricePer60Min: 1499,
    photoURL: '',
  });

  const loadAll = useCallback(async () => {
    if (!user) return;
    try {
      const [cRes, bRes, rRes] = await Promise.allSettled([
        getConsultantById(user.uid),
        getConsultantBookings(user.uid),
        getConsultantReviews(user.uid),
      ]);
      const c = cRes.status === 'fulfilled' ? cRes.value : null;
      const b = bRes.status === 'fulfilled' ? bRes.value || [] : [];
      const r = rRes.status === 'fulfilled' ? rRes.value || [] : [];
      setConsultantDoc(c);
      setBookings(b);
      setReviews(r);
      if (c) {
        setProfileForm({
          headline: c.headline || '',
          company: c.company || '',
          qualifications: c.qualifications || '',
          experienceYears: c.experienceYears || 3,
          expertise: Array.isArray(c.expertise) ? c.expertise.join(', ') : '',
          bio: c.bio || '',
          pricePer30Min: c.pricePer30Min || 799,
          pricePer45Min: c.pricePer45Min || 1199,
          pricePer60Min: c.pricePer60Min || 1499,
          photoURL: c.photoURL || '',
        });
      }
    } catch (err) {
      console.warn('Error loading consultant dashboard:', err);
    }
  }, [user]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!user || !availDate) return;
    getConsultantAvailability(user.uid, availDate).then((avail) => {
      setSelectedSlots(avail?.slots?.length ? avail.slots : TIME_SLOTS);
    });
  }, [user, availDate]);

  const stats = useMemo(() => {
    const upcoming = bookings.filter((b) => b.status === 'Confirmed').length;
    const completed = bookings.filter((b) => b.status === 'Completed').length;
    const earnings = bookings
      .filter((b) => b.status === 'Confirmed' || b.status === 'Completed')
      .reduce((sum, b) => sum + (b.amount || 0), 0);
    return { total: bookings.length, upcoming, completed, earnings };
  }, [bookings]);

  const toggleSlot = (slot) => {
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]
    );
  };

  const handleSaveAvailability = async () => {
    try {
      await setConsultantAvailability(user.uid, availDate, selectedSlots);
      toast({ title: `Availability saved for ${availDate}`, variant: 'success' });
    } catch (err) {
      toast({ title: 'Could not save availability', description: err.message, variant: 'error' });
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await updateConsultantProfile(user.uid, {
        headline: profileForm.headline,
        company: profileForm.company,
        qualifications: profileForm.qualifications,
        experienceYears: Number(profileForm.experienceYears),
        expertise: profileForm.expertise
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        bio: profileForm.bio,
        pricePer30Min: Number(profileForm.pricePer30Min),
        pricePer45Min: Number(profileForm.pricePer45Min),
        pricePer60Min: Number(profileForm.pricePer60Min),
        photoURL: profileForm.photoURL,
      });
      toast({ title: 'Consultant profile updated!', variant: 'success' });
      loadAll();
    } catch (err) {
      toast({ title: 'Update failed', description: err.message, variant: 'error' });
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    try {
      const url = await uploadUserFile(file, 'avatars', user.uid);
      setProfileForm((p) => ({ ...p, photoURL: url }));
      await updateConsultantProfile(user.uid, { photoURL: url });
      toast({ title: 'Profile photo updated', variant: 'success' });
    } catch (err) {
      toast({ title: 'Upload failed', description: err.message, variant: 'error' });
    }
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!reportTarget) return;
    try {
      await submitConsultationReport({
        bookingId: reportTarget.id,
        studentId: reportTarget.studentId,
        consultantId: user.uid,
        consultantName: profile?.name || consultantDoc?.name || 'Consultant',
        title: reportForm.title,
        overallScore: Number(reportForm.overallScore),
        strengths: reportForm.strengths,
        improvements: reportForm.improvements,
        actionPlan: reportForm.actionPlan,
      });
      toast({ title: 'Evaluation report uploaded & session completed!', variant: 'success' });
      setReportTarget(null);
      loadAll();
    } catch (err) {
      toast({ title: 'Failed to submit report', description: err.message, variant: 'error' });
    }
  };

  return (
    <PageTransition>
      <div className="container py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge>Consultant Dashboard</Badge>
            <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
              {profile?.name || 'Consultant Workspace'}
            </h1>
            <p className="text-slate-600">
              Manage your 1-on-1 sessions, availability slots, pricing, and evaluation reports.
            </p>
          </div>
          <Badge variant={consultantDoc?.approvalStatus === 'approved' ? 'success' : 'warning'}>
            Status: {consultantDoc?.approvalStatus || 'pending'}
          </Badge>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total Appointments', value: stats.total, icon: Calendar },
            { label: 'Upcoming Sessions', value: stats.upcoming, icon: Clock },
            { label: 'Completed Sessions', value: stats.completed, icon: CheckCircle2 },
            { label: 'Total Earnings', value: formatINR(stats.earnings), icon: IndianRupee },
          ].map((kpi) => (
            <Card key={kpi.label}>
              <CardContent className="flex items-center justify-between p-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {kpi.label}
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-slate-900">{kpi.value}</p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <kpi.icon className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs
          value={tab}
          onValueChange={setTab}
          tabs={[
            { value: 'sessions', label: 'Sessions', badge: bookings.length },
            { value: 'availability', label: 'Availability' },
            { value: 'profile', label: 'Profile & Fees' },
            { value: 'reviews', label: 'Student Feedback', badge: reviews.length },
          ]}
        />

        {tab === 'sessions' && (
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <Card>
                <CardContent className="p-10 text-center text-slate-500">
                  No bookings assigned to you yet.
                </CardContent>
              </Card>
            ) : (
              bookings.map((b) => (
                <Card key={b.id}>
                  <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-900">{b.serviceTitle}</h3>
                        <Badge variant={b.status === 'Confirmed' ? 'success' : 'secondary'}>
                          {b.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-600">
                        Student: <span className="font-semibold">{b.studentName || b.studentEmail}</span>{' '}
                        • {b.date} at {b.timeSlot} ({b.duration} mins)
                      </p>
                      {b.resumeUrl && (
                        <a
                          href={b.resumeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-block text-xs font-semibold text-indigo-600 underline"
                        >
                          View Student Resume
                        </a>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {b.meetingLink && (
                        <a href={b.meetingLink} target="_blank" rel="noreferrer">
                          <Button size="sm" variant="outline">
                            <Video className="h-4 w-4" /> Join Meet
                          </Button>
                        </a>
                      )}
                      {b.status === 'Confirmed' && (
                        <>
                          <Button size="sm" onClick={() => setReportTarget(b)}>
                            <FilePlus2 className="h-4 w-4" /> Upload Report
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={async () => {
                              await updateBookingStatus(b.id, 'Completed');
                              loadAll();
                            }}
                          >
                            Mark Complete
                          </Button>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {tab === 'availability' && (
          <Card>
            <CardHeader>
              <CardTitle>Manage Daily Time Slots</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="max-w-xs space-y-1.5">
                <Label htmlFor="av-date">Select Date</Label>
                <Input
                  id="av-date"
                  type="date"
                  value={availDate}
                  onChange={(e) => setAvailDate(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
                {TIME_SLOTS.map((slot) => {
                  const active = selectedSlots.includes(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => toggleSlot(slot)}
                      className={cn(
                        'rounded-lg border px-3 py-2 text-xs font-semibold transition-all',
                        active
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                          : 'border-slate-200 bg-white text-slate-500'
                      )}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>

              <Button onClick={handleSaveAvailability}>Save Availability</Button>
            </CardContent>
          </Card>
        )}

        {tab === 'profile' && (
          <Card>
            <CardHeader>
              <CardTitle>Consultant Profile &amp; Pricing</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="flex items-center gap-4">
                  <label className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50">
                    Upload Profile Photo
                    <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                  </label>
                  {profileForm.photoURL && (
                    <span className="text-xs font-semibold text-emerald-700">Photo uploaded &check;</span>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Headline</Label>
                    <Input
                      value={profileForm.headline}
                      onChange={(e) => setProfileForm({ ...profileForm, headline: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Current / Former Company</Label>
                    <Input
                      value={profileForm.company}
                      onChange={(e) => setProfileForm({ ...profileForm, company: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Qualifications</Label>
                    <Input
                      value={profileForm.qualifications}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, qualifications: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Experience (Years)</Label>
                    <Input
                      type="number"
                      value={profileForm.experienceYears}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, experienceYears: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label>30 Min Fee (INR)</Label>
                    <Input
                      type="number"
                      value={profileForm.pricePer30Min}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, pricePer30Min: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>45 Min Fee (INR)</Label>
                    <Input
                      type="number"
                      value={profileForm.pricePer45Min}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, pricePer45Min: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>60 Min Fee (INR)</Label>
                    <Input
                      type="number"
                      value={profileForm.pricePer60Min}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, pricePer60Min: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>Expertise Tags (comma separated)</Label>
                  <Input
                    value={profileForm.expertise}
                    onChange={(e) => setProfileForm({ ...profileForm, expertise: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Bio</Label>
                  <Textarea
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  />
                </div>

                <Button type="submit">Save Consultant Profile</Button>
              </form>
            </CardContent>
          </Card>
        )}

        {tab === 'reviews' && (
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <Card>
                <CardContent className="p-10 text-center text-slate-500">
                  No student reviews yet.
                </CardContent>
              </Card>
            ) : (
              reviews.map((r) => (
                <Card key={r.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{r.studentName}</span>
                      <span className="inline-flex items-center gap-1 text-sm font-bold text-amber-600">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {r.rating}/5
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{r.comment}</p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {/* Evaluation Report Dialog */}
        <Dialog open={Boolean(reportTarget)} onOpenChange={() => setReportTarget(null)}>
          <DialogHeader>
            <DialogTitle>Upload Evaluation Report</DialogTitle>
            <DialogDescription>
              Submit structured feedback for {reportTarget?.studentName || 'Student'}.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitReport} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Report Title</Label>
                <Input
                  value={reportForm.title}
                  onChange={(e) => setReportForm({ ...reportForm, title: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Overall Score (1-10)</Label>
                <Input
                  type="number"
                  min={1}
                  max={10}
                  value={reportForm.overallScore}
                  onChange={(e) => setReportForm({ ...reportForm, overallScore: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Key Strengths</Label>
              <Textarea
                value={reportForm.strengths}
                onChange={(e) => setReportForm({ ...reportForm, strengths: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Areas for Improvement</Label>
              <Textarea
                value={reportForm.improvements}
                onChange={(e) => setReportForm({ ...reportForm, improvements: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Recommended Action Plan</Label>
              <Textarea
                value={reportForm.actionPlan}
                onChange={(e) => setReportForm({ ...reportForm, actionPlan: e.target.value })}
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setReportTarget(null)}>
                Cancel
              </Button>
              <Button type="submit">Submit &amp; Complete Session</Button>
            </div>
          </form>
        </Dialog>
      </div>
    </PageTransition>
  );
}

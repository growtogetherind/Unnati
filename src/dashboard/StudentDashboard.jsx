import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  CreditCard,
  Download,
  ExternalLink,
  FileText,
  FileUp,
  GraduationCap,
  IndianRupee,
  UserCheck,
  Video,
} from 'lucide-react';
import { CalendarEmptyIllustration } from '@/components/ServiceIllustrations';
import { cn, formatDate, formatINR } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { PageTransition } from '@/components/PageTransition';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Textarea } from '@/components/ui/input';
import { Tabs } from '@/components/ui/tabs';
import {
  subscribeStudentCollection,
  uploadUserFile,
} from '@/services/bookingService';

export default function StudentDashboard() {
  const { user, profile, updateUserProfileData } = useAuth();
  const { toast } = useToast();

  const [tab, setTab] = useState('appointments');
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [reports, setReports] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [savingProfile, setSavingProfile] = useState(false);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    education: '',
    experience: '',
    skills: '',
    careerInterests: '',
    resumeUrl: '',
  });

  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name || '',
        phone: profile.phone || '',
        education: profile.education || '',
        experience: profile.experience || '',
        skills: Array.isArray(profile.skills) ? profile.skills.join(', ') : '',
        careerInterests: Array.isArray(profile.careerInterests)
          ? profile.careerInterests.join(', ')
          : '',
        resumeUrl: profile.resumeUrl || '',
      });
    }
  }, [profile]);

  useEffect(() => {
    if (!user?.uid) return undefined;
    const unsubBookings = subscribeStudentCollection('bookings', user.uid, setBookings);
    const unsubPayments = subscribeStudentCollection('payments', user.uid, setPayments);
    const unsubReports = subscribeStudentCollection('consultationReports', user.uid, setReports);
    const unsubMaterials = subscribeStudentCollection('studentMaterials', user.uid, setMaterials);

    return () => {
      unsubBookings();
      unsubPayments();
      unsubReports();
      unsubMaterials();
    };
  }, [user?.uid]);

  const stats = useMemo(() => {
    const upcoming = bookings.filter((b) => b.status === 'Confirmed').length;
    const completed = bookings.filter((b) => b.status === 'Completed').length;
    return {
      upcoming,
      completed,
      total: bookings.length,
      spent: payments.filter((p) => p.status === 'paid').reduce((s, p) => s + (p.amount || 0), 0),
    };
  }, [bookings, payments]);

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    try {
      const url = await uploadUserFile(file, 'resumes', user.uid);
      setForm((prev) => ({ ...prev, resumeUrl: url }));
      await updateUserProfileData({ resumeUrl: url });
      toast({ title: 'Resume uploaded to your profile', variant: 'success' });
    } catch (err) {
      toast({ title: 'Upload failed', description: err.message, variant: 'error' });
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateUserProfileData({
        name: form.name,
        phone: form.phone,
        education: form.education,
        experience: form.experience,
        skills: form.skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        careerInterests: form.careerInterests
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        resumeUrl: form.resumeUrl.trim(),
      });
      toast({ title: 'Profile updated!', variant: 'success' });
    } catch (err) {
      toast({ title: 'Update failed', description: err.message, variant: 'error' });
    } finally {
      setSavingProfile(false);
    }
  };

  const downloadReport = (report) => {
    const text = [
      `UNNATI CAREER STUDIO - CONSULTATION REPORT`,
      `==========================================`,
      `Title: ${report.title || 'Session Evaluation'}`,
      `Consultant: ${report.consultantName || 'Expert'}`,
      `Overall Score: ${report.overallScore || 'N/A'}/10`,
      ``,
      `Strengths:`,
      report.strengths || 'N/A',
      ``,
      `Areas for Improvement:`,
      report.improvements || 'N/A',
      ``,
      `Recommended Action Plan:`,
      report.actionPlan || 'N/A',
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `unnati-report-${report.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const firstName = (profile?.name || user?.displayName || 'Learner').split(' ')[0];

  const dashboardTabs = [
    { value: 'appointments', label: 'Appointments', icon: Calendar, badge: bookings.length },
    { value: 'materials', label: 'Study Materials', icon: BookOpen, badge: materials.length },
    { value: 'reports', label: 'Evaluation Reports', icon: FileText, badge: reports.length },
    { value: 'payments', label: 'Payment History', icon: CreditCard, badge: payments.length },
    { value: 'profile', label: 'Profile & Resume', icon: UserCheck },
  ];

  return (
    <PageTransition>
      <div className="relative overflow-hidden bg-gradient-to-b from-violet-50/60 via-white to-violet-50/40 pb-16">
        <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-violet-200/35 blur-3xl" />
        <div className="pointer-events-none absolute top-12 -right-24 h-80 w-80 rounded-full bg-indigo-200/35 blur-3xl" />

        <div className="container relative pt-8 space-y-8">
          {/* Header Banner */}
          <div className="relative flex flex-col justify-between gap-6 rounded-3xl border border-white/90 bg-gradient-to-r from-white/90 via-violet-50/50 to-indigo-50/70 p-6 shadow-sm backdrop-blur-md sm:flex-row sm:items-center sm:p-8">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3.5 py-1 text-xs font-semibold text-violet-700">
                <GraduationCap className="h-3.5 w-3.5" />
                Student Dashboard
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                Welcome, <span className="text-violet-600">{firstName}</span>{' '}
                <span aria-hidden="true">👋</span>
              </h1>
              <p className="text-sm text-slate-600 sm:text-base">
                Manage your upcoming sessions, evaluation reports, and career profile.
              </p>
            </div>

            <Link to="/book" className="shrink-0">
              <Button
                size="lg"
                className="w-full rounded-full bg-violet-600 px-6 text-white shadow-lg shadow-violet-600/25 hover:bg-violet-700 sm:w-auto"
              >
                Book a Consultation <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: 'Upcoming Sessions',
                value: stats.upcoming,
                icon: Calendar,
                border: 'border-l-violet-600',
                iconBg: 'bg-violet-100 text-violet-600',
                targetTab: 'appointments',
              },
              {
                label: 'Completed Sessions',
                value: stats.completed,
                icon: CheckCircle2,
                border: 'border-l-blue-500',
                iconBg: 'bg-blue-100 text-blue-600',
                targetTab: 'reports',
              },
              {
                label: 'Total Bookings',
                value: stats.total,
                icon: Briefcase,
                border: 'border-l-purple-600',
                iconBg: 'bg-purple-100 text-purple-600',
                targetTab: 'appointments',
              },
              {
                label: 'Total Invested',
                value: formatINR(stats.spent),
                icon: IndianRupee,
                border: 'border-l-emerald-500',
                iconBg: 'bg-emerald-100 text-emerald-600',
                targetTab: 'payments',
              },
            ].map((kpi) => (
              <Card
                key={kpi.label}
                onClick={() => setTab(kpi.targetTab)}
                className={cn(
                  'cursor-pointer rounded-2xl border-slate-200/80 border-l-4 bg-white/95 shadow-md shadow-indigo-950/[0.03] transition-all hover:-translate-y-0.5 hover:shadow-lg',
                  kpi.border
                )}
              >
                <CardContent className="flex items-center justify-between p-5">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={cn(
                        'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                        kpi.iconBg
                      )}
                    >
                      <kpi.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        {kpi.label}
                      </p>
                      <p className="mt-0.5 text-2xl font-extrabold text-slate-950">{kpi.value}</p>
                    </div>
                  </div>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pill Tab Bar */}
          <div className="flex w-full gap-2 overflow-x-auto pb-1 sm:flex-wrap">
            {dashboardTabs.map((t) => {
              const active = tab === t.value;
              const Icon = t.icon;
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setTab(t.value)}
                  className={cn(
                    'inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all',
                    active
                      ? 'bg-violet-600 text-white shadow-md shadow-violet-600/20'
                      : 'border border-slate-200/90 bg-white text-slate-700 hover:border-violet-200 hover:bg-violet-50/50'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{t.label}</span>
                  {t.badge !== undefined && (
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0.5 text-[11px] font-bold',
                        active ? 'bg-white/20 text-white' : 'bg-violet-100 text-violet-700'
                      )}
                    >
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {tab === 'appointments' && (
            <div className="space-y-4">
              {bookings.length === 0 ? (
                <Card className="rounded-3xl border-slate-200/80 bg-white/95 shadow-lg shadow-indigo-950/[0.03]">
                  <CardContent className="p-12 text-center space-y-3">
                    <CalendarEmptyIllustration />
                    <h3 className="text-lg font-bold text-slate-900">
                      You have no scheduled appointments yet.
                    </h3>
                    <p className="text-sm text-slate-500">
                      Book a consultation to get started on your career journey.
                    </p>
                    <Link to="/consultants" className="inline-block pt-2">
                      <Button className="rounded-full bg-violet-600 px-6 text-white shadow-md shadow-violet-600/20 hover:bg-violet-700">
                        <Calendar className="h-4 w-4" /> Explore Consultants{' '}
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ) : (
              bookings.map((b) => (
                <Card key={b.id}>
                  <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-900">{b.serviceTitle}</h3>
                        <Badge variant={b.status === 'Confirmed' ? 'success' : 'secondary'}>
                          {b.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm text-slate-600">
                        {b.consultantName} • {b.date} at {b.timeSlot} ({b.duration} mins)
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {b.meetingLink && b.status === 'Confirmed' && (
                        <a href={b.meetingLink} target="_blank" rel="noreferrer">
                          <Button size="sm">
                            <Video className="h-4 w-4" /> Join Meet
                          </Button>
                        </a>
                      )}
                      <Link to="/bookings">
                        <Button size="sm" variant="outline">
                          Manage
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {tab === 'materials' && (
          <div className="grid gap-4 md:grid-cols-2">
            {materials.length === 0 ? (
              <Card className="md:col-span-2">
                <CardContent className="p-10 text-center text-slate-500">
                  Study materials and prep resources sent to you by your mentor or admin will
                  appear here.
                </CardContent>
              </Card>
            ) : (
              materials.map((mat) => (
                <Card key={mat.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle>{mat.title}</CardTitle>
                      <Badge variant="default">Resource</Badge>
                    </div>
                    <p className="text-xs text-slate-500">
                      Sent by {mat.senderName || 'Unnati Admin'} • {formatDate(mat.createdAt)}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-slate-600">
                    {(mat.description || mat.notes) && <p>{mat.description || mat.notes}</p>}
                    <a href={mat.fileUrl} target="_blank" rel="noreferrer" className="inline-block">
                      <Button size="sm" variant="outline">
                        <ExternalLink className="h-4 w-4" /> Open / Download Material
                      </Button>
                    </a>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {tab === 'reports' && (
          <div className="grid gap-4 md:grid-cols-2">
            {reports.length === 0 ? (
              <Card className="md:col-span-2">
                <CardContent className="p-10 text-center text-slate-500">
                  Evaluation reports uploaded by your consultants after completed sessions will
                  appear here.
                </CardContent>
              </Card>
            ) : (
              reports.map((rep) => (
                <Card key={rep.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>{rep.title || 'Interview Evaluation Report'}</CardTitle>
                      <Badge variant="success">Score: {rep.overallScore || 8}/10</Badge>
                    </div>
                    <p className="text-xs text-slate-500">
                      By {rep.consultantName} • {formatDate(rep.createdAt)}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-slate-600">
                    <div>
                      <p className="font-semibold text-slate-900">Strengths</p>
                      <p>{rep.strengths}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">Improvements</p>
                      <p>{rep.improvements}</p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => downloadReport(rep)}>
                      <Download className="h-4 w-4" /> Download Report
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {tab === 'payments' && (
          <Card>
            <CardContent className="p-6">
              {payments.length === 0 ? (
                <p className="text-center text-sm text-slate-500 py-6">No payment records yet.</p>
              ) : (
                <div className="space-y-3">
                  {payments.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm"
                    >
                      <div>
                        <p className="font-bold text-slate-900">{p.serviceTitle}</p>
                        <p className="text-xs text-slate-500 font-mono">
                          {p.paymentId || p.orderId}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-extrabold text-slate-900">{formatINR(p.amount)}</p>
                        <Badge variant={p.status === 'paid' ? 'success' : 'warning'}>
                          {p.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {tab === 'profile' && (
          <Card>
            <CardHeader>
              <CardTitle>Personal Profile &amp; Resume</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleProfileSave} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="sp-name">Full Name</Label>
                    <Input
                      id="sp-name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sp-phone">Phone</Label>
                    <Input
                      id="sp-phone"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sp-edu">Education</Label>
                    <Input
                      id="sp-edu"
                      value={form.education}
                      onChange={(e) => setForm({ ...form, education: e.target.value })}
                      placeholder="B.Tech CSE, 2026"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sp-exp">Experience</Label>
                    <Input
                      id="sp-exp"
                      value={form.experience}
                      onChange={(e) => setForm({ ...form, experience: e.target.value })}
                      placeholder="Fresher / 2 yrs SDE"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="sp-skills">Skills (comma separated)</Label>
                  <Input
                    id="sp-skills"
                    value={form.skills}
                    onChange={(e) => setForm({ ...form, skills: e.target.value })}
                    placeholder="React, Node.js, DSA, SQL"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="sp-interests">Career Interests (comma separated)</Label>
                  <Textarea
                    id="sp-interests"
                    value={form.careerInterests}
                    onChange={(e) => setForm({ ...form, careerInterests: e.target.value })}
                    placeholder="Software Engineering, Product Management"
                  />
                </div>

                <div className="space-y-2 pt-2">
                  <Label htmlFor="sp-resume-url">Resume (Upload File or Paste Google Drive / PDF Link)</Label>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                      <FileUp className="h-4 w-4 text-indigo-600" />
                      Upload Resume
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        className="hidden"
                        onChange={handleResumeUpload}
                      />
                    </label>
                    <Input
                      id="sp-resume-url"
                      type="url"
                      value={form.resumeUrl}
                      onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
                      placeholder="https://drive.google.com/file/d/..."
                    />
                    {form.resumeUrl && (
                      <a
                        href={form.resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="shrink-0 text-sm font-semibold text-indigo-600 underline"
                      >
                        View
                      </a>
                    )}
                  </div>
                </div>

                <Button type="submit" disabled={savingProfile}>
                  {savingProfile ? 'Saving...' : 'Save Profile'}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
        </div>
      </div>
    </PageTransition>
  );
}

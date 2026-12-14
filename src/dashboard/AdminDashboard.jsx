import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  CreditCard,
  Database,
  Download,
  ExternalLink,
  FileText,
  FileUp,
  Home,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Star,
  Tag,
  Trash2,
  Users,
  Video,
  Wallet,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { PageTransition } from '@/components/PageTransition';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { WalletEmptyIllustration } from '@/components/ServiceIllustrations';
import {
  createAdminBooking,
  deleteAdminReport,
  deleteCouponAdmin,
  deleteReviewAdmin,
  deleteStudentMaterialAdmin,
  fetchAdminOverviewData,
  manageBookingAdmin,
  markInquiryResolvedAdmin,
  markPayoutPaidAdmin,
  processRefundRequest,
  saveCoupon,
  seedInitialCatalog,
  sendAdminReport,
  sendBroadcastAdmin,
  sendStudentMaterialAdmin,
  setUserRole,
  toggleCouponStatus,
  toggleUserDisabled,
  updateServicePricing,
} from '@/services/adminService';
import { uploadUserFile } from '@/services/bookingService';
import { BOOKING_STATUS, SEED_CONSULTANTS, SERVICE_CATEGORIES, TIME_SLOTS } from '@/utils/constants';
import { cn, formatDate, formatINR } from '@/lib/utils';

const SPARK_PATHS = {
  violet: 'M0 24 C 20 22, 35 12, 55 16 C 75 20, 90 6, 120 4',
  blue: 'M0 22 C 25 18, 45 24, 65 14 C 85 6, 100 12, 120 5',
  emerald: 'M0 25 C 20 20, 45 14, 65 18 C 85 22, 100 8, 120 3',
  amber: 'M0 20 C 25 25, 45 10, 65 15 C 85 20, 100 9, 120 6',
};

export default function AdminDashboard() {
  const { user: currentUser, profile, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [data, setData] = useState({
    users: [],
    consultants: [],
    bookings: [],
    payments: [],
    services: [],
    refundRequests: [],
    reviews: [],
    coupons: [],
    payouts: [],
    inquiries: [],
    materials: [],
    reports: [],
  });
  const [seeding, setSeeding] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  const [couponForm, setCouponForm] = useState({
    code: '',
    discountType: 'percent',
    value: 20,
    maxUses: 100,
  });
  const [payoutModal, setPayoutModal] = useState(null);
  const [payoutRefId, setPayoutRefId] = useState('');
  const [broadcastForm, setBroadcastForm] = useState({
    targetRole: 'all',
    title: '',
    message: '',
  });

  const [bookingModal, setBookingModal] = useState(null);
  const [bookingStatus, setBookingStatus] = useState('Confirmed');
  const [bookingMeetLink, setBookingMeetLink] = useState('');

  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [serviceDraft, setServiceDraft] = useState({
    id: '',
    title: '',
    shortDesc: '',
    basePrice: 999,
    highlights: '',
  });
  const [materialForm, setMaterialForm] = useState({
    studentId: '',
    title: '',
    notes: '',
    fileUrl: '',
  });
  const [uploadingMaterial, setUploadingMaterial] = useState(false);

  const [quickMaterialOpen, setQuickMaterialOpen] = useState(false);
  const [quickReportOpen, setQuickReportOpen] = useState(false);
  const [assignBookingOpen, setAssignBookingOpen] = useState(false);
  const [assignForm, setAssignForm] = useState({
    studentId: '',
    consultantId: SEED_CONSULTANTS[0]?.id || '',
    serviceId: SERVICE_CATEGORIES[0]?.id || 'career-guidance',
    duration: 45,
    date: new Date().toISOString().split('T')[0],
    timeSlot: TIME_SLOTS[2] || '11:00 AM',
    amount: 0,
    meetingLink: 'https://meet.google.com/unn-session',
  });

  const [reportForm, setReportForm] = useState({
    studentId: '',
    consultantName: 'Unnati Mentor',
    title: 'Mock Interview & Career Evaluation',
    overallScore: 8,
    strengths: '',
    improvements: '',
    actionPlan: '',
  });

  const loadData = useCallback(async () => {
    const res = await fetchAdminOverviewData();
    setData(res);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const metrics = useMemo(() => {
    const totalRevenue = data.payments
      .filter((p) => p.status === 'paid')
      .reduce((sum, p) => sum + (p.amount || 0), 0);
    const pendingApprovals = data.consultants.filter(
      (c) => c.approvalStatus === 'pending'
    ).length;
    return {
      totalUsers: data.users.length,
      totalBookings: data.bookings.length,
      totalRevenue,
      pendingApprovals,
    };
  }, [data]);

  const filteredUsers = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return data.users;
    return data.users.filter(
      (u) =>
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.role?.toLowerCase().includes(q)
    );
  }, [data.users, globalSearch]);

  const monthlyRevenue = useMemo(() => {
    const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const map = Object.fromEntries(months.map((m) => [m, 0]));
    data.payments
      .filter((p) => p.status === 'paid')
      .forEach((p) => {
        const d = p.createdAt?.toDate ? p.createdAt.toDate() : new Date(p.createdAt || Date.now());
        const m = d.toLocaleString('en-US', { month: 'short' });
        if (map[m] !== undefined) map[m] += p.amount || 0;
      });
    const maxVal = Math.max(15000, ...Object.values(map));
    return months.map((m) => ({
      month: m,
      amount: map[m],
      pct: Math.round((map[m] / maxVal) * 100),
    }));
  }, [data.payments]);

  // Build smooth SVG curve coordinates for Monthly Revenue chart
  const chartGeometry = useMemo(() => {
    const w = 600;
    const h = 160;
    const padX = 28;
    const padY = 18;
    const usableW = w - padX * 2;
    const usableH = h - padY * 2;
    const pts = monthlyRevenue.map((item, idx) => {
      const x = padX + (idx / Math.max(1, monthlyRevenue.length - 1)) * usableW;
      const y = padY + usableH - (item.pct / 100) * usableH;
      return { x, y, ...item };
    });

    let linePath = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i += 1) {
      const curr = pts[i];
      const next = pts[i + 1];
      const cx = (curr.x + next.x) / 2;
      linePath += ` C ${cx} ${curr.y}, ${cx} ${next.y}, ${next.x} ${next.y}`;
    }
    const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${h} L ${pts[0].x} ${h} Z`;
    const peak = pts.reduce((best, p) => (p.amount > best.amount ? p : best), pts[0]);
    return { w, h, pts, linePath, areaPath, peak };
  }, [monthlyRevenue]);

  const payoutSummaries = useMemo(() => {
    const byConsultant = {};
    data.bookings
      .filter((b) => b.status === 'Completed' || b.status === 'Confirmed')
      .forEach((b) => {
        if (!b.consultantId) return;
        if (!byConsultant[b.consultantId]) {
          byConsultant[b.consultantId] = {
            consultantId: b.consultantId,
            consultantName: b.consultantName || 'Consultant',
            grossAmount: 0,
            sessions: 0,
          };
        }
        byConsultant[b.consultantId].grossAmount += Number(b.amount || 0);
        byConsultant[b.consultantId].sessions += 1;
      });

    const settledByConsultant = {};
    (data.payouts || []).forEach((p) => {
      settledByConsultant[p.consultantId] =
        (settledByConsultant[p.consultantId] || 0) + Number(p.netPayout || 0);
    });

    return Object.values(byConsultant).map((c) => {
      const platformFee = Math.round(c.grossAmount * 0.2);
      const totalNet = c.grossAmount - platformFee;
      const settled = settledByConsultant[c.consultantId] || 0;
      const pendingNet = Math.max(0, totalNet - settled);
      return { ...c, platformFee, totalNet, settled, pendingNet };
    });
  }, [data.bookings, data.payouts]);

  const exportCsv = (rows, headers, filename) => {
    const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const csv = [headers.join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedInitialCatalog();
      toast({
        title: 'Firestore catalog seeded',
        description: 'Initial services and consultants are now in Firestore.',
        variant: 'success',
      });
      loadData();
    } catch (err) {
      toast({ title: 'Seeding failed', description: err.message, variant: 'error' });
    } finally {
      setSeeding(false);
    }
  };

  const handleRoleChange = async (targetUid, newRole) => {
    try {
      await setUserRole(targetUid, newRole);
      toast({ title: `User role updated to ${newRole}`, variant: 'success' });
      loadData();
    } catch (err) {
      toast({ title: 'Role update failed', description: err.message, variant: 'error' });
    }
  };

  const handleToggleDisable = async (u) => {
    try {
      await toggleUserDisabled(u.id, !u.disabled);
      toast({ title: u.disabled ? 'User enabled' : 'User disabled', variant: 'info' });
      loadData();
    } catch (err) {
      toast({ title: 'Status update failed', description: err.message, variant: 'error' });
    }
  };

  const openBookingEditor = (b) => {
    setBookingModal(b);
    setBookingStatus(b.status || 'Confirmed');
    setBookingMeetLink(b.meetingLink || '');
  };

  const handleSaveBooking = async (e) => {
    e.preventDefault();
    if (!bookingModal) return;
    try {
      await manageBookingAdmin(bookingModal.id, {
        status: bookingStatus,
        meetingLink: bookingMeetLink,
      });
      toast({ title: 'Booking updated', variant: 'success' });
      setBookingModal(null);
      loadData();
    } catch (err) {
      toast({ title: 'Update failed', description: err.message, variant: 'error' });
    }
  };

  const handleSaveServiceModal = async (e) => {
    e.preventDefault();
    const id =
      serviceDraft.id ||
      serviceDraft.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    if (!id || !serviceDraft.title) return;
    try {
      await updateServicePricing(id, {
        slug: id,
        title: serviceDraft.title,
        shortDesc: serviceDraft.shortDesc,
        basePrice: Number(serviceDraft.basePrice) || 799,
        highlights: serviceDraft.highlights
          ? serviceDraft.highlights
              .split('\n')
              .map((h) => h.trim())
              .filter(Boolean)
          : ['1-on-1 live expert session', 'Personalized action plan', 'Follow-up summary'],
        durations: [30, 45, 60],
        route: serviceDraft.id ? `/services/${id}` : `/book?service=${id}`,
      });
      toast({ title: 'Service saved & live on Homepage', variant: 'success' });
      setServiceModalOpen(false);
      setServiceDraft({ id: '', title: '', shortDesc: '', basePrice: 999, highlights: '' });
      loadData();
    } catch (err) {
      toast({ title: 'Could not save service', description: err.message, variant: 'error' });
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await deleteReviewAdmin(reviewId);
      toast({ title: 'Review removed', variant: 'info' });
      loadData();
    } catch (err) {
      toast({ title: 'Delete failed', description: err.message, variant: 'error' });
    }
  };

  const handleRefundDecision = async (refund, decision) => {
    try {
      await processRefundRequest(refund.id, refund.bookingId, decision);
      toast({ title: `Refund ${decision}`, variant: 'success' });
      loadData();
    } catch (err) {
      toast({ title: 'Refund action failed', description: err.message, variant: 'error' });
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      const code = await saveCoupon(couponForm);
      toast({ title: `Coupon ${code} created!`, variant: 'success' });
      setCouponForm({ code: '', discountType: 'percent', value: 20, maxUses: 100 });
      loadData();
    } catch (err) {
      toast({ title: 'Could not save coupon', description: err.message, variant: 'error' });
    }
  };

  const handleConfirmPayout = async (e) => {
    e.preventDefault();
    if (!payoutModal) return;
    try {
      await markPayoutPaidAdmin({
        consultantId: payoutModal.consultantId,
        consultantName: payoutModal.consultantName,
        grossAmount: payoutModal.grossAmount,
        platformFee: payoutModal.platformFee,
        netPayout: payoutModal.pendingNet,
        referenceId: payoutRefId,
      });
      toast({ title: 'Payout recorded & consultant notified', variant: 'success' });
      setPayoutModal(null);
      setPayoutRefId('');
      loadData();
    } catch (err) {
      toast({ title: 'Payout failed', description: err.message, variant: 'error' });
    }
  };

  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    try {
      const res = await sendBroadcastAdmin(broadcastForm);
      toast({ title: `Broadcast sent to ${res.sentCount || 0} users`, variant: 'success' });
      setBroadcastForm({ targetRole: 'all', title: '', message: '' });
    } catch (err) {
      toast({ title: 'Broadcast failed', description: err.message, variant: 'error' });
    }
  };

  const handleMaterialFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMaterial(true);
    try {
      const url = await uploadUserFile(file, 'materials', materialForm.studentId || 'general');
      setMaterialForm((prev) => ({ ...prev, fileUrl: url }));
      toast({ title: 'Material file uploaded', variant: 'success' });
    } catch (err) {
      toast({ title: 'Upload failed', description: err.message, variant: 'error' });
    } finally {
      setUploadingMaterial(false);
    }
  };

  const handleSendMaterial = async (e) => {
    e.preventDefault();
    const targetStudent = data.users.find((u) => u.id === materialForm.studentId);
    try {
      await sendStudentMaterialAdmin({
        studentId: materialForm.studentId,
        studentName: targetStudent?.name || targetStudent?.email || 'Student',
        title: materialForm.title,
        notes: materialForm.notes,
        fileUrl: materialForm.fileUrl,
      });
      toast({ title: `Material sent to ${targetStudent?.name || 'student'}!`, variant: 'success' });
      setMaterialForm({ studentId: '', title: '', notes: '', fileUrl: '' });
      setQuickMaterialOpen(false);
      loadData();
    } catch (err) {
      toast({ title: 'Could not send material', description: err.message, variant: 'error' });
    }
  };

  const handleAssignBooking = async (e) => {
    e.preventDefault();
    const student = data.users.find((u) => u.id === assignForm.studentId);
    const serviceList = data.services?.length ? data.services : SERVICE_CATEGORIES;
    const service = serviceList.find((s) => s.id === assignForm.serviceId);
    try {
      await createAdminBooking({
        studentId: assignForm.studentId,
        studentName: student?.name || student?.email || 'Student',
        studentEmail: student?.email || '',
        consultantId: 'unnati-studio',
        consultantName: 'Unnati Career Studio',
        serviceId: service?.id || assignForm.serviceId,
        serviceTitle: service?.title || 'Career Consultation',
        duration: assignForm.duration,
        date: assignForm.date,
        timeSlot: assignForm.timeSlot,
        amount: assignForm.amount,
        meetingLink: assignForm.meetingLink,
      });
      toast({
        title: `Appointment assigned to ${student?.name || 'student'}!`,
        variant: 'success',
      });
      setAssignBookingOpen(false);
      loadData();
    } catch (err) {
      toast({ title: 'Could not assign appointment', description: err.message, variant: 'error' });
    }
  };

  const handleSendReport = async (e) => {
    e.preventDefault();
    const student = data.users.find((u) => u.id === reportForm.studentId);
    try {
      await sendAdminReport({
        studentId: reportForm.studentId,
        studentName: student?.name || student?.email || 'Student',
        consultantId: currentUser?.uid || 'admin',
        consultantName: reportForm.consultantName,
        title: reportForm.title,
        overallScore: reportForm.overallScore,
        strengths: reportForm.strengths,
        improvements: reportForm.improvements,
        actionPlan: reportForm.actionPlan,
      });
      toast({
        title: `Evaluation report sent to ${student?.name || 'student'}!`,
        variant: 'success',
      });
      setReportForm({
        studentId: '',
        consultantName: 'Unnati Mentor',
        title: 'Mock Interview & Career Evaluation',
        overallScore: 8,
        strengths: '',
        improvements: '',
        actionPlan: '',
      });
      setQuickReportOpen(false);
      loadData();
    } catch (err) {
      toast({ title: 'Could not send report', description: err.message, variant: 'error' });
    }
  };

  const navItems = [
    { value: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { value: 'users', label: 'Students & Users', icon: Users, badge: data.users.length },
    { value: 'bookings', label: 'Bookings & Payments', icon: CreditCard, badge: data.bookings.length },
    { value: 'services', label: 'Services', icon: Sparkles },
    { value: 'payouts', label: 'Payouts', icon: Wallet },
    { value: 'coupons', label: 'Coupons', icon: Tag, badge: (data.coupons || []).length },
    {
      value: 'inbox',
      label: 'Inbox & Broadcast',
      icon: Mail,
      badge: (data.inquiries || []).filter((i) => !i.read).length,
    },
    { value: 'reviews', label: 'Reviews', icon: Star, badge: data.reviews.length },
    {
      value: 'refunds',
      label: 'Refunds',
      icon: RotateCcw,
      badge: data.refundRequests.filter((r) => r.status === 'pending').length,
    },
  ];

  const adminName = profile?.name || currentUser?.displayName || 'Admin';
  const firstName = adminName.split(' ')[0];
  const unreadInquiries = (data.inquiries || []).filter((i) => !i.read).length;

  const selectTab = (val) => {
    setTab(val);
    setSidebarOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-violet-50/50 via-slate-50 to-indigo-50/50">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Dark Indigo/Violet Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col justify-between bg-gradient-to-b from-[#130d2e] via-[#19113f] to-[#0e0922] p-4 text-slate-300 transition-transform duration-200 lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between px-1">
            <Link to="/" className="inline-flex items-center rounded-xl bg-white/95 px-2.5 py-1.5">
              <img src="/logo.png" alt="Unnati Career Studio" className="h-8 w-auto object-contain" />
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-white/10 lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = tab === item.value;
              const Icon = item.icon;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => selectTab(item.value)}
                  className={cn(
                    'flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all',
                    active
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-600/30'
                      : 'text-slate-300/90 hover:bg-white/10 hover:text-white'
                  )}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge > 0 && (
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                        active ? 'bg-white/20 text-white' : 'bg-white/10 text-violet-200'
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-4">
          <div className="relative overflow-hidden rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-600/30 via-indigo-700/25 to-purple-900/40 p-4">
            <p className="text-xs font-bold text-white">Grow Together</p>
            <p className="mt-1 text-[11px] leading-relaxed text-violet-200/80">
              Empowering careers, building futures.
            </p>
            <div className="mt-3 flex items-center justify-between">
              <Link
                to="/"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-200 hover:text-white"
              >
                <Home className="h-3.5 w-3.5" /> View Site
              </Link>
              <button
                type="button"
                onClick={handleSeed}
                disabled={seeding}
                title="Seed Catalog"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-violet-700 shadow-sm hover:bg-violet-50"
              >
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar src={profile?.photoURL} name={adminName} className="h-8 w-8 shrink-0" />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-white">{adminName}</p>
                <p className="text-[10px] text-violet-300">Admin</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Log out"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/70 bg-white/80 px-4 backdrop-blur-lg sm:px-8">
          <div className="flex flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="relative w-full max-w-md">
              <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search users, emails, roles..."
                className="h-9 rounded-full border-slate-200/80 bg-slate-50/80 pl-10 text-xs sm:text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Button variant="outline" size="sm" onClick={loadData} className="rounded-full">
              <RefreshCw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <Button
              size="sm"
              onClick={handleSeed}
              disabled={seeding}
              className="rounded-full bg-violet-600 text-white hover:bg-violet-700"
            >
              <Database className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{seeding ? 'Seeding...' : 'Seed Catalog'}</span>
            </Button>
            <button
              type="button"
              onClick={() => setTab('inbox')}
              className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100"
              aria-label="Inquiries"
            >
              <Bell className="h-4 w-4" />
              {unreadInquiries > 0 && (
                <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                  {unreadInquiries}
                </span>
              )}
            </button>
            <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white pl-1.5 pr-3 py-1 sm:flex">
              <Avatar src={profile?.photoURL} name={adminName} className="h-7 w-7 text-xs" />
              <span className="text-xs font-semibold text-slate-700">{firstName}</span>
            </div>
          </div>
        </header>

        <PageTransition className="flex-1 p-4 sm:p-8 space-y-6">
          {/* Welcome Banner */}
          <div className="relative overflow-hidden rounded-3xl border border-white/90 bg-gradient-to-r from-white/95 via-violet-50/60 to-indigo-50/80 p-6 shadow-sm sm:p-7">
            <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-violet-200/40 blur-2xl" />
            <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-0.5 text-xs font-semibold text-violet-700">
                  Welcome Back 👋
                </span>
                <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                  Welcome, <span className="text-violet-600">{firstName}</span>
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Manage your sessions, track performance, and grow your platform.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full bg-white"
                  onClick={() => setTab('users')}
                >
                  <Users className="h-4 w-4 text-violet-600" /> Students Hub
                </Button>
                <Button
                  size="sm"
                  className="rounded-full bg-violet-600 text-white hover:bg-violet-700"
                  onClick={() => setTab('services')}
                >
                  <Plus className="h-4 w-4" /> Manage Services
                </Button>
              </div>
            </div>
          </div>

          {/* 4 Sparkline KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: 'Total Users',
                value: metrics.totalUsers,
                icon: Users,
                iconBg: 'bg-violet-100 text-violet-600',
                stroke: '#7c3aed',
                spark: SPARK_PATHS.violet,
                target: 'users',
              },
              {
                label: 'Total Bookings',
                value: metrics.totalBookings,
                icon: Calendar,
                iconBg: 'bg-blue-100 text-blue-600',
                stroke: '#3b82f6',
                spark: SPARK_PATHS.blue,
                target: 'bookings',
              },
              {
                label: 'Total Revenue',
                value: formatINR(metrics.totalRevenue),
                icon: IndianRupee,
                iconBg: 'bg-emerald-100 text-emerald-600',
                stroke: '#10b981',
                spark: SPARK_PATHS.emerald,
                target: 'overview',
              },
              {
                label: 'Pending Approvals',
                value: metrics.pendingApprovals,
                icon: ShieldAlert,
                iconBg: 'bg-amber-100 text-amber-600',
                stroke: '#f59e0b',
                spark: SPARK_PATHS.amber,
                target: 'users',
              },
            ].map((kpi) => (
              <Card
                key={kpi.label}
                onClick={() => setTab(kpi.target)}
                className="relative cursor-pointer overflow-hidden rounded-2xl border-slate-200/80 bg-white/95 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <CardContent className="flex items-center justify-between p-5">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={cn(
                        'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl',
                        kpi.iconBg
                      )}
                    >
                      <kpi.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500">{kpi.label}</p>
                      <div className="mt-0.5 flex items-baseline gap-2">
                        <span className="text-2xl font-extrabold text-slate-950">{kpi.value}</span>
                        <span className="text-[11px] font-bold text-emerald-600">↑ +0%</span>
                      </div>
                    </div>
                  </div>
                  <svg viewBox="0 0 120 30" className="h-8 w-20 shrink-0" fill="none">
                    <path
                      d={kpi.spark}
                      stroke={kpi.stroke}
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Overview Tab: Smooth Area Chart + Recent Transactions */}
          {tab === 'overview' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <Card className="rounded-3xl border-slate-200/80 bg-white/95 shadow-sm lg:col-span-7">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="flex items-center gap-2 text-base font-bold">
                    <BarChart3 className="h-4 w-4 text-violet-600" />
                    Monthly Revenue (INR)
                  </CardTitle>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700">
                    <span className="h-2 w-2 rounded-full bg-violet-600" /> Revenue
                  </span>
                </CardHeader>
                <CardContent>
                  <div className="relative pt-6">
                    <svg
                      viewBox={`0 0 ${chartGeometry.w} ${chartGeometry.h}`}
                      className="h-52 w-full overflow-visible"
                    >
                      <defs>
                        <linearGradient id="revAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.28" />
                          <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.01" />
                        </linearGradient>
                      </defs>

                      {[0.25, 0.5, 0.75].map((ratio) => (
                        <line
                          key={ratio}
                          x1="20"
                          y1={chartGeometry.h * ratio}
                          x2={chartGeometry.w - 20}
                          y2={chartGeometry.h * ratio}
                          stroke="#f1f5f9"
                          strokeDasharray="4 4"
                        />
                      ))}

                      <path d={chartGeometry.areaPath} fill="url(#revAreaGrad)" />
                      <path
                        d={chartGeometry.linePath}
                        fill="none"
                        stroke="#7c3aed"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />

                      {chartGeometry.pts.map((pt) => (
                        <g key={pt.month}>
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r="5"
                            fill="#ffffff"
                            stroke="#7c3aed"
                            strokeWidth="2.5"
                          />
                          <title>{`${pt.month}: ${formatINR(pt.amount)}`}</title>
                        </g>
                      ))}
                    </svg>

                    <div className="mt-2 flex justify-between px-4 text-xs font-semibold text-slate-500">
                      {monthlyRevenue.map((m) => (
                        <span key={m.month}>{m.month}</span>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-3xl border-slate-200/80 bg-white/95 shadow-sm lg:col-span-5">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="flex items-center gap-2 text-base font-bold">
                    <CreditCard className="h-4 w-4 text-violet-600" />
                    Recent Transactions
                  </CardTitle>
                  <button
                    type="button"
                    onClick={() => setTab('bookings')}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    View All <ArrowRight className="h-3 w-3" />
                  </button>
                </CardHeader>
                <CardContent>
                  {data.payments.length === 0 ? (
                    <div className="py-6 text-center">
                      <WalletEmptyIllustration />
                      <p className="mt-2 text-sm font-bold text-slate-900">
                        No payments recorded yet.
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Transactions will appear here once payments are made.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3 pt-2">
                      {data.payments.slice(0, 5).map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-sm"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">
                              {p.serviceTitle || 'Consultation'}
                            </p>
                            <p className="font-mono text-[11px] text-slate-400">
                              {p.paymentId || p.orderId}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-slate-900">{formatINR(p.amount)}</p>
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
            </div>
          )}

          {tab === 'users' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Students &amp; Users Hub
                  </h2>
                  <p className="text-xs text-slate-500">
                    Showing {filteredUsers.length} of {data.users.length} users — assign
                    appointments, send study materials, or send evaluation reports directly from any
                    student card.
                  </p>
                </div>
              </div>

              {filteredUsers.length === 0 ? (
                <Card className="rounded-3xl">
                  <CardContent className="p-10 text-center text-slate-500">
                    No users found matching your search.
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {filteredUsers.map((u) => {
                    const userBookingsCount = data.bookings.filter(
                      (b) => b.studentId === u.id
                    ).length;
                    const userMaterialsCount = (data.materials || []).filter(
                      (m) => m.studentId === u.id
                    ).length;
                    const userReportsCount = (data.reports || []).filter(
                      (r) => r.studentId === u.id
                    ).length;

                    return (
                      <Card
                        key={u.id}
                        className="flex flex-col justify-between rounded-3xl border-slate-200/80 bg-white/95 shadow-sm transition-all hover:shadow-md"
                      >
                        <CardContent className="p-5 space-y-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <Avatar
                                src={u.photoURL}
                                name={u.name || u.email}
                                className="h-11 w-11 shrink-0"
                              />
                              <div className="min-w-0">
                                <h3 className="truncate font-bold text-slate-900">
                                  {u.name || 'Unnamed User'}
                                </h3>
                                <p className="truncate text-xs text-slate-500">{u.email}</p>
                              </div>
                            </div>
                            <Badge variant={u.disabled ? 'destructive' : 'success'}>
                              {u.disabled ? 'Disabled' : 'Active'}
                            </Badge>
                          </div>

                          {/* Live Student Stats */}
                          <div className="grid grid-cols-3 gap-2 text-center">
                            <div className="rounded-xl bg-violet-50/70 px-2 py-2">
                              <p className="text-[10px] font-semibold uppercase text-violet-600">
                                Bookings
                              </p>
                              <p className="text-sm font-extrabold text-slate-900">
                                {userBookingsCount}
                              </p>
                            </div>
                            <div className="rounded-xl bg-blue-50/70 px-2 py-2">
                              <p className="text-[10px] font-semibold uppercase text-blue-600">
                                Materials
                              </p>
                              <p className="text-sm font-extrabold text-slate-900">
                                {userMaterialsCount}
                              </p>
                            </div>
                            <div className="rounded-xl bg-emerald-50/70 px-2 py-2">
                              <p className="text-[10px] font-semibold uppercase text-emerald-600">
                                Reports
                              </p>
                              <p className="text-sm font-extrabold text-slate-900">
                                {userReportsCount}
                              </p>
                            </div>
                          </div>

                          {/* Direct Send Actions */}
                          <div className="grid grid-cols-3 gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 px-2 text-xs"
                              onClick={() => {
                                setAssignForm((prev) => ({ ...prev, studentId: u.id }));
                                setAssignBookingOpen(true);
                              }}
                            >
                              <Calendar className="h-3.5 w-3.5 text-violet-600" /> Booking
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 px-2 text-xs"
                              onClick={() => {
                                setMaterialForm((prev) => ({ ...prev, studentId: u.id }));
                                setQuickMaterialOpen(true);
                              }}
                            >
                              <BookOpen className="h-3.5 w-3.5 text-blue-600" /> Material
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 px-2 text-xs"
                              onClick={() => {
                                setReportForm((prev) => ({ ...prev, studentId: u.id }));
                                setQuickReportOpen(true);
                              }}
                            >
                              <FileText className="h-3.5 w-3.5 text-emerald-600" /> Report
                            </Button>
                          </div>

                          {/* Role & Disable Controls */}
                          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                            <Select
                              value={u.role || 'student'}
                              disabled={u.id === currentUser?.uid}
                              onChange={(e) => handleRoleChange(u.id, e.target.value)}
                              className="h-8 w-32 text-xs"
                            >
                              <option value="student">student</option>
                              <option value="consultant">consultant</option>
                              <option value="admin">admin</option>
                            </Select>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-8 text-xs"
                              disabled={u.id === currentUser?.uid}
                              onClick={() => handleToggleDisable(u)}
                            >
                              {u.disabled ? 'Enable' : 'Disable'}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'bookings' && (
            <div className="space-y-4">
              <div className="flex flex-wrap justify-between gap-2">
                <Button
                  size="sm"
                  className="bg-violet-600 text-white hover:bg-violet-700"
                  onClick={() => setAssignBookingOpen(true)}
                >
                  <Plus className="h-4 w-4" /> Assign Appointment to Student
                </Button>
                <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    exportCsv(
                      data.bookings.map((b) => [
                        b.id,
                        b.date,
                        b.timeSlot,
                        b.studentName || b.studentEmail,
                        b.consultantName,
                        b.serviceTitle,
                        b.amount,
                        b.status,
                      ]),
                      [
                        'BookingID',
                        'Date',
                        'Time',
                        'Student',
                        'Consultant',
                        'Service',
                        'Amount',
                        'Status',
                      ],
                      'unnati-bookings.csv'
                    )
                  }
                >
                  <Download className="h-4 w-4" /> Export Bookings CSV
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    exportCsv(
                      data.payments.map((p) => [
                        p.paymentId || p.id,
                        p.orderId,
                        p.serviceTitle,
                        p.amount,
                        p.status,
                      ]),
                      ['PaymentID', 'OrderID', 'Service', 'Amount', 'Status'],
                      'unnati-payments.csv'
                    )
                  }
                >
                  <Download className="h-4 w-4" /> Export Payments CSV
                </Button>
                </div>
              </div>
              <Card className="rounded-3xl">
                <CardContent className="p-0 overflow-x-auto">
                  <table className="w-full min-w-[680px] text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-6 py-3.5">Schedule</th>
                        <th className="px-6 py-3.5">Student</th>
                        <th className="px-6 py-3.5">Service</th>
                        <th className="px-6 py-3.5">Amount</th>
                        <th className="px-6 py-3.5">Status</th>
                        <th className="px-6 py-3.5">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.bookings.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                            No bookings found.
                          </td>
                        </tr>
                      ) : (
                        data.bookings.map((b) => (
                          <tr key={b.id}>
                            <td className="px-6 py-4">
                              {b.date}
                              <span className="block text-xs text-slate-400">{b.timeSlot}</span>
                            </td>
                            <td className="px-6 py-4 font-semibold">
                              {b.studentName || b.studentEmail}
                            </td>
                            <td className="px-6 py-4">{b.serviceTitle}</td>
                            <td className="px-6 py-4 font-bold">{formatINR(b.amount)}</td>
                            <td className="px-6 py-4">
                              <Badge>{b.status}</Badge>
                            </td>
                            <td className="px-6 py-4">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => openBookingEditor(b)}
                              >
                                Manage
                              </Button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </div>
          )}

          {tab === 'services' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <Button
                  size="sm"
                  className="bg-violet-600 text-white hover:bg-violet-700"
                  onClick={() => {
                    setServiceDraft({
                      id: '',
                      title: '',
                      shortDesc: '',
                      basePrice: 999,
                      highlights: '',
                    });
                    setServiceModalOpen(true);
                  }}
                >
                  <Plus className="h-4 w-4" /> Add Service
                </Button>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {data.services.map((s) => (
                  <Card key={s.id} className="rounded-2xl">
                    <CardContent className="p-6 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-slate-900">{s.title}</h3>
                          <p className="mt-1 text-sm text-slate-600">{s.shortDesc}</p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setServiceDraft({
                              id: s.id,
                              title: s.title,
                              shortDesc: s.shortDesc || '',
                              basePrice: s.basePrice || 799,
                              highlights: Array.isArray(s.highlights) ? s.highlights.join('\n') : '',
                            });
                            setServiceModalOpen(true);
                          }}
                        >
                          Edit
                        </Button>
                      </div>
                      <p className="text-sm font-extrabold text-violet-600">
                        Base Price: {formatINR(s.basePrice)}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {tab === 'payouts' && (
            <Card className="rounded-3xl">
              <CardHeader>
                <CardTitle>
                  Consultant Earnings &amp; Commission Split (80% Consultant / 20% Platform)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-6 py-3.5">Consultant</th>
                      <th className="px-6 py-3.5">Sessions</th>
                      <th className="px-6 py-3.5">Gross</th>
                      <th className="px-6 py-3.5">Platform Fee (20%)</th>
                      <th className="px-6 py-3.5">Settled</th>
                      <th className="px-6 py-3.5">Pending Payout</th>
                      <th className="px-6 py-3.5">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {payoutSummaries.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                          No completed or confirmed bookings yet.
                        </td>
                      </tr>
                    ) : (
                      payoutSummaries.map((p) => (
                        <tr key={p.consultantId}>
                          <td className="px-6 py-4 font-semibold">{p.consultantName}</td>
                          <td className="px-6 py-4">{p.sessions}</td>
                          <td className="px-6 py-4">{formatINR(p.grossAmount)}</td>
                          <td className="px-6 py-4 text-slate-500">{formatINR(p.platformFee)}</td>
                          <td className="px-6 py-4 text-emerald-700">{formatINR(p.settled)}</td>
                          <td className="px-6 py-4 font-bold text-violet-600">
                            {formatINR(p.pendingNet)}
                          </td>
                          <td className="px-6 py-4">
                            <Button
                              size="sm"
                              disabled={p.pendingNet <= 0}
                              onClick={() => setPayoutModal(p)}
                            >
                              Mark Paid
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}

          {tab === 'coupons' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <Card className="rounded-3xl lg:col-span-5">
                <CardHeader>
                  <CardTitle>Create Promo Coupon</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateCoupon} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label>Coupon Code</Label>
                      <Input
                        required
                        value={couponForm.code}
                        onChange={(e) =>
                          setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })
                        }
                        placeholder="UNNATI20"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label>Type</Label>
                        <Select
                          value={couponForm.discountType}
                          onChange={(e) =>
                            setCouponForm({ ...couponForm, discountType: e.target.value })
                          }
                        >
                          <option value="percent">Percentage (%)</option>
                          <option value="flat">Flat INR (₹)</option>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <Label>Discount Value</Label>
                        <Input
                          type="number"
                          min={1}
                          required
                          value={couponForm.value}
                          onChange={(e) => setCouponForm({ ...couponForm, value: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Max Uses</Label>
                      <Input
                        type="number"
                        min={1}
                        value={couponForm.maxUses}
                        onChange={(e) => setCouponForm({ ...couponForm, maxUses: e.target.value })}
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full bg-violet-600 text-white hover:bg-violet-700"
                    >
                      <Plus className="h-4 w-4" /> Create Coupon
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <div className="space-y-3 lg:col-span-7">
                {(data.coupons || []).length === 0 ? (
                  <Card className="rounded-3xl">
                    <CardContent className="p-10 text-center text-slate-500">
                      No promo coupons created yet.
                    </CardContent>
                  </Card>
                ) : (
                  data.coupons.map((c) => (
                    <Card key={c.code} className="rounded-2xl">
                      <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-base font-extrabold text-violet-700">
                              {c.code}
                            </span>
                            <Badge variant={c.isActive ? 'success' : 'secondary'}>
                              {c.isActive ? 'Active' : 'Paused'}
                            </Badge>
                          </div>
                          <p className="mt-1 text-xs text-slate-500">
                            {c.discountType === 'percent'
                              ? `${c.value}% off`
                              : `${formatINR(c.value)} off`}{' '}
                            • Used {c.usedCount || 0} / {c.maxUses || '∞'}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={async () => {
                              await toggleCouponStatus(c.code, !c.isActive);
                              loadData();
                            }}
                          >
                            {c.isActive ? 'Pause' : 'Activate'}
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={async () => {
                              await deleteCouponAdmin(c.code);
                              loadData();
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === 'inbox' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <Card className="rounded-3xl lg:col-span-5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Megaphone className="h-5 w-5 text-violet-600" /> Send Broadcast
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSendBroadcast} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label>Target Audience</Label>
                      <Select
                        value={broadcastForm.targetRole}
                        onChange={(e) =>
                          setBroadcastForm({ ...broadcastForm, targetRole: e.target.value })
                        }
                      >
                        <option value="all">All Users</option>
                        <option value="student">Students Only</option>
                        <option value="consultant">Consultants Only</option>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Announcement Title</Label>
                      <Input
                        required
                        value={broadcastForm.title}
                        onChange={(e) =>
                          setBroadcastForm({ ...broadcastForm, title: e.target.value })
                        }
                        placeholder="Placement Season Offer!"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Message</Label>
                      <Textarea
                        required
                        value={broadcastForm.message}
                        onChange={(e) =>
                          setBroadcastForm({ ...broadcastForm, message: e.target.value })
                        }
                        placeholder="Write your announcement..."
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full bg-violet-600 text-white hover:bg-violet-700"
                    >
                      Send Announcement
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <div className="space-y-3 lg:col-span-7">
                <h3 className="text-lg font-bold text-slate-900">Contact Us Inquiries</h3>
                {(data.inquiries || []).length === 0 ? (
                  <Card className="rounded-3xl">
                    <CardContent className="p-10 text-center text-slate-500">
                      No contact inquiries yet.
                    </CardContent>
                  </Card>
                ) : (
                  data.inquiries.map((inq) => (
                    <Card key={inq.id} className="rounded-2xl">
                      <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">{inq.name}</span>
                            <Badge variant={inq.read ? 'secondary' : 'warning'}>
                              {inq.read ? 'Resolved' : 'New'}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-500">
                            {inq.email} • {inq.subject || 'General Inquiry'}
                          </p>
                          <p className="mt-1.5 text-sm text-slate-700">{inq.message}</p>
                        </div>
                        {!inq.read && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={async () => {
                              await markInquiryResolvedAdmin(inq.id);
                              toast({ title: 'Inquiry marked resolved', variant: 'success' });
                              loadData();
                            }}
                          >
                            Mark Resolved
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === 'reviews' && (
            <div className="space-y-4">
              {data.reviews.length === 0 ? (
                <Card className="rounded-3xl">
                  <CardContent className="p-10 text-center text-slate-500">
                    No student reviews submitted yet.
                  </CardContent>
                </Card>
              ) : (
                data.reviews.map((rev) => (
                  <Card key={rev.id} className="rounded-2xl">
                    <CardContent className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">
                            {rev.studentName || 'Student'}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            {rev.rating}/5
                          </span>
                          <span className="text-xs text-slate-400">
                            {formatDate(rev.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-600">{rev.comment}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteReview(rev.id)}
                      >
                        <Trash2 className="h-4 w-4" /> Delete
                      </Button>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}

          {tab === 'refunds' && (
            <div className="space-y-4">
              {data.refundRequests.length === 0 ? (
                <Card className="rounded-3xl">
                  <CardContent className="p-10 text-center text-slate-500">
                    No refund requests at the moment.
                  </CardContent>
                </Card>
              ) : (
                data.refundRequests.map((r) => (
                  <Card key={r.id} className="rounded-2xl">
                    <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-900">{r.studentName}</h3>
                          <Badge variant={r.status === 'pending' ? 'warning' : 'secondary'}>
                            {r.status}
                          </Badge>
                        </div>
                        <p className="mt-1 text-sm text-slate-600">Reason: {r.reason}</p>
                        <p className="text-xs text-slate-400">
                          Amount: {formatINR(r.amount)} • {formatDate(r.createdAt)}
                        </p>
                      </div>
                      {r.status === 'pending' && (
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => handleRefundDecision(r, 'approved')}>
                            Approve Refund
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleRefundDecision(r, 'rejected')}
                          >
                            Reject
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}

          {/* Quick Send Study Material Modal (from Student Card) */}
          <Dialog open={quickMaterialOpen} onOpenChange={setQuickMaterialOpen}>
            <DialogHeader>
              <DialogTitle>Send Study Material</DialogTitle>
              <DialogDescription>
                Deliver a PDF or resource link directly to this student&apos;s Study Materials tab.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSendMaterial} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Student</Label>
                <Select
                  required
                  value={materialForm.studentId}
                  onChange={(e) =>
                    setMaterialForm({ ...materialForm, studentId: e.target.value })
                  }
                >
                  <option value="">-- Choose a Student --</option>
                  {data.users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name || u.email} ({u.email})
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Material Title</Label>
                <Input
                  required
                  value={materialForm.title}
                  onChange={(e) => setMaterialForm({ ...materialForm, title: e.target.value })}
                  placeholder="e.g. System Design Cheatsheet"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Notes (Optional)</Label>
                <Textarea
                  value={materialForm.notes}
                  onChange={(e) => setMaterialForm({ ...materialForm, notes: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Upload File or Paste Link</Label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    <FileUp className="h-4 w-4 text-violet-600" />
                    {uploadingMaterial ? 'Uploading...' : 'Upload PDF'}
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.ppt,.pptx,.zip,image/*"
                      className="hidden"
                      onChange={handleMaterialFileUpload}
                    />
                  </label>
                  <Input
                    type="url"
                    required
                    value={materialForm.fileUrl}
                    onChange={(e) => setMaterialForm({ ...materialForm, fileUrl: e.target.value })}
                    placeholder="https://drive.google.com/..."
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setQuickMaterialOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={uploadingMaterial}>
                  Send Material
                </Button>
              </div>
            </form>
            {(data.materials || []).filter((m) => m.studentId === materialForm.studentId).length >
              0 && (
              <div className="mt-5 border-t border-slate-100 pt-4 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Sent to This Student
                </p>
                {(data.materials || [])
                  .filter((m) => m.studentId === materialForm.studentId)
                  .map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs"
                    >
                      <a
                        href={m.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="truncate font-semibold text-violet-700 underline"
                      >
                        {m.title}
                      </a>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteStudentMaterialAdmin(m.id);
                          toast({ title: 'Material removed', variant: 'info' });
                          loadData();
                        }}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </Dialog>

          {/* Quick Send Evaluation Report Modal (from Student Card) */}
          <Dialog open={quickReportOpen} onOpenChange={setQuickReportOpen}>
            <DialogHeader>
              <DialogTitle>Send Evaluation Report</DialogTitle>
              <DialogDescription>
                Deliver a scored evaluation report directly to this student&apos;s Evaluation Reports tab.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSendReport} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Student</Label>
                <Select
                  required
                  value={reportForm.studentId}
                  onChange={(e) => setReportForm({ ...reportForm, studentId: e.target.value })}
                >
                  <option value="">-- Choose a Student --</option>
                  {data.users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name || u.email} ({u.email})
                    </option>
                  ))}
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Report Title</Label>
                  <Input
                    required
                    value={reportForm.title}
                    onChange={(e) => setReportForm({ ...reportForm, title: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Score (1-10)</Label>
                  <Input
                    type="number"
                    min={1}
                    max={10}
                    required
                    value={reportForm.overallScore}
                    onChange={(e) =>
                      setReportForm({ ...reportForm, overallScore: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Evaluator / Mentor Name</Label>
                <Input
                  required
                  value={reportForm.consultantName}
                  onChange={(e) =>
                    setReportForm({ ...reportForm, consultantName: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Key Strengths</Label>
                <Textarea
                  required
                  value={reportForm.strengths}
                  onChange={(e) => setReportForm({ ...reportForm, strengths: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Areas for Improvement</Label>
                <Textarea
                  required
                  value={reportForm.improvements}
                  onChange={(e) => setReportForm({ ...reportForm, improvements: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Recommended Action Plan</Label>
                <Textarea
                  required
                  value={reportForm.actionPlan}
                  onChange={(e) => setReportForm({ ...reportForm, actionPlan: e.target.value })}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setQuickReportOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Send Report</Button>
              </div>
            </form>
            {(data.reports || []).filter((r) => r.studentId === reportForm.studentId).length >
              0 && (
              <div className="mt-5 border-t border-slate-100 pt-4 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Reports Sent to This Student
                </p>
                {(data.reports || [])
                  .filter((r) => r.studentId === reportForm.studentId)
                  .map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs"
                    >
                      <span className="truncate font-semibold text-slate-800">
                        {r.title} ({r.overallScore}/10)
                      </span>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteAdminReport(r.id);
                          toast({ title: 'Report deleted', variant: 'info' });
                          loadData();
                        }}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </Dialog>

          {/* Assign Appointment Modal */}
          <Dialog open={assignBookingOpen} onOpenChange={setAssignBookingOpen}>
            <DialogHeader>
              <DialogTitle>Assign Appointment to Student</DialogTitle>
              <DialogDescription>
                Create a confirmed 1-on-1 session directly in a student&apos;s Appointments tab.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAssignBooking} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Select Student</Label>
                <Select
                  required
                  value={assignForm.studentId}
                  onChange={(e) => setAssignForm({ ...assignForm, studentId: e.target.value })}
                >
                  <option value="">-- Choose a Student --</option>
                  {data.users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name || u.email} ({u.email})
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Service Package</Label>
                <Select
                  value={assignForm.serviceId}
                  onChange={(e) => setAssignForm({ ...assignForm, serviceId: e.target.value })}
                >
                  {(data.services?.length ? data.services : SERVICE_CATEGORIES).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label>Date</Label>
                  <Input
                    type="date"
                    required
                    value={assignForm.date}
                    onChange={(e) => setAssignForm({ ...assignForm, date: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Time Slot</Label>
                  <Select
                    value={assignForm.timeSlot}
                    onChange={(e) => setAssignForm({ ...assignForm, timeSlot: e.target.value })}
                  >
                    {TIME_SLOTS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Fee (INR)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={assignForm.amount}
                    onChange={(e) => setAssignForm({ ...assignForm, amount: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Meeting Link (Google Meet / Zoom)</Label>
                <Input
                  type="url"
                  value={assignForm.meetingLink}
                  onChange={(e) => setAssignForm({ ...assignForm, meetingLink: e.target.value })}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setAssignBookingOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Assign Appointment</Button>
              </div>
            </form>
          </Dialog>

          {/* Payout Confirmation Modal */}
          <Dialog open={Boolean(payoutModal)} onOpenChange={() => setPayoutModal(null)}>
            <DialogHeader>
              <DialogTitle>Record Consultant Payout</DialogTitle>
              <DialogDescription>
                Settling {formatINR(payoutModal?.pendingNet)} to {payoutModal?.consultantName}.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleConfirmPayout} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Bank UTR / Razorpay Payout Reference ID</Label>
                <Input
                  required
                  value={payoutRefId}
                  onChange={(e) => setPayoutRefId(e.target.value)}
                  placeholder="UTR4290184910"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setPayoutModal(null)}>
                  Cancel
                </Button>
                <Button type="submit">Confirm Payout</Button>
              </div>
            </form>
          </Dialog>

          {/* Booking Management Modal */}
          <Dialog open={Boolean(bookingModal)} onOpenChange={() => setBookingModal(null)}>
            <DialogHeader>
              <DialogTitle>Manage Booking</DialogTitle>
              <DialogDescription>
                Update status or meeting link for {bookingModal?.studentName} &bull;{' '}
                {bookingModal?.serviceTitle}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSaveBooking} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Booking Status</Label>
                <Select value={bookingStatus} onChange={(e) => setBookingStatus(e.target.value)}>
                  {Object.values(BOOKING_STATUS).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Video Meeting Link (Google Meet / Zoom)</Label>
                <div className="relative">
                  <Video className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    value={bookingMeetLink}
                    onChange={(e) => setBookingMeetLink(e.target.value)}
                    placeholder="https://meet.google.com/..."
                    className="pl-9"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setBookingModal(null)}>
                  Cancel
                </Button>
                <Button type="submit">Save Changes</Button>
              </div>
            </form>
          </Dialog>

          {/* Service Edit / Add Modal */}
          <Dialog open={serviceModalOpen} onOpenChange={setServiceModalOpen}>
            <DialogHeader>
              <DialogTitle>{serviceDraft.id ? 'Edit Service' : 'Add New Service'}</DialogTitle>
              <DialogDescription>
                Configure service details and base INR pricing.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSaveServiceModal} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Service Title</Label>
                <Input
                  required
                  value={serviceDraft.title}
                  onChange={(e) => setServiceDraft({ ...serviceDraft, title: e.target.value })}
                  placeholder="e.g. Executive Leadership Coaching"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Short Description</Label>
                <Textarea
                  required
                  value={serviceDraft.shortDesc}
                  onChange={(e) => setServiceDraft({ ...serviceDraft, shortDesc: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Base Price (INR)</Label>
                <Input
                  type="number"
                  required
                  min={99}
                  value={serviceDraft.basePrice}
                  onChange={(e) => setServiceDraft({ ...serviceDraft, basePrice: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Key Highlights (one per line)</Label>
                <Textarea
                  value={serviceDraft.highlights}
                  onChange={(e) =>
                    setServiceDraft({ ...serviceDraft, highlights: e.target.value })
                  }
                  placeholder={
                    'Career path selection & mapping\n90-day skill roadmap\nHigher education guidance'
                  }
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setServiceModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Save Service</Button>
              </div>
            </form>
          </Dialog>
        </PageTransition>
      </div>
    </div>
  );
}

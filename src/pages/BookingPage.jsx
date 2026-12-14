import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  FileUp,
  Lock,
  ShieldCheck,
  Video,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { PageTransition } from '@/components/PageTransition';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import {
  getBookedSlotsForDate,
  getConsultantAvailability,
} from '@/services/consultantService';
import { uploadUserFile } from '@/services/bookingService';
import {
  createRazorpayOrder,
  launchRazorpayCheckout,
  verifyRazorpayPayment,
} from '@/services/paymentService';
import { getPublicServices, validateCouponCode } from '@/services/adminService';
import { SERVICE_CATEGORIES, TIME_SLOTS } from '@/utils/constants';
import { cn, formatINR } from '@/lib/utils';

export default function BookingPage() {
  const [searchParams] = useSearchParams();
  const { user, profile, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [services, setServices] = useState(SERVICE_CATEGORIES);
  const selectedConsultantId = 'unnati-studio';
  const [selectedServiceId, setSelectedServiceId] = useState(
    searchParams.get('service') || SERVICE_CATEGORIES[0].id
  );
  const [duration, setDuration] = useState(45);
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState('');
  const [notes, setNotes] = useState('');
  const [resumeUrl, setResumeUrl] = useState(profile?.resumeUrl || '');
  const [uploadingResume, setUploadingResume] = useState(false);

  const [availableSlots, setAvailableSlots] = useState(TIME_SLOTS);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    getPublicServices().then((list) => {
      if (list?.length) setServices(list);
    });
  }, []);

  useEffect(() => {
    if (!date) return;
    Promise.all([
      getConsultantAvailability(selectedConsultantId, date),
      getBookedSlotsForDate(selectedConsultantId, date),
    ]).then(([avail, booked]) => {
      setAvailableSlots(avail?.slots?.length ? avail.slots : TIME_SLOTS);
      setBookedSlots(booked || []);
      setTimeSlot('');
    });
  }, [selectedConsultantId, date]);

  const service = useMemo(
    () => services.find((s) => s.id === selectedServiceId) || services[0] || SERVICE_CATEGORIES[0],
    [services, selectedServiceId]
  );

  const getTierPrice = (mins) => {
    const base = Number(service.basePrice || 799);
    if (mins === 30) return base;
    if (mins === 60) return base + 700;
    return base + 400;
  };

  const basePrice = useMemo(() => getTierPrice(duration), [duration, service]);

  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0;
    const raw =
      appliedCoupon.discountType === 'percent'
        ? Math.round((basePrice * Number(appliedCoupon.value || 0)) / 100)
        : Math.round(Number(appliedCoupon.value || 0));
    return Math.min(raw, Math.max(0, basePrice - 1));
  }, [appliedCoupon, basePrice]);

  const totalPrice = Math.max(1, basePrice - discountAmount);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    try {
      const coupon = await validateCouponCode(couponInput);
      setAppliedCoupon(coupon);
      toast({ title: `Coupon ${coupon.code} applied!`, variant: 'success' });
    } catch (err) {
      setAppliedCoupon(null);
      toast({ title: 'Coupon invalid', description: err.message, variant: 'warning' });
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!user) {
      toast({ title: 'Please sign in to upload your resume.', variant: 'warning' });
      return;
    }
    setUploadingResume(true);
    try {
      const url = await uploadUserFile(file, 'resumes', user.uid);
      setResumeUrl(url);
      toast({ title: 'Resume uploaded successfully', variant: 'success' });
    } catch (err) {
      toast({ title: 'Upload failed', description: err.message, variant: 'error' });
    } finally {
      setUploadingResume(false);
    }
  };

  const handlePayNow = async () => {
    if (!isAuthenticated) {
      toast({ title: 'Please log in to complete booking.', variant: 'warning' });
      navigate('/login', { state: { from: `/book?consultant=${selectedConsultantId}` } });
      return;
    }
    if (!timeSlot) {
      toast({ title: 'Please select a date and available time slot.', variant: 'warning' });
      return;
    }

    setProcessing(true);
    try {
      const order = await createRazorpayOrder({
        consultantId: selectedConsultantId,
        consultantName: 'Unnati Career Studio',
        serviceId: service.id,
        serviceTitle: service.title,
        duration,
        date,
        timeSlot,
        notes,
        resumeUrl,
        couponCode: appliedCoupon?.code || '',
      });

      launchRazorpayCheckout({
        orderId: order.orderId,
        amountInPaise: order.amountInPaise,
        description: `${service.title} (${duration} mins)`,
        prefill: {
          name: profile?.name || user.displayName || '',
          email: user.email || '',
          contact: profile?.phone || '',
        },
        onSuccess: async (rzpResponse) => {
          try {
            const verified = await verifyRazorpayPayment({
              bookingId: order.bookingId,
              razorpay_order_id: rzpResponse.razorpay_order_id,
              razorpay_payment_id: rzpResponse.razorpay_payment_id,
              razorpay_signature: rzpResponse.razorpay_signature,
            });
            setConfirmedBooking({
              bookingId: order.bookingId,
              meetingLink: verified.meetingLink,
              consultantName: 'Unnati Career Studio',
              serviceTitle: service.title,
              date,
              timeSlot,
              amount: totalPrice,
            });
            toast({
              title: 'Booking Confirmed!',
              description: 'Payment verified and session scheduled.',
              variant: 'success',
            });
          } catch (verifyErr) {
            toast({
              title: 'Payment verification failed',
              description: verifyErr.message,
              variant: 'error',
            });
          } finally {
            setProcessing(false);
          }
        },
        onFailure: (err) => {
          toast({ title: 'Payment not completed', description: err.message, variant: 'warning' });
          setProcessing(false);
        },
      });
    } catch (err) {
      toast({
        title: 'Unable to initiate payment',
        description: err.message,
        variant: 'error',
      });
      setProcessing(false);
    }
  };

  if (confirmedBooking) {
    return (
      <PageTransition>
        <div className="container max-w-xl py-16">
          <Card className="border-emerald-200 shadow-xl">
            <CardContent className="p-8 text-center space-y-5">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                Your Consultation is Confirmed!
              </h1>
              <p className="text-sm text-slate-600">
                Payment verified via Razorpay. Your 1-on-1 session details are below.
              </p>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Consultant</span>
                  <span className="font-semibold text-slate-900">
                    {confirmedBooking.consultantName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Service</span>
                  <span className="font-semibold text-slate-900">
                    {confirmedBooking.serviceTitle}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Schedule</span>
                  <span className="font-semibold text-slate-900">
                    {confirmedBooking.date} at {confirmedBooking.timeSlot}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Amount Paid</span>
                  <span className="font-bold text-emerald-700">
                    {formatINR(confirmedBooking.amount)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
                {confirmedBooking.meetingLink && (
                  <a href={confirmedBooking.meetingLink} target="_blank" rel="noreferrer">
                    <Button className="w-full sm:w-auto">
                      <Video className="h-4 w-4" /> Meeting Link
                    </Button>
                  </a>
                )}
                <Link to="/bookings">
                  <Button variant="outline" className="w-full sm:w-auto">
                    View My Bookings
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="container py-12">
        <div className="mb-8 space-y-2">
          <Badge>Secure Appointment Booking</Badge>
          <h1 className="text-3xl font-extrabold text-slate-900">
            Book Your 1-on-1 Session
          </h1>
          <p className="text-slate-600">
            Select a service package, duration, and available slot. Confirmed instantly upon
            Razorpay verification.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {/* Step 1: Service Package */}
            <Card>
              <CardHeader>
                <CardTitle>1. Select Service Package</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="b-service">Service Package</Label>
                  <Select
                    id="b-service"
                    value={selectedServiceId}
                    onChange={(e) => setSelectedServiceId(e.target.value)}
                  >
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title} (From {formatINR(s.basePrice)})
                      </option>
                    ))}
                  </Select>
                </div>
                {service.shortDesc && (
                  <p className="text-sm text-slate-600">{service.shortDesc}</p>
                )}
              </CardContent>
            </Card>

            {/* Step 2: Duration, Date & Time Slot */}
            <Card>
              <CardHeader>
                <CardTitle>2. Choose Duration, Date &amp; Time Slot</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Session Duration</Label>
                  <div className="grid grid-cols-3 gap-3">
                    {[30, 45, 60].map((mins) => {
                      const tierPrice = getTierPrice(mins);
                      return (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => setDuration(mins)}
                          className={cn(
                            'rounded-xl border p-3 text-left transition-all',
                            duration === mins
                              ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-600/20'
                              : 'border-slate-200 bg-white hover:bg-slate-50'
                          )}
                        >
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                            <Clock className="h-3.5 w-3.5" /> {mins} Mins
                          </div>
                          <p className="mt-1 text-base font-extrabold text-slate-900">
                            {formatINR(tierPrice)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="b-date">Select Date</Label>
                    <div className="relative">
                      <Calendar className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <Input
                        id="b-date"
                        type="date"
                        min={new Date().toISOString().split('T')[0]}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="pl-9"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Available Time Slots (IST)</Label>
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                    {availableSlots.map((slot) => {
                      const isBooked = bookedSlots.includes(slot);
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isBooked}
                          onClick={() => setTimeSlot(slot)}
                          className={cn(
                            'rounded-lg border px-3 py-2 text-xs font-semibold transition-all',
                            isBooked
                              ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through'
                              : timeSlot === slot
                              ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                          )}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Step 3: Resume & Notes */}
            <Card>
              <CardHeader>
                <CardTitle>3. Resume &amp; Session Goals (Optional)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="b-resume">Upload Resume (PDF/DOCX) or Paste Link</Label>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                      <FileUp className="h-4 w-4 text-indigo-600" />
                      {uploadingResume ? 'Uploading...' : 'Choose File'}
                      <input
                        id="b-resume"
                        type="file"
                        accept=".pdf,.doc,.docx"
                        className="hidden"
                        onChange={handleResumeUpload}
                      />
                    </label>
                    <Input
                      type="url"
                      value={resumeUrl}
                      onChange={(e) => setResumeUrl(e.target.value)}
                      placeholder="https://drive.google.com/file/d/..."
                    />
                    {resumeUrl && (
                      <a
                        href={resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="shrink-0 text-xs font-semibold text-emerald-700 underline"
                      >
                        Preview &check;
                      </a>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="b-notes">What would you like to focus on?</Label>
                  <Textarea
                    id="b-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., Targetting SDE-2 roles at product companies, need system design mock + resume review..."
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-4">
            <Card className="sticky top-24 border-indigo-200 shadow-lg">
              <CardHeader>
                <CardTitle>Booking Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Service</span>
                    <span className="font-semibold text-slate-900">{service.title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Duration</span>
                    <span className="font-semibold text-slate-900">{duration} Minutes</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Date &amp; Time</span>
                    <span className="font-semibold text-slate-900">
                      {date} {timeSlot ? `• ${timeSlot}` : ''}
                    </span>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-4 space-y-2">
                  <Label htmlFor="b-coupon" className="text-xs">
                    Promo Code (Optional)
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="b-coupon"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="e.g. UNNATI20"
                      className="h-9 text-xs uppercase"
                    />
                    <Button type="button" size="sm" variant="outline" onClick={handleApplyCoupon}>
                      Apply
                    </Button>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-xs font-semibold text-emerald-700">
                      <span>Discount ({appliedCoupon?.code})</span>
                      <span>-{formatINR(discountAmount)}</span>
                    </div>
                  )}
                </div>

                <div className="border-t border-slate-200 pt-4 flex items-center justify-between">
                  <span className="text-base font-bold text-slate-900">Total Payable</span>
                  <span className="text-2xl font-extrabold text-indigo-600">
                    {formatINR(totalPrice)}
                  </span>
                </div>

                <Button
                  size="lg"
                  className="w-full"
                  onClick={handlePayNow}
                  disabled={processing || !timeSlot}
                >
                  <CreditCard className="h-4 w-4" />
                  {processing ? 'Processing...' : `Pay Now ${formatINR(totalPrice)}`}
                </Button>

                <div className="space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
                  <p className="flex items-center gap-1.5 font-semibold text-slate-700">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    Razorpay Secure Checkout
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5" /> Supports UPI, Cards &amp; Net Banking.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

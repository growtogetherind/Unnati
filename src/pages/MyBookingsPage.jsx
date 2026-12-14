import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, RefreshCw, Star, Video } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { PageTransition } from '@/components/PageTransition';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label, Select, Textarea } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  getStudentBookings,
  requestBookingRefund,
  submitReview,
} from '@/services/bookingService';
import { formatINR } from '@/lib/utils';

const STATUS_BADGE = {
  Confirmed: 'success',
  Completed: 'default',
  'Pending Payment': 'warning',
  Cancelled: 'destructive',
  'Refund Requested': 'warning',
};

export default function MyBookingsPage() {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [refundTarget, setRefundTarget] = useState(null);
  const [refundReason, setRefundReason] = useState('');

  const [reviewTarget, setReviewTarget] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const loadBookings = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const list = await getStudentBookings(user.uid);
      setBookings(list);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleRefundSubmit = async (e) => {
    e.preventDefault();
    if (!refundTarget || !refundReason.trim()) return;
    try {
      await requestBookingRefund({
        bookingId: refundTarget.id,
        studentId: user.uid,
        studentName: profile?.name || user.displayName || 'Student',
        amount: refundTarget.amount,
        reason: refundReason.trim(),
      });
      toast({
        title: 'Refund request submitted',
        description: 'Our admin team will review your request shortly.',
        variant: 'info',
      });
      setRefundTarget(null);
      setRefundReason('');
      loadBookings();
    } catch (err) {
      toast({ title: 'Could not submit request', description: err.message, variant: 'error' });
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    try {
      await submitReview({
        bookingId: reviewTarget.id,
        consultantId: reviewTarget.consultantId,
        studentId: user.uid,
        studentName: profile?.name || user.displayName || 'Student',
        rating: Number(rating),
        comment,
      });
      toast({ title: 'Thank you for your review!', variant: 'success' });
      setReviewTarget(null);
      setComment('');
    } catch (err) {
      toast({ title: 'Review failed', description: err.message, variant: 'error' });
    }
  };

  return (
    <PageTransition>
      <div className="container py-12 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">My Bookings</h1>
            <p className="text-slate-600">Track upcoming sessions, join video links, and manage refunds.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={loadBookings}>
              <RefreshCw className="h-4 w-4" /> Refresh
            </Button>
            <Link to="/book">
              <Button size="sm">Book New Session</Button>
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-28 w-full rounded-2xl" />
            <Skeleton className="h-28 w-full rounded-2xl" />
          </div>
        ) : bookings.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center space-y-3">
              <Calendar className="mx-auto h-10 w-10 text-slate-400" />
              <h3 className="text-lg font-bold text-slate-900">No bookings yet</h3>
              <p className="text-sm text-slate-500">
                Book your first 1-on-1 mock interview or career consultation.
              </p>
              <Link to="/consultants" className="inline-block pt-2">
                <Button>Explore Consultants</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => (
              <Card key={b.id}>
                <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-slate-900">{b.serviceTitle}</h3>
                      <Badge variant={STATUS_BADGE[b.status] || 'secondary'}>{b.status}</Badge>
                    </div>
                    <p className="text-sm text-slate-600">
                      With <span className="font-semibold text-slate-900">{b.consultantName}</span>{' '}
                      • {b.duration} mins • {b.date} at {b.timeSlot}
                    </p>
                    <p className="text-xs font-semibold text-slate-500">
                      Fee: {formatINR(b.amount)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {b.status === 'Confirmed' && b.meetingLink && (
                      <a href={b.meetingLink} target="_blank" rel="noreferrer">
                        <Button size="sm">
                          <Video className="h-4 w-4" /> Join Session
                        </Button>
                      </a>
                    )}
                    {b.status === 'Confirmed' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setRefundTarget(b)}
                      >
                        Request Refund
                      </Button>
                    )}
                    {b.status === 'Completed' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setReviewTarget(b)}
                      >
                        <Star className="h-4 w-4" /> Leave Review
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Refund Modal */}
        <Dialog open={Boolean(refundTarget)} onOpenChange={() => setRefundTarget(null)}>
          <DialogHeader>
            <DialogTitle>Request Cancellation &amp; Refund</DialogTitle>
            <DialogDescription>
              Tell us why you want to cancel your session with {refundTarget?.consultantName}.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRefundSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="ref-reason">Reason</Label>
              <Textarea
                id="ref-reason"
                required
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="Schedule conflict, need to reschedule..."
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setRefundTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="destructive">
                Submit Refund Request
              </Button>
            </div>
          </form>
        </Dialog>

        {/* Review Modal */}
        <Dialog open={Boolean(reviewTarget)} onOpenChange={() => setReviewTarget(null)}>
          <DialogHeader>
            <DialogTitle>Rate Your Session</DialogTitle>
            <DialogDescription>
              Share your experience with {reviewTarget?.consultantName}.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleReviewSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="rev-rating">Rating</Label>
              <Select
                id="rev-rating"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
              >
                <option value={5}>5 - Excellent</option>
                <option value={4}>4 - Very Good</option>
                <option value={3}>3 - Good</option>
                <option value={2}>2 - Fair</option>
                <option value={1}>1 - Poor</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rev-comment">Feedback</Label>
              <Textarea
                id="rev-comment"
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="How helpful was the session?"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setReviewTarget(null)}>
                Cancel
              </Button>
              <Button type="submit">Submit Review</Button>
            </div>
          </form>
        </Dialog>
      </div>
    </PageTransition>
  );
}

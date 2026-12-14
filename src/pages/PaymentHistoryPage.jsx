import React, { useEffect, useState } from 'react';
import { Receipt } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { PageTransition } from '@/components/PageTransition';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getStudentPayments } from '@/services/paymentService';
import { formatDate, formatINR } from '@/lib/utils';

export default function PaymentHistoryPage() {
  const { user } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    getStudentPayments(user.uid)
      .then(setPayments)
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <PageTransition>
      <div className="container py-12 space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Payment History</h1>
          <p className="text-slate-600">All Razorpay transactions and booking receipts.</p>
        </div>

        {loading ? (
          <Skeleton className="h-48 w-full rounded-2xl" />
        ) : payments.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center space-y-2">
              <Receipt className="mx-auto h-10 w-10 text-slate-400" />
              <h3 className="text-lg font-bold text-slate-900">No transactions found</h3>
              <p className="text-sm text-slate-500">
                Your verified Razorpay payments will appear here.
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3.5">Date</th>
                    <th className="px-6 py-3.5">Service</th>
                    <th className="px-6 py-3.5">Order ID</th>
                    <th className="px-6 py-3.5">Payment ID</th>
                    <th className="px-6 py-3.5">Amount</th>
                    <th className="px-6 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-4 text-slate-600">{formatDate(p.createdAt)}</td>
                      <td className="px-6 py-4 font-semibold text-slate-900">
                        {p.serviceTitle || 'Consultation'}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs text-slate-500">{p.orderId}</td>
                      <td className="px-6 py-4 font-mono text-xs text-slate-500">
                        {p.paymentId || '—'}
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-900">{formatINR(p.amount)}</td>
                      <td className="px-6 py-4">
                        <Badge variant={p.status === 'paid' ? 'success' : 'warning'}>
                          {p.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}
      </div>
    </PageTransition>
  );
}

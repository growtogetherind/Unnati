import React, { useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import { PageTransition } from '@/components/PageTransition';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input, Label, Textarea } from '@/components/ui/input';
import { useToast } from '@/context/ToastContext';
import { submitContactInquiry } from '@/services/bookingService';

export default function ContactPage() {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast({ title: 'Please fill all required fields.', variant: 'warning' });
      return;
    }
    setSubmitting(true);
    try {
      await submitContactInquiry(form);
      toast({
        title: 'Message sent!',
        description: 'Our support team will get back to you within 24 hours.',
        variant: 'success',
      });
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      toast({ title: 'Could not send message', description: err.message, variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <section className="border-b border-slate-200 bg-white py-14">
        <div className="container max-w-3xl text-center space-y-3">
          <Badge>Contact Us</Badge>
          <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
            We&apos;re here to help
          </h1>
          <p className="text-slate-600">
            Have questions about bookings, corporate placements, or becoming a consultant?
          </p>
        </div>
      </section>

      <section className="container py-14">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <Card>
              <CardContent className="p-6 space-y-5">
                <div className="flex items-start gap-3">
                  <Mail className="mt-1 h-5 w-5 text-indigo-600" />
                  <div>
                    <p className="font-bold text-slate-900">Email Support</p>
                    <p className="text-sm text-slate-600">support@unnaticareer.in</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-1 h-5 w-5 text-indigo-600" />
                  <div>
                    <p className="font-bold text-slate-900">Phone</p>
                    <p className="text-sm text-slate-600">+91 80 4568 2900 (Mon–Sat, 10 AM – 7 PM)</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-1 h-5 w-5 text-indigo-600" />
                  <div>
                    <p className="font-bold text-slate-900">Office</p>
                    <p className="text-sm text-slate-600">
                      27th Main Road, HSR Layout Sector 1, Bengaluru 560102
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-7">
            <Card>
              <CardContent className="p-6 sm:p-8">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="c-name">Full Name</Label>
                      <Input
                        id="c-name"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Aarav Sharma"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="c-email">Email Address</Label>
                      <Input
                        id="c-email"
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="aarav@example.com"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="c-subject">Subject</Label>
                    <Input
                      id="c-subject"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder="Booking inquiry or partnership"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="c-msg">Message</Label>
                    <Textarea
                      id="c-msg"
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Tell us how we can help..."
                      required
                    />
                  </div>
                  <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
                    <Send className="h-4 w-4" />
                    {submitting ? 'Sending...' : 'Send Message'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

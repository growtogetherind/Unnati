import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, GraduationCap, Sparkles } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { PageTransition } from '@/components/PageTransition';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export default function RegisterPage() {
  const { register, loginWithGoogle } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      toast({ title: 'Password must be at least 6 characters.', variant: 'warning' });
      return;
    }
    setLoading(true);
    try {
      const res = await register({ name, email, password, role, phone });
      toast({
        title: 'Account created!',
        description:
          res.role === 'admin'
            ? 'Signed in as Platform Admin.'
            : res.role === 'consultant'
            ? 'Your consultant profile is pending admin approval.'
            : 'Welcome to Unnati Career Studio!',
        variant: 'success',
      });
      navigate(
        res.role === 'admin'
          ? '/dashboard/admin'
          : res.role === 'consultant'
          ? '/dashboard/consultant'
          : '/dashboard/student'
      );
    } catch (err) {
      toast({ title: 'Registration failed', description: err.message, variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      const res = await loginWithGoogle(role);
      toast({ title: 'Signed in with Google', variant: 'success' });
      navigate(
        res.role === 'admin'
          ? '/dashboard/admin'
          : res.role === 'consultant'
          ? '/dashboard/consultant'
          : '/dashboard/student'
      );
    } catch (err) {
      toast({ title: 'Google Sign-In failed', description: err.message, variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <div className="container flex min-h-[calc(100vh-14rem)] items-center justify-center py-12">
        <Card className="w-full max-w-lg shadow-xl">
          <CardHeader className="text-center">
            <img
              src="/logo.png"
              alt="Unnati Career Studio"
              className="mx-auto mb-2 h-12 w-auto object-contain"
            />
            <CardTitle className="text-2xl">Create your Unnati account</CardTitle>
            <CardDescription>Join as a Student / Job Seeker or Career Consultant.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('student')}
                className={cn(
                  'flex flex-col items-center gap-1.5 rounded-xl border p-3.5 text-sm font-semibold transition-all',
                  role === 'student'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                )}
              >
                <GraduationCap className="h-5 w-5" />
                Student / Job Seeker
              </button>
              <button
                type="button"
                onClick={() => setRole('consultant')}
                className={cn(
                  'flex flex-col items-center gap-1.5 rounded-xl border p-3.5 text-sm font-semibold transition-all',
                  role === 'consultant'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                )}
              >
                <Briefcase className="h-5 w-5" />
                Career Consultant
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="reg-name">Full Name</Label>
                  <Input
                    id="reg-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Priya Verma"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reg-phone">Phone (Optional)</Label>
                  <Input
                    id="reg-phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reg-email">Email</Label>
                <Input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="priya@example.com"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reg-pass">Password</Label>
                <Input
                  id="reg-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                />
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? 'Creating account...' : 'Create Account'}
              </Button>
            </form>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={handleGoogle}
              disabled={loading}
            >
              Continue with Google
            </Button>

            <p className="text-center text-sm text-slate-600">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-indigo-600 hover:underline">
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}

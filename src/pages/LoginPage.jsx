import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail, Sparkles } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { PageTransition } from '@/components/PageTransition';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';

export default function LoginPage() {
  const { login, loginWithGoogle, resetPassword, isFirebaseConfigured } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const resolveDestination = (userRole) => {
    if (from) return from;
    if (userRole === 'admin') return '/dashboard/admin';
    if (userRole === 'consultant') return '/dashboard/consultant';
    return '/dashboard/student';
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await login(email, password);
      toast({ title: 'Welcome back!', variant: 'success' });
      navigate(resolveDestination(res?.role), { replace: true });
    } catch (err) {
      const msg =
        err.code === 'auth/invalid-credential' ||
        err.code === 'auth/wrong-password' ||
        err.code === 'auth/user-not-found'
          ? 'Incorrect email or password. If you signed up with Google, use "Sign in with Google" below.'
          : err.message;
      toast({ title: 'Login failed', description: msg, variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      const res = await loginWithGoogle('student');
      toast({ title: 'Signed in with Google', variant: 'success' });
      navigate(resolveDestination(res?.role), { replace: true });
    } catch (err) {
      toast({ title: 'Google Sign-In failed', description: err.message, variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async () => {
    if (!email) {
      toast({ title: 'Enter your email first', variant: 'warning' });
      return;
    }
    try {
      await resetPassword(email);
      toast({
        title: 'Password reset email sent',
        description: `Check ${email} for instructions.`,
        variant: 'info',
      });
    } catch (err) {
      toast({ title: 'Reset failed', description: err.message, variant: 'error' });
    }
  };

  return (
    <PageTransition>
      <div className="container flex min-h-[calc(100vh-14rem)] items-center justify-center py-12">
        <Card className="w-full max-w-md shadow-xl">
          <CardHeader className="text-center">
            <img
              src="/logo.png"
              alt="Unnati Career Studio"
              className="mx-auto mb-2 h-12 w-auto object-contain"
            />
            <CardTitle className="text-2xl">Sign in to Unnati</CardTitle>
            <CardDescription>
              Access your bookings, mock interview reports, and dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!isFirebaseConfigured && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                Firebase environment variables are not configured yet. Copy <code>.env.example</code>{' '}
                to <code>.env</code> with your Firebase keys to enable authentication.
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="login-email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="login-password">Password</Label>
                  <button
                    type="button"
                    onClick={handleForgot}
                    className="text-xs font-semibold text-indigo-600 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pl-9"
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>

            <div className="relative my-2">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-slate-400">Or continue with</span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={handleGoogle}
              disabled={loading}
            >
              Sign in with Google
            </Button>

            <p className="text-center text-sm text-slate-600">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="font-semibold text-indigo-600 hover:underline">
                Create one
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}

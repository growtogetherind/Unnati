import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Briefcase,
  CheckCheck,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import {
  markAllNotificationsRead,
  markNotificationRead,
  subscribeUserNotifications,
} from '@/services/bookingService';
import { cn, formatDate } from '@/lib/utils';

const SERVICE_LINKS = [
  { to: '/services/career-guidance', label: 'Career Guidance' },
  { to: '/services/mock-interview', label: 'Mock Interviews' },
  { to: '/services/resume-review', label: 'Resume & LinkedIn Review' },
  { to: '/services/placement-prep', label: 'Placement Preparation' },
];

export function Navbar() {
  const { user, isAuthenticated, profile, role, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const notifRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user?.uid) {
      setNotifications([]);
      return undefined;
    }
    return subscribeUserNotifications(user.uid, setNotifications);
  }, [user?.uid]);

  useEffect(() => {
    const onOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const dashboardPath =
    role === 'admin'
      ? '/dashboard/admin'
      : role === 'consultant'
      ? '/dashboard/consultant'
      : '/dashboard/student';

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setMobileOpen(false);
  };

  const pillClass = ({ isActive }) =>
    cn(
      'rounded-full px-4 py-1.5 text-sm font-medium transition-all',
      isActive
        ? 'bg-violet-100/90 text-violet-700 font-semibold'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
    );

  return (
    <header className="sticky top-0 z-40 bg-white/75 backdrop-blur-xl">
      <div className="container flex h-20 items-center justify-between gap-4">
        {/* Left: Brand Logo */}
        <Link to="/" className="flex items-center shrink-0">
          <img
            src="/logo.png"
            alt="Unnati Career Studio"
            className="h-9 w-auto object-contain mix-blend-multiply sm:h-11"
          />
        </Link>

        {/* Center: Floating Pill Nav */}
        <nav className="hidden items-center gap-1 rounded-full border border-slate-200/80 bg-white/95 px-2 py-1.5 shadow-sm lg:flex">
          <NavLink to="/" end className={pillClass}>
            Home
          </NavLink>

          <div
            className="relative"
            onMouseEnter={() => setServicesOpen(true)}
            onMouseLeave={() => setServicesOpen(false)}
          >
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100/70 hover:text-slate-900"
            >
              Services <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {servicesOpen && (
              <div className="absolute left-0 top-full mt-1 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                {SERVICE_LINKS.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setServicesOpen(false)}
                    className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-700"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <NavLink to="/about" className={pillClass}>
            About
          </NavLink>
          <NavLink to="/pricing" className={pillClass}>
            Pricing
          </NavLink>
        </nav>

        {/* Right: Desktop Actions & Mobile Toggle */}
        <div className="flex items-center gap-2">
          {isAuthenticated && (
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative rounded-full border border-slate-200/80 bg-white p-2 text-slate-600 hover:bg-slate-50 hover:text-violet-700"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-violet-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl z-50">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-sm font-bold text-slate-900">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          markAllNotificationsRead(
                            notifications.filter((n) => !n.read).map((n) => n.id)
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 hover:underline"
                      >
                        <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                      </button>
                    )}
                  </div>

                  <div className="mt-2 max-h-80 space-y-1.5 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-500">
                        You have no notifications yet.
                      </p>
                    ) : (
                      notifications.slice(0, 15).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            if (!n.read) markNotificationRead(n.id);
                          }}
                          className={cn(
                            'w-full rounded-xl p-2.5 text-left transition-colors',
                            n.read ? 'bg-white hover:bg-slate-50' : 'bg-violet-50/80 hover:bg-violet-50'
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-bold text-slate-900">
                              {n.title || 'Update'}
                            </p>
                            {!n.read && (
                              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-violet-600" />
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-slate-600 leading-snug">{n.message}</p>
                          <p className="mt-1 text-[10px] text-slate-400">
                            {formatDate(n.createdAt)}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="hidden items-center gap-2.5 lg:flex">
            {isAuthenticated ? (
              <>
                <Link to="/bookings">
                  <Button variant="ghost" size="sm" className="rounded-full">
                    <Briefcase className="h-4 w-4" />
                    My Bookings
                  </Button>
                </Link>
                <Link to={dashboardPath}>
                  <Button variant="outline" size="sm" className="rounded-full">
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Button>
                </Link>
                <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 pl-3 pr-1 py-1">
                  <span className="text-xs font-semibold text-slate-700 max-w-[110px] truncate">
                    {profile?.name || 'Account'}
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    title="Log out"
                    className="rounded-full p-1.5 text-slate-500 hover:bg-white hover:text-red-600"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm" className="rounded-full text-slate-700">
                    Log in
                  </Button>
                </Link>
                <Link to="/register">
                  <Button
                    size="sm"
                    className="rounded-full bg-slate-950 px-5 py-2.5 text-white hover:bg-slate-800 shadow-sm"
                  >
                    Get Started <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="max-h-[calc(100vh-5rem)] overflow-y-auto border-t border-slate-200 bg-white px-4 py-4 shadow-lg lg:hidden">
          <div className="flex flex-col gap-1">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Home
            </Link>
            <p className="px-3 pt-2 pb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Services
            </p>
            {SERVICE_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                {item.label}
              </Link>
            ))}
            <div className="my-2 border-t border-slate-100" />
            <Link
              to="/pricing"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Pricing
            </Link>
            <Link
              to="/about"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              About Us
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Contact Us
            </Link>

            <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3">
              {isAuthenticated ? (
                <>
                  <Link to={dashboardPath} onClick={() => setMobileOpen(false)}>
                    <Button className="w-full" variant="outline">
                      <User className="h-4 w-4" /> Go to Dashboard
                    </Button>
                  </Link>
                  <Button variant="destructive" onClick={handleLogout} className="w-full">
                    <LogOut className="h-4 w-4" /> Log out
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full rounded-full">
                      Log in
                    </Button>
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)}>
                    <Button className="w-full rounded-full bg-slate-950 text-white">
                      Get Started <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

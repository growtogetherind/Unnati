import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck, Sparkles } from 'lucide-react';

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-slate-200 bg-gradient-to-br from-[#0f0a24] via-[#140e32] to-[#1e1248] text-slate-300">
      <div className="container py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link
              to="/"
              className="inline-flex items-center rounded-xl bg-white/95 px-3 py-1.5 shadow-xs"
            >
              <img
                src="/logo.png"
                alt="Unnati Career Studio"
                className="h-10 w-auto object-contain"
              />
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              India&apos;s trusted 1-on-1 career consultancy and paid mock interview platform
              connecting students and professionals with industry veterans.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-xs text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              Razorpay Verified &amp; Secure
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">Services</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/services/career-guidance" className="hover:text-white">
                  Career Guidance Consultation
                </Link>
              </li>
              <li>
                <Link to="/services/mock-interview" className="hover:text-white">
                  Paid Mock Interviews
                </Link>
              </li>
              <li>
                <Link to="/services/resume-review" className="hover:text-white">
                  Resume &amp; LinkedIn Review
                </Link>
              </li>
              <li>
                <Link to="/services/placement-prep" className="hover:text-white">
                  Placement Preparation
                </Link>
              </li>
              <li>
                <Link to="/consultants" className="hover:text-white">
                  Browse Consultants
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">Platform</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="hover:text-white">
                  Pricing Plans
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-white">
                  FAQs
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">Contact</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 text-indigo-400" />
                <span>support@unnaticareer.in</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 text-indigo-400" />
                <span>+91 80 4568 2900</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 text-indigo-400" />
                <span>HSR Layout, Bengaluru, Karnataka 560102</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Unnati Career Studio Pvt. Ltd. All rights reserved.</p>
          <p>Built with React, Firebase &amp; Razorpay</p>
        </div>
      </div>
    </footer>
  );
}

import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { MainLayout } from '@/layouts/MainLayout';
import { ProtectedRoute } from '@/routes/ProtectedRoute';

import HomePage from '@/pages/HomePage';
import AboutPage from '@/pages/AboutPage';
import ConsultantsPage from '@/pages/ConsultantsPage';
import ConsultantProfilePage from '@/pages/ConsultantProfilePage';
import ServiceDetailPage from '@/pages/ServiceDetailPage';
import PricingPage from '@/pages/PricingPage';
import BookingPage from '@/pages/BookingPage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import MyBookingsPage from '@/pages/MyBookingsPage';
import PaymentHistoryPage from '@/pages/PaymentHistoryPage';
import ContactPage from '@/pages/ContactPage';
import FaqPage from '@/pages/FaqPage';
import PrivacyPolicyPage from '@/pages/PrivacyPolicyPage';
import TermsPage from '@/pages/TermsPage';

import StudentDashboard from '@/dashboard/StudentDashboard';
import ConsultantDashboard from '@/dashboard/ConsultantDashboard';
import AdminDashboard from '@/dashboard/AdminDashboard';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route
              path="/dashboard/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="*"
              element={
                <MainLayout>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/consultants" element={<ConsultantsPage />} />
                    <Route path="/consultants/:id" element={<ConsultantProfilePage />} />

                    <Route
                      path="/services/career-guidance"
                      element={<ServiceDetailPage serviceId="career-guidance" />}
                    />
                    <Route
                      path="/services/mock-interview"
                      element={<ServiceDetailPage serviceId="mock-interview" />}
                    />
                    <Route
                      path="/services/resume-review"
                      element={<ServiceDetailPage serviceId="resume-review" />}
                    />
                    <Route
                      path="/services/placement-prep"
                      element={<ServiceDetailPage serviceId="placement-prep" />}
                    />

                    <Route path="/pricing" element={<PricingPage />} />
                    <Route path="/book" element={<BookingPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />

                    <Route
                      path="/dashboard/student"
                      element={
                        <ProtectedRoute allowedRoles={['student', 'admin']}>
                          <StudentDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/dashboard/consultant"
                      element={
                        <ProtectedRoute allowedRoles={['consultant', 'admin']}>
                          <ConsultantDashboard />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/bookings"
                      element={
                        <ProtectedRoute>
                          <MyBookingsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/payments"
                      element={
                        <ProtectedRoute>
                          <PaymentHistoryPage />
                        </ProtectedRoute>
                      }
                    />

                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/faq" element={<FaqPage />} />
                    <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                    <Route path="/terms" element={<TermsPage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </MainLayout>
              }
            />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

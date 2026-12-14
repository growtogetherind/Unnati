import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from '@/firebase/config';

const ADMIN_EMAIL = 'krishnashinde9898@gmail.com';
const isAdminEmail = (email) => email?.trim().toLowerCase() === ADMIN_EMAIL;

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUserProfile = async (firebaseUser) => {
    if (!db || !firebaseUser) {
      setProfile(null);
      return null;
    }
    const userRef = doc(db, 'users', firebaseUser.uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = { id: snap.id, ...snap.data() };
      if (isAdminEmail(firebaseUser.email) && data.role !== 'admin') {
        await updateDoc(userRef, { role: 'admin', updatedAt: serverTimestamp() });
        data.role = 'admin';
      }
      setProfile(data);
      return data;
    }
    return null;
  };

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          await fetchUserProfile(firebaseUser);
        } catch (err) {
          console.error('Failed to load user profile:', err);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const register = async ({ name, email, password, role = 'student', phone = '' }) => {
    if (!auth || !db) {
      throw new Error('Firebase is not configured. Add your .env credentials first.');
    }
    const safeRole = isAdminEmail(email)
      ? 'admin'
      : role === 'consultant'
      ? 'consultant'
      : 'student';
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });

    const userDoc = {
      uid: cred.user.uid,
      name,
      email,
      phone,
      role: safeRole,
      photoURL: cred.user.photoURL || '',
      education: '',
      skills: [],
      experience: '',
      careerInterests: [],
      resumeUrl: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'users', cred.user.uid), userDoc);

    if (safeRole === 'consultant') {
      await setDoc(doc(db, 'consultants', cred.user.uid), {
        userId: cred.user.uid,
        name,
        email,
        headline: 'Career & Interview Mentor',
        bio: '',
        expertise: [],
        qualifications: '',
        experienceYears: 3,
        company: '',
        photoURL: '',
        pricePer30Min: 799,
        pricePer45Min: 1199,
        pricePer60Min: 1499,
        rating: 5.0,
        reviewCount: 0,
        totalSessions: 0,
        approvalStatus: 'pending',
        isActive: false,
        languages: ['English', 'Hindi'],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    setProfile({ id: cred.user.uid, ...userDoc });
    return { user: cred.user, role: safeRole };
  };

  const login = async (email, password) => {
    if (!auth) throw new Error('Firebase is not configured. Add your .env credentials first.');
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const loaded = await fetchUserProfile(cred.user);
    return { user: cred.user, role: loaded?.role || (isAdminEmail(cred.user.email) ? 'admin' : 'student') };
  };

  const loginWithGoogle = async (defaultRole = 'student') => {
    if (!auth || !db) throw new Error('Firebase is not configured.');
    const cred = await signInWithPopup(auth, googleProvider);
    const existing = await fetchUserProfile(cred.user);
    if (!existing) {
      const safeRole = isAdminEmail(cred.user.email)
        ? 'admin'
        : defaultRole === 'consultant'
        ? 'consultant'
        : 'student';
      const userDoc = {
        uid: cred.user.uid,
        name: cred.user.displayName || 'Unnati Member',
        email: cred.user.email,
        phone: '',
        role: safeRole,
        photoURL: cred.user.photoURL || '',
        education: '',
        skills: [],
        experience: '',
        careerInterests: [],
        resumeUrl: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'users', cred.user.uid), userDoc);
      setProfile({ id: cred.user.uid, ...userDoc });
      return { user: cred.user, role: safeRole };
    }
    return { user: cred.user, role: existing.role };
  };

  const logout = async () => {
    if (!auth) return;
    await signOut(auth);
    setUser(null);
    setProfile(null);
  };

  const resetPassword = async (email) => {
    if (!auth) throw new Error('Firebase is not configured.');
    await sendPasswordResetEmail(auth, email);
  };

  const updateUserProfileData = async (updates) => {
    if (!db || !user) throw new Error('Must be signed in to update profile.');
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const safeRole = isAdminEmail(user.email) ? 'admin' : 'student';
      await setDoc(ref, {
        uid: user.uid,
        name: user.displayName || updates.name || 'Unnati Member',
        email: user.email,
        phone: '',
        role: safeRole,
        photoURL: user.photoURL || '',
        education: '',
        skills: [],
        experience: '',
        careerInterests: [],
        resumeUrl: '',
        ...updates,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ...updates,
        updatedAt: serverTimestamp(),
      });
    }
    const refreshed = await fetchUserProfile(user);
    return refreshed;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        role: profile?.role || null,
        loading,
        isAuthenticated: Boolean(user),
        isFirebaseConfigured,
        register,
        login,
        loginWithGoogle,
        logout,
        resetPassword,
        updateUserProfileData,
        refreshProfile: () => (user ? fetchUserProfile(user) : Promise.resolve(null)),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { User as FirebaseUser, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import type { User, Role } from '@/lib/types';
import { useFirebase } from '@/firebase';

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  login: (email: string) => Promise<boolean>;
  logout: () => void;
  register: (name: string, email: string, role: Role) => Promise<boolean>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { auth, firestore, isUserLoading, user: firebaseUser } = useFirebase();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Auth user profile listener
  useEffect(() => {
    if (isUserLoading) {
      setLoading(true);
      return;
    }
    if (firebaseUser) {
      const userDocRef = doc(firestore, "users", firebaseUser.uid);
      const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
        if (docSnap.exists()) {
          setUser({ ...docSnap.data() as User, id: docSnap.id });
        } else {
          // This can happen if user exists in Auth but not in Firestore.
          // For this app, we'll treat it as logged out.
          setUser(null);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      // No Firebase user
      setUser(null);
      setLoading(false);
    }
  }, [firebaseUser, isUserLoading, firestore]);

  const router = useRouter();
  const pathname = usePathname();

  // Redirect logic
  useEffect(() => {
    // Don't redirect until loading is false
    if (loading) return;

    const isAuthPage = ['/login', '/register', '/'].includes(pathname);
    
    if (!user && !isAuthPage) {
      router.push('/login');
    }
    if (user && isAuthPage) {
      router.push('/dashboard');
    }
  }, [user, loading, router, pathname]);

  const login = async (email: string): Promise<boolean> => {
    try {
      await signInWithEmailAndPassword(auth, email, 'password123');
      // onAuthStateChanged and the profile listener will handle the rest
      return true;
    } catch (error) {
      console.error("Firebase login failed:", error);
      return false;
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null); // Clear user immediately
    router.push('/');
  };

  const register = async (name: string, email: string, role: Role): Promise<boolean> => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, 'password123');
      const newUser: User = {
        id: userCredential.user.uid,
        name,
        email,
        role,
        avatarUrl: `https://picsum.photos/seed/${name.replace(/\s/g, '')}/100/100`
      };
      // Create user profile in Firestore
      await setDoc(doc(firestore, "users", userCredential.user.uid), newUser);
      // onAuthStateChanged and the profile listener will handle the rest
      return true;
    } catch (error) {
      console.error("Firebase registration failed:", error);
      return false;
    }
  };

  const contextValue = { user, firebaseUser, login, logout, register, loading };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

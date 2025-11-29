
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { User as FirebaseUser, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, setDoc, onSnapshot, collection, query, where, collectionGroup } from 'firebase/firestore';

import type { User, Role, Class, Material, Assignment, Submission, Appeal } from '@/lib/types';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';

// This is a comprehensive data context that will hold all our real-time data.
interface DataContextType {
  data: {
    classes: Class[];
    materials: Material[];
    assignments: Assignment[];
    submissions: Submission[];
    appeals: Appeal[];
    users: User[];
  };
  setData: (newData: Partial<{
    classes: Class[];
    materials: Material[];
    assignments: Assignment[];
    submissions: Submission[];
    appeals: Appeal[];
    users: User[];
  }>) => void;
}

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  login: (email: string) => Promise<boolean>;
  logout: () => void;
  register: (name: string, email: string, role: Role) => Promise<boolean>;
  loading: boolean;
  data: DataContextType['data'];
  setData: DataContextType['setData'];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { auth, firestore, isUserLoading, user: firebaseUser } = useFirebase();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // This state will hold all of our application's real-time data from Firestore.
  const [appData, setAppData] = useState<DataContextType['data']>({
    classes: [],
    materials: [],
    assignments: [],
    submissions: [],
    appeals: [],
    users: [],
  });
  
  const setData = (newData: Partial<DataContextType['data']>) => {
    setAppData(prevData => ({...prevData, ...newData}));
  }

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
          setUser(null);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      setUser(null);
      setLoading(false);
    }
  }, [firebaseUser, isUserLoading, firestore]);

  const router = useRouter();
  const pathname = usePathname();

  // Redirect logic
  useEffect(() => {
    const isAuthPage = ['/login', '/register', '/'].includes(pathname);
    if (!loading && !user && !isAuthPage) {
      router.push('/login');
    }
    if (!loading && user && isAuthPage) {
      router.push('/dashboard');
    }
  }, [user, loading, router, pathname]);

  const login = async (email: string): Promise<boolean> => {
    try {
      await signInWithEmailAndPassword(auth, email, 'password123');
      return true;
    } catch (error) {
      console.error("Firebase login failed:", error);
      return false;
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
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
      await setDoc(doc(firestore, "users", userCredential.user.uid), newUser);
      return true;
    } catch (error) {
      console.error("Firebase registration failed:", error);
      return false;
    }
  };

  // The context value now includes our centralized data store and a function to update it.
  const contextValue = { user, firebaseUser, login, logout, register, loading, data: appData, setData };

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

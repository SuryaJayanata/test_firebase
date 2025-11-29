
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { User as FirebaseUser, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, setDoc, onSnapshot, collection, query, where, getDocs, collectionGroup } from 'firebase/firestore';

import type { User, Role, Class, Material, Assignment, Submission, Appeal } from '@/lib/types';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';

interface DataStore {
  users: User[];
  classes: Class[];
  materials: Material[];
  assignments: Assignment[];
  submissions: Submission[];
  appeals: Appeal[];
}

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  login: (email: string) => Promise<boolean>;
  logout: () => void;
  register: (name: string, email: string, role: Role) => Promise<boolean>;
  loading: boolean;
  data: DataStore;
  setData: (data: Partial<DataStore>) => void; 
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

  // Data Fetching Hooks
  const usersQuery = useMemoFirebase(() => (user?.role === 'Admin' ? collection(firestore, 'users') : null), [user, firestore]);
  const { data: usersData } = useCollection<User>(usersQuery);

  const classesQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return user.role === 'Guru'
      ? collection(firestore, `users/${user.id}/classes`)
      // For students, we cannot directly query based on array-contains on a subcollection path. This is a limitation.
      // A workaround would involve a top-level `classMembers` collection or denormalizing student data,
      // but for now, we will fetch all classes and filter client-side. This is NOT scalable.
      : collectionGroup(firestore, 'classes');
  }, [user, firestore]);
  const { data: classesData } = useCollection<Class>(classesQuery);
  
  const studentClasses = useMemo(() => {
    if (user?.role === 'Siswa' && classesData) {
      return classesData.filter(c => c.studentIds?.includes(user.id))
    }
    return classesData;
  }, [classesData, user]);


  const classIds = useMemo(() => studentClasses?.map(c => c.id) ?? [], [studentClasses]);

  const materialsQuery = useMemoFirebase(() => {
    if (classIds.length === 0 || !firestore) return null;
    // We must query the collection group as materials are nested
    return query(collectionGroup(firestore, 'materials'), where('classId', 'in', classIds));
  }, [classIds, firestore]);
  const { data: materialsData } = useCollection<Material>(materialsQuery);
  
  const assignmentsQuery = useMemoFirebase(() => {
     if (classIds.length === 0 || !firestore) return null;
    return query(collectionGroup(firestore, 'assignments'), where('classId', 'in', classIds));
  }, [classIds, firestore]);
  const { data: assignmentsData } = useCollection<Assignment>(assignmentsQuery);
  
  const assignmentIds = useMemo(() => assignmentsData?.map(a => a.id) ?? [], [assignmentsData]);

  const submissionsQuery = useMemoFirebase(() => {
      if (!user || assignmentIds.length === 0 || !firestore) return null;
      const submissionsRef = collectionGroup(firestore, 'submissions');
      return user.role === 'Siswa'
          ? query(submissionsRef, where('assignmentId', 'in', assignmentIds), where('studentId', '==', user.id))
          : query(submissionsRef, where('assignmentId', 'in', assignmentIds));
  }, [user, assignmentIds, firestore]);
  const { data: submissionsData } = useCollection<Submission>(submissionsQuery);
  
  const submissionIds = useMemo(() => submissionsData?.map(s => s.id) ?? [], [submissionsData]);

  const appealsQuery = useMemoFirebase(() => {
      if (submissionIds.length === 0 || !firestore) return null;
      return query(collectionGroup(firestore, 'appeals'), where('submissionId', 'in', submissionIds));
  }, [submissionIds, firestore]);
  const { data: appealsData } = useCollection<Appeal>(appealsQuery);

  // Consolidate all data into a single store object
  const dataStore: DataStore = useMemo(() => ({
    users: usersData || [],
    classes: studentClasses || [],
    materials: materialsData || [],
    assignments: assignmentsData || [],
    submissions: submissionsData || [],
    appeals: appealsData || [],
  }), [usersData, studentClasses, materialsData, assignmentsData, submissionsData, appealsData]);

  const login = async (email: string): Promise<boolean> => {
    try {
      await signInWithEmailAndPassword(auth, email, 'password123');
      // Redirect is handled by useEffect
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
      // Redirect is handled by useEffect
      return true;
    } catch (error) {
      console.error("Firebase registration failed:", error);
      return false;
    }
  };

  // This function can be used for optimistic updates in the future, but for now it's a placeholder.
  const setData = (data: Partial<DataStore>) => {
    console.warn("setData is called, but it's a placeholder for optimistic updates and doesn't write to Firestore directly anymore.", data);
  };

  const contextValue = { user, firebaseUser, login, logout, register, loading, data: dataStore, setData };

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

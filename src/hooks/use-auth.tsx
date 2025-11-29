"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Auth, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, collection, collectionGroup, query, where, getDocs, setDoc } from 'firebase/firestore';

import { useFirebase, useMemoFirebase } from '@/firebase/provider';
import { useCollection } from '@/firebase/firestore/use-collection';
import { initiateEmailSignIn, initiateEmailSignUp } from '@/firebase/non-blocking-login';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';

import type { User, Role, Class, Assignment, Submission, Appeal, Material } from '@/lib/types';
import { useToast } from './use-toast';

interface AllData {
  users: User[];
  classes: Class[];
  materials: Material[];
  assignments: Assignment[];
  submissions: Submission[];
  appeals: Appeal[];
}
interface AuthContextType {
  firebaseUser: FirebaseUser | null;
  user: User | null;
  allData: AllData;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (name: string, email: string, pass: string, role: Role) => Promise<void>;
  loading: boolean;
  isDataLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { auth, firestore, isUserLoading: isFirebaseUserLoading } = useFirebase();
  const { toast } = useToast();
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      setFirebaseUser(fbUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [auth]);

  useEffect(() => {
    if (firebaseUser) {
      const userDocRef = doc(firestore, 'users', firebaseUser.uid);
      getDoc(userDocRef).then((docSnap) => {
        if (docSnap.exists()) {
          setUser(docSnap.data() as User);
        } else {
          console.log("No such user document!");
          setUser(null);
        }
      }).catch(error => {
        console.error("Error fetching user document:", error);
        setUser(null);
      });
    } else {
      setUser(null);
    }
  }, [firebaseUser, firestore]);
  
  // Data fetching
  const usersQuery = useMemoFirebase(() => collection(firestore, 'users'), [firestore]);
  const { data: usersData, isLoading: isUsersLoading } = useCollection<User>(usersQuery);
  
  const classesQuery = useMemoFirebase(() => {
    if (!user) return null;
    if (user.role === 'Admin') return collectionGroup(firestore, 'classes');
    if (user.role === 'Guru') return query(collectionGroup(firestore, 'classes'), where('guruId', '==', user.id));
    if (user.role === 'Siswa') return query(collectionGroup(firestore, 'classes'), where('studentIds', 'array-contains', user.id));
    return null;
  }, [firestore, user]);
  const { data: classesData, isLoading: isClassesLoading } = useCollection<Class>(classesQuery);
  
  const materialsQuery = useMemoFirebase(() => user ? collectionGroup(firestore, 'materialSummaries') : null, [firestore, user]);
  const { data: materialsData, isLoading: isMaterialsLoading } = useCollection<Material>(materialsQuery);

  const assignmentsQuery = useMemoFirebase(() => user ? collectionGroup(firestore, 'assignments') : null, [firestore, user]);
  const { data: assignmentsData, isLoading: isAssignmentsLoading } = useCollection<Assignment>(assignmentsQuery);

  const submissionsQuery = useMemoFirebase(() => user ? collectionGroup(firestore, 'submissions') : null, [firestore, user]);
  const { data: submissionsData, isLoading: isSubmissionsLoading } = useCollection<Submission>(submissionsQuery);

  const appealsQuery = useMemoFirebase(() => user ? collectionGroup(firestore, 'appeals') : null, [firestore, user]);
  const { data: appealsData, isLoading: isAppealsLoading } = useCollection<Appeal>(appealsQuery);
  
  const isDataLoading = isUsersLoading || isClassesLoading || isMaterialsLoading || isAssignmentsLoading || isSubmissionsLoading || isAppealsLoading;

  // Redirect logic
  useEffect(() => {
    if (loading) return;
    const isAuthPage = ['/login', '/register', '/'].includes(pathname);

    if (!firebaseUser && !isAuthPage) {
      router.push('/login');
    }
    if (firebaseUser && isAuthPage) {
      router.push('/dashboard');
    }
  }, [firebaseUser, loading, router, pathname]);

  const login = async (email: string, pass: string) => {
    initiateEmailSignIn(auth, email, pass);
  };

  const logout = async () => {
    await auth.signOut();
    router.push('/');
  };

  const register = async (name: string, email: string, pass: string, role: Role) => {
    try {
        const userCredential = await auth.createUserWithEmailAndPassword(email, pass);
        const newUser: User = {
            id: userCredential.user.uid,
            name,
            email,
            role,
            avatarUrl: `https://picsum.photos/seed/${name.replace(/\s/g, '')}/100/100`,
        };
        
        const userDocRef = doc(firestore, "users", newUser.id);
        setDocumentNonBlocking(userDocRef, newUser, {});
        
        setUser(newUser);
        setFirebaseUser(userCredential.user);
        
        toast({
            title: "Registration Successful",
            description: "You are now logged in.",
        });

    } catch (error: any) {
        console.error("Registration error:", error);
        toast({
            variant: "destructive",
            title: "Registration Failed",
            description: error.message || "An unknown error occurred.",
        });
    }
  };

  const allData = useMemo(() => ({
    users: usersData || [],
    classes: classesData || [],
    materials: materialsData || [],
    assignments: assignmentsData || [],
    submissions: submissionsData || [],
    appeals: appealsData || [],
  }), [usersData, classesData, materialsData, assignmentsData, submissionsData, appealsData]);

  const contextValue = { 
    firebaseUser, 
    user,
    allData,
    login,
    logout,
    register, 
    loading: loading || isFirebaseUserLoading,
    isDataLoading,
  };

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

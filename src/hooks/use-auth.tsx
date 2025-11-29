"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Auth, User as FirebaseUser, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, setDoc, getDoc, collection, getDocs, query, where, Firestore, addDoc } from 'firebase/firestore';

import type { User, Role, Class, Material, Assignment, Submission, Appeal } from '@/lib/types';
import { useFirebase, useUser, useCollection, useMemoFirebase } from '@/firebase';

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
  const router = useRouter();
  const pathname = usePathname();

  // Fetch user profile from Firestore when firebaseUser changes
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (firebaseUser) {
        const userDocRef = doc(firestore, "users", firebaseUser.uid);
        const userDocSnap = await getDoc(userDocRef);
        if (userDocSnap.exists()) {
          setUser(userDocSnap.data() as User);
        } else {
          // Handle case where user is authenticated but profile doesn't exist
          setUser(null); 
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    };

    if (!isUserLoading) {
      fetchUserProfile();
    }
  }, [firebaseUser, isUserLoading, firestore]);
  
  const usersQuery = useMemoFirebase(() => collection(firestore, 'users'), [firestore]);
  const { data: usersData } = useCollection<User>(usersQuery);
  
  const classesQuery = useMemoFirebase(() => {
      if (!user) return null;
      if (user.role === 'Guru') {
          return query(collection(firestore, 'users', user.id, 'classes'));
      }
      return query(collection(firestore, 'classes'), where('studentIds', 'array-contains', user.id));
  }, [firestore, user]);
  const { data: classesData } = useCollection<Class>(classesQuery);

  const assignmentsCollectionRef = useMemoFirebase(() => {
    if (!classesData || classesData.length === 0) return null;
    const classIds = classesData.map(c => c.id);
    if (classIds.length === 0) return null;
    return query(collection(firestore, 'assignments'), where('classId', 'in', classIds));
  }, [firestore, classesData]);
  const { data: assignmentsData } = useCollection<Assignment>(assignmentsCollectionRef);
  
  const materialsCollectionRef = useMemoFirebase(() => {
    if (!classesData || classesData.length === 0) return null;
    const classIds = classesData.map(c => c.id);
    if (classIds.length === 0) return null;
    return query(collection(firestore, 'materials'), where('classId', 'in', classIds));
  }, [firestore, classesData]);
  const { data: materialsData } = useCollection<Material>(materialsCollectionRef);
  
  const submissionsCollectionRef = useMemoFirebase(() => {
    if (!assignmentsData || assignmentsData.length === 0) return null;
    const assignmentIds = assignmentsData.map(a => a.id);
    if (assignmentIds.length === 0) return null;
    if(user?.role === 'Siswa') {
        return query(collection(firestore, 'submissions'), where('assignmentId', 'in', assignmentIds), where('studentId', '==', user.id));
    }
    return query(collection(firestore, 'submissions'), where('assignmentId', 'in', assignmentIds));
  }, [firestore, assignmentsData, user]);
  const { data: submissionsData } = useCollection<Submission>(submissionsCollectionRef);

  const appealsCollectionRef = useMemoFirebase(() => {
    if (!submissionsData || submissionsData.length === 0) return null;
    const submissionIds = submissionsData.map(s => s.id);
     if (submissionIds.length === 0) return null;
    return query(collection(firestore, 'appeals'), where('submissionId', 'in', submissionIds));
  }, [firestore, submissionsData]);
  const { data: appealsData } = useCollection<Appeal>(appealsCollectionRef);
  
  const allData: DataStore = useMemo(() => ({
      users: usersData || [],
      classes: classesData || [],
      assignments: assignmentsData || [],
      materials: materialsData || [],
      submissions: submissionsData || [],
      appeals: appealsData || [],
  }), [usersData, classesData, assignmentsData, materialsData, submissionsData, appealsData]);


  // Redirect logic
  useEffect(() => {
    if (!loading && !user && !isUserLoading && !['/login', '/register', '/'].includes(pathname)) {
      router.push('/login');
    }
    if (!loading && user && !isUserLoading && ['/login', '/register', '/'].includes(pathname)) {
      router.push('/dashboard');
    }
  }, [user, loading, isUserLoading, router, pathname]);

  const login = async (email: string): Promise<boolean> => {
    try {
      await signInWithEmailAndPassword(auth, email, 'password123');
      router.push('/dashboard');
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
      const userCredential = await createUserWithEmailAndPassword(auth, email, 'password123'); // Fixed password
      const newUser: User = {
        id: userCredential.user.uid,
        name,
        email,
        role,
        avatarUrl: `https://picsum.photos/seed/${name.replace(/\s/g, '')}/100/100`
      };
      
      await setDoc(doc(firestore, "users", userCredential.user.uid), newUser);

      setUser(newUser);
      router.push('/dashboard');
      return true;
    } catch (error) {
      console.error("Firebase registration failed:", error);
      return false;
    }
  };

 const setData = async (data: Partial<DataStore>) => {
    // This function is now responsible for writing data to Firestore
    try {
        if (data.classes && user) {
            const classData = data.classes[data.classes.length - 1]; // Assuming new class is last
             const newClassData = {
                ...classData,
                guruId: user.id,
                studentIds: [],
            };
            await addDoc(collection(firestore, 'users', user.id, 'classes'), newClassData);
        }
        // ... handle other data types similarly
    } catch (error) {
        console.error("Error writing to Firestore:", error);
    }
};

  const contextValue = { user, firebaseUser, login, logout, register, loading: isUserLoading || loading, data: allData, setData };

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

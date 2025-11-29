
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Auth, User as FirebaseUser, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, setDoc, getDoc, collection, getDocs, query, where, Firestore, addDoc, onSnapshot } from 'firebase/firestore';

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
  const [dataStore, setDataStore] = useState<DataStore>({
    users: [],
    classes: [],
    materials: [],
    assignments: [],
    submissions: [],
    appeals: [],
  });
  const router = useRouter();
  const pathname = usePathname();

  // Fetch user profile from Firestore when firebaseUser changes
  useEffect(() => {
    if (isUserLoading) {
      setLoading(true);
      return;
    }
    if (firebaseUser) {
      const userDocRef = doc(firestore, "users", firebaseUser.uid);
      const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
        if (docSnap.exists()) {
          setUser(docSnap.data() as User);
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
  
  // New combined useEffect for fetching all data based on user role
  useEffect(() => {
    if (!user) {
      setDataStore({ users: [], classes: [], materials: [], assignments: [], submissions: [], appeals: [] });
      return;
    };

    let usersUnsubscribe = () => {};
    let classesUnsubscribe = () => {};
    let materialsUnsubscribe = () => {};
    let assignmentsUnsubscribe = () => {};
    let submissionsUnsubscribe = () => {};
    let appealsUnsubscribe = () => {};

    // 1. Fetch Users (only for Admin)
    if (user.role === 'Admin') {
      const usersQuery = query(collection(firestore, 'users'));
      usersUnsubscribe = onSnapshot(usersQuery, (snapshot) => {
        const users = snapshot.docs.map(doc => ({ ...doc.data() as User, id: doc.id }));
        setDataStore(prev => ({ ...prev, users }));
      });
    }

    // 2. Fetch Classes
    const classesQuery = user.role === 'Guru'
      ? query(collection(firestore, `users/${user.id}/classes`))
      : query(collection(firestore, 'classes'), where('studentIds', 'array-contains', user.id));
      
    classesUnsubscribe = onSnapshot(classesQuery, (classesSnapshot) => {
      const fetchedClasses = classesSnapshot.docs.map(doc => ({ ...doc.data() as Class, id: doc.id }));
      setDataStore(prev => ({ ...prev, classes: fetchedClasses }));

      if (fetchedClasses.length === 0) {
        setDataStore(prev => ({ ...prev, materials: [], assignments: [], submissions: [], appeals: [] }));
        return;
      }
      
      const classIds = fetchedClasses.map(c => c.id);

      // 3. Fetch Materials
      const materialsQuery = query(collection(firestore, 'materials'), where('classId', 'in', classIds));
      materialsUnsubscribe = onSnapshot(materialsQuery, (snapshot) => {
        const materials = snapshot.docs.map(doc => ({ ...doc.data() as Material, id: doc.id }));
        setDataStore(prev => ({ ...prev, materials }));
      });

      // 4. Fetch Assignments
      const assignmentsQuery = query(collection(firestore, 'assignments'), where('classId', 'in', classIds));
      assignmentsUnsubscribe = onSnapshot(assignmentsQuery, (snapshot) => {
        const assignments = snapshot.docs.map(doc => ({ ...doc.data() as Assignment, id: doc.id }));
        setDataStore(prev => ({ ...prev, assignments }));

        if (assignments.length === 0) {
            setDataStore(prev => ({ ...prev, submissions: [], appeals: [] }));
            return;
        }

        const assignmentIds = assignments.map(a => a.id);
        
        // 5. Fetch Submissions
        const submissionsQuery = user.role === 'Siswa'
            ? query(collection(firestore, 'submissions'), where('assignmentId', 'in', assignmentIds), where('studentId', '==', user.id))
            : query(collection(firestore, 'submissions'), where('assignmentId', 'in', assignmentIds));
        
        submissionsUnsubscribe = onSnapshot(submissionsQuery, (snapshot) => {
          const submissions = snapshot.docs.map(doc => ({ ...doc.data() as Submission, id: doc.id }));
          setDataStore(prev => ({ ...prev, submissions }));

          if (submissions.length === 0) {
              setDataStore(prev => ({ ...prev, appeals: [] }));
              return;
          }

          const submissionIds = submissions.map(s => s.id);
          
          // 6. Fetch Appeals
          const appealsQuery = query(collection(firestore, 'appeals'), where('submissionId', 'in', submissionIds));
          appealsUnsubscribe = onSnapshot(appealsQuery, (snapshot) => {
            const appeals = snapshot.docs.map(doc => ({ ...doc.data() as Appeal, id: doc.id }));
            setDataStore(prev => ({ ...prev, appeals }));
          });
        });
      });
    });

    return () => {
      usersUnsubscribe();
      classesUnsubscribe();
      materialsUnsubscribe();
      assignmentsUnsubscribe();
      submissionsUnsubscribe();
      appealsUnsubscribe();
    }
  }, [user, firestore]);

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

      // No need to call setUser here, the onSnapshot listener will do it.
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
        if (data.classes && user && user.role === 'Guru') {
             for (const classData of data.classes) {
                if (!classData.id.startsWith('class-')) { // A crude way to check if it's a new class
                    await addDoc(collection(firestore, 'users', user.id, 'classes'), classData);
                }
            }
        }
        if (data.assignments && user && user.role === 'Guru') {
             for (const assignment of data.assignments) {
                if (!assignment.id.startsWith('assign-')) {
                     await addDoc(collection(firestore, 'assignments'), assignment);
                }
            }
        }
         if (data.submissions && user && user.role === 'Siswa') {
             for (const submission of data.submissions) {
                if (!submission.id.startsWith('sub-')) {
                     await addDoc(collection(firestore, 'submissions'), submission);
                }
            }
        }
        if (data.appeals && user && user.role === 'Siswa') {
             for (const appeal of data.appeals) {
                if (!appeal.id.startsWith('appeal-')) {
                     await addDoc(collection(firestore, 'appeals'), appeal);
                }
            }
        }
    } catch (error) {
        console.error("Error writing to Firestore:", error);
    }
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

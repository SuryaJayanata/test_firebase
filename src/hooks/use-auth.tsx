"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import type { User, Role, Class, Material, Assignment, Submission, Appeal } from '@/lib/types';
import { 
    users as initialUsers, 
    classes as initialClasses,
    materials as initialMaterials,
    assignments as initialAssignments,
    submissions as initialSubmissions,
    appeals as initialAppeals
} from '@/lib/data';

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
  login: (email: string) => boolean;
  logout: () => void;
  register: (name: string, email: string, role: Role) => boolean;
  loading: boolean;
  data: DataStore;
  setData: (data: Partial<DataStore>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Initial seed data if localStorage is empty
const seedData = () => {
    initialUsers.push(
        { id: 'user-1', name: 'Admin', email: 'admin@example.com', role: 'Admin', avatarUrl: 'https://picsum.photos/seed/admin/100/100' },
        { id: 'user-2', name: 'Budi Guru', email: 'guru@example.com', role: 'Guru', avatarUrl: 'https://picsum.photos/seed/guru/100/100' },
        { id: 'user-3', name: 'Ani Siswa', email: 'siswa@example.com', role: 'Siswa', avatarUrl: 'https://picsum.photos/seed/siswa/100/100' }
    );
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [data, setStore] = useState<DataStore>({
      users: [],
      classes: [],
      materials: [],
      assignments: [],
      submissions: [],
      appeals: [],
  });
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setLoading(true);
    try {
      const storedData = localStorage.getItem('classmate-ai-data');
      let appData: DataStore;

      if (storedData) {
        appData = JSON.parse(storedData);
      } else {
        // Seed initial data if nothing in storage
        seedData();
        appData = {
          users: initialUsers,
          classes: initialClasses,
          materials: initialMaterials,
          assignments: initialAssignments,
          submissions: initialSubmissions,
          appeals: initialAppeals
        };
        localStorage.setItem('classmate-ai-data', JSON.stringify(appData));
      }
      
      setStore(appData);

      const storedUserId = localStorage.getItem('classmate-ai-user-id');
      if (storedUserId) {
        const foundUser = appData.users.find(u => u.id === storedUserId);
        setUser(foundUser || null);
        if (!foundUser && !['/login', '/register', '/'].includes(pathname)) {
            router.push('/');
        }
      } else {
        setUser(null);
        if (!['/login', '/register', '/'].includes(pathname)) {
            router.push('/');
        }
      }
    } catch (error) {
      console.error("Could not access local storage or parse data", error);
      setUser(null);
      // Handle data reset on error if needed
    } finally {
      setLoading(false);
    }
  }, [router, pathname]);
  
  const setData = (newData: Partial<DataStore>) => {
      setStore(prevData => {
          const updatedData = { ...prevData, ...newData };
          localStorage.setItem('classmate-ai-data', JSON.stringify(updatedData));
          return updatedData;
      });
  };

  const login = (email: string): boolean => {
    const foundUser = data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('classmate-ai-user-id', foundUser.id);
      router.push('/dashboard');
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('classmate-ai-user-id');
    router.push('/');
  };

  const register = (name: string, email: string, role: Role): boolean => {
    if (data.users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        return false; // User already exists
    }
    const newUser: User = {
        id: `user-${Date.now()}`,
        name,
        email,
        role,
        avatarUrl: `https://picsum.photos/seed/${name}/100/100`
    };
    
    setData({ users: [...data.users, newUser] });
    
    // Automatically log in the new user
    setUser(newUser);
    localStorage.setItem('classmate-ai-user-id', newUser.id);
    router.push('/dashboard');
    return true;
  };

  const contextValue = { user, login, logout, register, loading, data, setData };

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

"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import type { User, Role } from '@/lib/types';
import { users as initialUsers } from '@/lib/data';

interface AuthContextType {
  user: User | null;
  login: (email: string) => Promise<boolean>;
  logout: () => void;
  register: (name: string, email: string, role: Role) => Promise<boolean>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// In-memory user store for demo purposes
let usersDB = [...initialUsers];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const router = useRouter();
  const pathname = usePathname();
  
  // Simulate checking auth status on mount
  useEffect(() => {
    const loggedInUserEmail = localStorage.getItem('loggedInUser');
    if (loggedInUserEmail) {
      const foundUser = usersDB.find(u => u.email === loggedInUserEmail);
      setUser(foundUser || null);
    }
    setLoading(false);
  }, []);

  // Redirect logic
  useEffect(() => {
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
    setLoading(true);
    const foundUser = usersDB.find(u => u.email === email);
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('loggedInUser', email);
      setLoading(false);
      return true;
    }
    setLoading(false);
    return false;
  };

  const logout = async () => {
    setUser(null);
    localStorage.removeItem('loggedInUser');
    router.push('/');
  };

  const register = async (name: string, email: string, role: Role): Promise<boolean> => {
    if (usersDB.some(u => u.email === email)) {
      return false; // User already exists
    }
    const newUser: User = {
      id: `user-${Date.now()}`,
      name,
      email,
      role,
      avatarUrl: `https://picsum.photos/seed/${name.replace(/\s/g, '')}/100/100`
    };
    usersDB.push(newUser);
    
    // Automatically log in the new user
    setUser(newUser);
    localStorage.setItem('loggedInUser', email);
    
    return true;
  };

  const contextValue = { user, login, logout, register, loading };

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

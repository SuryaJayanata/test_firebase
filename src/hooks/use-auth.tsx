"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import type { User, Role } from '@/lib/types';
import { users } from '@/lib/data'; // We'll still use this as a temporary in-memory store

interface AuthContextType {
  user: User | null;
  login: (email: string) => boolean; // returns true on success
  logout: () => void;
  register: (name: string, email: string, role: Role) => boolean; // returns true on success
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // This effect runs on initial load and whenever the user state changes.
    // It's responsible for redirecting users based on their auth status.
    setLoading(true);
    try {
      const storedUserId = localStorage.getItem('classmate-ai-user-id');
      if (storedUserId) {
        const foundUser = users.find(u => u.id === storedUserId);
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
      console.error("Could not access local storage", error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [router, pathname]);

  const login = (email: string): boolean => {
    const foundUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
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
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        return false; // User already exists
    }
    const newUser: User = {
        id: `user-${Date.now()}`,
        name,
        email,
        role,
        avatarUrl: `https://picsum.photos/seed/${name}/100/100`
    };
    users.push(newUser); // Add to our in-memory user list
    
    // Automatically log in the new user
    setUser(newUser);
    localStorage.setItem('classmate-ai-user-id', newUser.id);
    router.push('/dashboard');
    return true;
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register, loading }}>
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

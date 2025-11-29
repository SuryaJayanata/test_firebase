"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/icons";
import { useToast } from "@/hooks/use-toast";
import { Loader } from "lucide-react";

export default function LoginPage() {
  const { login, loading } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState('guru@example.com');
  const [password, setPassword] = useState('password123');

  const handleLogin = async () => {
    const success = await login(email);
    if (!success) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: "User not found. Please check your email.",
      });
    }
    // On success, the AuthProvider will handle the redirect
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-background">
      <div className="flex flex-col items-center gap-4 mb-8 text-primary">
         <Link href="/" className="flex items-center gap-2">
            <Logo className="h-12 w-12" />
            <h1 className="text-3xl font-headline font-bold">Classmate AI</h1>
         </Link>
      </div>
      <Card className="w-full max-w-sm shadow-xl">
        <CardHeader>
          <CardTitle className="font-headline">Welcome Back!</CardTitle>
          <CardDescription>Enter your email to log in to your account.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid w-full items-center gap-4">
            <div className="flex flex-col space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="guru@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
             <div className="flex flex-col space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                readOnly
              />
               <p className="text-xs text-muted-foreground">Default password is "password123"</p>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button className="w-full" onClick={handleLogin} disabled={loading || !email}>
            {loading ? <Loader className="animate-spin" /> : "Login"}
          </Button>
          <p className="text-sm text-muted-foreground">
            Don't have an account? <Link href="/register" className="text-primary hover:underline">Register</Link>
          </p>
        </CardFooter>
      </Card>
    </main>
  );
}

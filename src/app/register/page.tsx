"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import type { Role } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Logo } from "@/components/icons";
import { useToast } from "@/hooks/use-toast";

export default function RegisterPage() {
  const { register } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('password123'); // Default password
  const [role, setRole] = useState<Role>("Siswa");

  const handleRegister = async () => {
    if (!name || !email || !role) {
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: "Please fill out all fields.",
      });
      return;
    }
    const success = await register(name, email, role);
    if (!success) {
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: "An account with this email may already exist.",
      });
    }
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
          <CardTitle className="font-headline">Create an Account</CardTitle>
          <CardDescription>Join Classmate AI to begin your journey.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Full Name</Label>
              <Input 
                id="name" 
                placeholder="Ani" 
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="ani.siswa@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
               <p className="text-xs text-muted-foreground">Default password is "password123"</p>
            </div>
            <div className="space-y-2">
                <Label>I am a...</Label>
                <RadioGroup defaultValue="Siswa" onValueChange={(value: Role) => setRole(value)} className="flex gap-4">
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Siswa" id="role-siswa" />
                        <Label htmlFor="role-siswa">Siswa (Student)</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Guru" id="role-guru" />
                        <Label htmlFor="role-guru">Guru (Teacher)</Label>
                    </div>
                </RadioGroup>
            </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button className="w-full" onClick={handleRegister} disabled={!name || !email || !role}>
            Register
          </Button>
           <p className="text-sm text-muted-foreground">
            Already have an account? <Link href="/login" className="text-primary hover:underline">Log In</Link>
          </p>
        </CardFooter>
      </Card>
    </main>
  );
}

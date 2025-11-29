"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/hooks/use-auth';
import type { Class, User } from '@/lib/types';
import { users as allUsers, classes as allClasses } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, User as UserIcon } from 'lucide-react';
import { CreateClassModal } from './create-class-modal';
import { Badge } from '../ui/badge';
import { Skeleton } from '../ui/skeleton';

export function ClassList() {
  const { user, loading } = useAuth();
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [classesData, setClassesData] = useState<Class[]>([]);
  const [usersData, setUsersData] = useState<User[]>(allUsers);

  useEffect(() => {
    if (user) {
      if (user.role === 'Guru') {
        setClassesData(allClasses.filter(c => c.guruId === user.id));
      } else if (user.role === 'Siswa') {
        setClassesData(allClasses.filter(c => c.studentIds.includes(user.id)));
      }
    }
  }, [user]);

  if (loading) {
    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-36" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <Skeleton className="h-40 w-full" />
              <CardHeader>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full" />
              </CardHeader>
              <CardFooter className="bg-muted/50 p-4">
                 <Skeleton className="h-6 w-24" />
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!user) return null;

  const getGuruName = (guruId: string) => {
    return usersData?.find(u => u.id === guruId)?.name || 'Unknown';
  }

  const handleClassCreated = (newClass: Class) => {
    allClasses.push(newClass);
    setClassesData(prev => [...prev, newClass]);
  }

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-headline font-bold">
          {user.role === 'Guru' ? 'Your Classes' : 'Enrolled Classes'}
        </h2>
        {user.role === 'Guru' && (
          <Button onClick={() => setCreateModalOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" /> Create Class
          </Button>
        )}
         {user.role === 'Siswa' && (
          <Button variant="outline">
            Join Class
          </Button>
        )}
      </div>
      {classesData && classesData.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {classesData.map(c => (
            <Link href={`/classes/${c.id}`} key={c.id}>
              <Card className="overflow-hidden h-full flex flex-col hover:border-primary transition-colors">
                <div className="relative h-40 w-full">
                  <Image src={c.bannerUrl} alt={c.name} fill style={{objectFit: 'cover'}} data-ai-hint="classroom abstract" />
                </div>
                <CardHeader>
                  <CardTitle className="font-headline text-xl">{c.name}</CardTitle>
                  <CardDescription className="line-clamp-2">{c.description}</CardDescription>
                </CardHeader>
                <CardFooter className="mt-auto flex justify-between bg-muted/50 p-4">
                  <Badge variant="outline" className="flex items-center gap-2">
                    <UserIcon className="h-3 w-3" />
                    {c.studentIds.length} Students
                  </Badge>
                  {user.role === 'Siswa' && (
                    <span className="text-sm text-muted-foreground">
                        Guru: {getGuruName(c.guruId)}
                    </span>
                  )}
                  {user.role === 'Guru' && (
                      <Badge variant="secondary">Code: {c.classCode}</Badge>
                  )}
                </CardFooter>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
          <h3 className="text-xl font-semibold">No classes found</h3>
          <p className="text-muted-foreground mt-2">
            {user.role === 'Guru' ? "Click 'Create Class' to get started." : "Join a class using a class code."}
          </p>
        </div>
      )}
      {user.role === 'Guru' && (
        <CreateClassModal
          isOpen={isCreateModalOpen}
          setIsOpen={setCreateModalOpen}
          onClassCreated={handleClassCreated}
        />
      )}
    </>
  );
}

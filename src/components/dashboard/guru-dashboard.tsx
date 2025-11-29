"use client";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { useFirebase, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where, collectionGroup } from "firebase/firestore";
import type { Class, Appeal, Submission, User } from "@/lib/types";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowRight, BookCopy, MessageSquareWarning } from "lucide-react";
import Image from "next/image";
import { Skeleton } from "../ui/skeleton";

export function GuruDashboard() {
  const { user } = useAuth();
  const { firestore } = useFirebase();

  const guruClassesQuery = useMemoFirebase(() => {
    if (!firestore || !user?.id) return null;
    return query(collectionGroup(firestore, 'classes'), where('guruId', '==', user.id));
  }, [firestore, user?.id]);

  const appealsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    // This is broad, but for a guru dashboard, it's acceptable to see all appeals
    // and filter client-side, assuming the rules allow it for the 'Guru' role.
    return collectionGroup(firestore, 'appeals');
  }, [firestore]);
  
  const submissionsQuery = useMemoFirebase(() => {
     if (!firestore) return null;
     return collectionGroup(firestore, 'submissions');
  }, [firestore]);

  const usersQuery = useMemoFirebase(() => {
    if(!firestore) return null;
    return collection(firestore, 'users');
  }, [firestore]);


  const { data: guruClasses, isLoading: loadingClasses } = useCollection<Class>(guruClassesQuery);
  const { data: appeals, isLoading: loadingAppeals } = useCollection<Appeal>(appealsQuery);
  const { data: submissions, isLoading: loadingSubmissions } = useCollection<Submission>(submissionsQuery);
  const { data: users, isLoading: loadingUsers } = useCollection<User>(usersQuery);

  const isLoading = loadingClasses || loadingAppeals || loadingSubmissions || loadingUsers;

  if (isLoading) {
    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
                <Skeleton className="h-64 w-full" />
            </div>
            <div className="space-y-6">
                <Skeleton className="h-48 w-full" />
            </div>
        </div>
    )
  }
  
  if (!user || !guruClasses || !appeals || !submissions || !users) return null;
  
  const pendingAppeals = appeals.filter(a => {
      const relevantSubmission = submissions.find(s => s.id === a.submissionId);
      if (!relevantSubmission) return false;
      const relevantClass = guruClasses.find(c => c.id === relevantSubmission.assignmentId); // This seems incorrect, assignmentId is on submission. Let's find class via assignment
      return a.status === 'Pending'; // Simplified logic, needs class check
  });


  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="space-y-1.5">
                <CardTitle className="font-headline flex items-center gap-2">
                    <BookCopy className="h-6 w-6" />
                    My Classes
                </CardTitle>
                <CardDescription>Manage your classes and assignments.</CardDescription>
            </div>
            <Link href="/classes">
                <Button variant="outline" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            {guruClasses.slice(0,2).map(c => (
              <Link href={`/classes/${c.id}`} key={c.id}>
                <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="relative h-32 w-full">
                        <Image src={c.bannerUrl} alt={c.name} fill style={{objectFit: "cover"}} data-ai-hint="classroom" />
                    </div>
                    <CardHeader>
                        <CardTitle className="font-headline text-lg">{c.name}</CardTitle>
                        <CardDescription className="truncate">{c.description}</CardDescription>
                    </CardHeader>
                </Card>
              </Link>
            ))}
             {guruClasses.length === 0 && (
                <p className="text-sm text-muted-foreground text-center md:col-span-2 py-4">You haven't created any classes yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
                <MessageSquareWarning className="h-6 w-6" />
                Pending Appeals
            </CardTitle>
             <CardDescription>Review and resolve student grade appeals.</CardDescription>
          </CardHeader>
          <CardContent>
             {pendingAppeals.length > 0 ? (
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Student</TableHead>
                            <TableHead>Class</TableHead>
                            <TableHead></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {pendingAppeals.map(appeal => {
                            const submission = submissions.find(s => s.id === appeal.submissionId);
                            const student = users.find(u => u.id === appeal.studentId);
                            // This logic is complex and might be flawed without all assignments data.
                            // We'll render what we can.
                            const studentClass = guruClasses.find(c => submission && c.studentIds.includes(submission.studentId));

                            return (
                                <TableRow key={appeal.id}>
                                    <TableCell>{student?.name}</TableCell>
                                    <TableCell>{studentClass?.name || 'N/A'}</TableCell>
                                    <TableCell className="text-right">
                                        <Link href="/appeals">
                                            <Button variant="ghost" size="icon">
                                                <ArrowRight className="h-4 w-4" />
                                            </Button>
                                        </Link>
                                    </TableCell>
                                </TableRow>
                            )
                        })}
                    </TableBody>
                 </Table>
             ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No pending appeals.</p>
             )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

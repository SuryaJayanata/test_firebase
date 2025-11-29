"use client";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "@/hooks/use-auth";
import { useFirebase, useCollection, useMemoFirebase } from "@/firebase";
import { collectionGroup, query, where } from "firebase/firestore";
import type { Assignment, Submission, Class } from "@/lib/types";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GradesChart } from "./grades-chart";
import { ArrowRight, FileText } from "lucide-react";
import { Skeleton } from "../ui/skeleton";
import { useMemo } from "react";

export function SiswaDashboard() {
  const { user, loading: authLoading } = useAuth();
  const { firestore } = useFirebase();
  
  const submissionsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.id) return null;
    return query(collectionGroup(firestore, 'submissions'), where('studentId', '==', user.id));
  }, [firestore, user?.id]);

  const { data: studentSubmissions, isLoading: loadingSubmissions } = useCollection<Submission>(submissionsQuery);

  const classesQuery = useMemoFirebase(() => {
    if(!firestore || !user?.id) return null;
    return query(collectionGroup(firestore, 'classes'), where('studentIds', 'array-contains', user.id));
  }, [firestore, user?.id]);
  
  const { data: studentClasses, isLoading: loadingClasses } = useCollection<Class>(classesQuery);

  const studentClassIds = useMemo(() => studentClasses?.map(c => c.id) ?? [], [studentClasses]);

  const assignmentsQuery = useMemoFirebase(() => {
    if(!firestore || studentClassIds.length === 0) return null;
    return query(collectionGroup(firestore, 'assignments'), where('classId', 'in', studentClassIds));
  }, [firestore, studentClassIds]);

  const { data: assignments, isLoading: loadingAssignments } = useCollection<Assignment>(assignmentsQuery);

  const isLoading = authLoading || loadingSubmissions || loadingClasses || loadingAssignments;

  if (isLoading) {
    return (
       <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div className="lg:col-span-2">
              <Skeleton className="h-80 w-full" />
          </div>
          <div className="space-y-6">
              <Skeleton className="h-40" />
              <Skeleton className="h-52" />
          </div>
      </div>
    )
  }
  
  if (!user || !studentSubmissions || !studentClasses || !assignments) return null;
  
  const submittedAssignmentIds = studentSubmissions.map(s => s.assignmentId);

  const pendingAssignments = assignments.filter(a => 
    !submittedAssignmentIds.includes(a.id) && 
    new Date(a.dueDate) > new Date()
  );

  const gradedSubmissions = studentSubmissions.filter(s => s.grade);
  const averageGrade = gradedSubmissions.length > 0 
    ? gradedSubmissions.reduce((acc, s) => acc + (s.grade?.score || 0), 0) / gradedSubmissions.length
    : 0;

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <GradesChart submissions={studentSubmissions} />
      </div>
      
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Overall Grade</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center flex-col">
            <div className="text-6xl font-bold text-primary">{averageGrade > 0 ? averageGrade.toFixed(1) : 'N/A'}</div>
            <p className="text-sm text-muted-foreground mt-2">Average score of all assignments</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <FileText className="h-6 w-6" />
              Pending Assignments
            </CardTitle>
            <CardDescription>Tasks you need to complete.</CardDescription>
          </CardHeader>
          <CardContent>
            {pendingAssignments.length > 0 ? (
                <ul className="space-y-4">
                    {pendingAssignments.slice(0, 3).map(assignment => (
                        <li key={assignment.id} className="flex items-center">
                            <div>
                                <h4 className="font-semibold">{assignment.title}</h4>
                                <p className="text-sm text-muted-foreground">
                                    Due in {formatDistanceToNow(new Date(assignment.dueDate))}
                                </p>
                            </div>
                             <Link href={`/classes/${assignment.classId}`} className="ml-auto">
                                <Button variant="secondary" size="sm">
                                    View <ArrowRight className="h-3 w-3 ml-1" />
                                </Button>
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-sm text-muted-foreground text-center py-4">You're all caught up!</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

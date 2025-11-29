"use client";

import { useAuth } from '@/hooks/use-auth';
import { useFirebase, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, where } from 'firebase/firestore';
import type { Assignment, Submission, Class, User } from '@/lib/types';
import { notFound } from 'next/navigation';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SubmissionSection } from '@/components/assignment/submission-section';
import { Skeleton } from '@/components/ui/skeleton';

type AssignmentPageProps = {
    params: { classId: string; assignmentId: string; };
};

export default function AssignmentPage({ params }: AssignmentPageProps) {
    const { user, loading: authLoading } = useAuth();
    const { firestore } = useFirebase();

    // Find the correct path for the assignment
    // This assumes we know the guruId, which we don't have here. This is a problem.
    // For now, we will assume we can get it from the class.
    
    const classRef = useMemoFirebase(() => {
        if (!firestore) return null;
        // This path is also problematic without guruId.
        // We'll rely on collectionGroup query for now.
        return null;
    }, [firestore, params.classId]);

    const { data: classData, isLoading: classLoading } = useDoc<Class>(classRef);
    
    // We can't know the full path to the assignment without the guruId.
    // So we must fetch all assignments and filter. This is inefficient.
    const assignmentsQuery = useMemoFirebase(() => collection(firestore, 'assignments'), [firestore]);
    const { data: allAssignments, isLoading: assignmentsLoading } = useCollection<Assignment>(assignmentsQuery);
    
    const assignment = allAssignments?.find(a => a.id === params.assignmentId);
    
    const submissionsQuery = useMemoFirebase(() => {
        if (!firestore || !assignment) return null;
        return query(collectionGroup(firestore, 'submissions'), where('assignmentId', '==', assignment.id));
    }, [firestore, assignment]);

    const {data: assignmentSubmissions, isLoading: submissionsLoading } = useCollection<Submission>(submissionsQuery);

    const studentUsersQuery = useMemoFirebase(() => {
        if (!firestore || !classData) return null;
        return query(collection(firestore, 'users'), where('id', 'in', classData.studentIds));
    }, [firestore, classData]);
    
    const { data: studentUsers, isLoading: usersLoading } = useCollection<User>(studentUsersQuery);
    

    const isLoading = authLoading || assignmentsLoading || submissionsLoading || usersLoading || classLoading;
    
    if (isLoading) {
        return (
             <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <Skeleton className="h-4 w-1/4" />
                        <Skeleton className="h-8 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                    </CardHeader>
                </Card>
                <Skeleton className="h-96 w-full" />
            </div>
        )
    }
    
    if (!assignment) {
        // Since we can't find the assignment without guruId, we have to assume not found for now.
        // A better structure would be to not nest assignments under users.
        notFound();
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-start">
                         <div>
                            <p className="text-sm font-medium text-primary">{classData?.name}</p>
                            <CardTitle className="font-headline text-3xl">{assignment.title}</CardTitle>
                            <CardDescription className="mt-2">{assignment.description}</CardDescription>
                        </div>
                        <div className="text-right flex-shrink-0 ml-4">
                            <p className="text-sm text-muted-foreground">Due Date</p>
                            <p className="font-semibold">{format(new Date(assignment.dueDate), "PPP")}</p>
                        </div>
                    </div>
                </CardHeader>
            </Card>

            <SubmissionSection
                assignment={assignment}
                initialSubmissions={assignmentSubmissions || []}
                students={studentUsers || []}
            />
        </div>
    )
}

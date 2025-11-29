"use client";
import { useAuth } from '@/hooks/use-auth';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, collectionGroup, query, where } from 'firebase/firestore';
import { AppealsClientPage } from '@/components/appeals/appeals-client-page';
import { Skeleton } from '@/components/ui/skeleton';
import type { Appeal, Submission, User, Assignment, Class } from '@/lib/types';
import { Card, CardContent, CardHeader } from '@/components/ui/card';


export default function AppealsPage() {
    const { user, loading: authLoading } = useAuth();
    const { firestore } = useFirebase();

    // Queries for all data needed by AppealsClientPage
    const appealsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collectionGroup(firestore, 'appeals');
    }, [firestore]);

    const submissionsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collectionGroup(firestore, 'submissions');
    }, [firestore]);

    const usersQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'users');
    }, [firestore]);
    
    const assignmentsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collectionGroup(firestore, 'assignments');
    }, [firestore]);

    const classesQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collectionGroup(firestore, 'classes');
    }, [firestore]);

    const { data: appeals, isLoading: appealsLoading } = useCollection<Appeal>(appealsQuery);
    const { data: submissions, isLoading: submissionsLoading } = useCollection<Submission>(submissionsQuery);
    const { data: users, isLoading: usersLoading } = useCollection<User>(usersQuery);
    const { data: assignments, isLoading: assignmentsLoading } = useCollection<Assignment>(assignmentsQuery);
    const { data: classes, isLoading: classesLoading } = useCollection<Class>(classesQuery);

    const isLoading = authLoading || appealsLoading || submissionsLoading || usersLoading || assignmentsLoading || classesLoading;

    if (isLoading || !appeals || !submissions || !users || !assignments || !classes) {
        return (
            <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-48 mb-2" />
                    <Skeleton className="h-4 w-64" />
                </CardHeader>
                <CardContent className="space-y-4">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                </CardContent>
            </Card>
        )
    }

    return (
        <AppealsClientPage 
            initialAppeals={appeals}
            allSubmissions={submissions}
            allUsers={users}
            allAssignments={assignments}
            allClasses={classes}
        />
    )
}

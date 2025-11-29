"use client";
import { useAuth } from '@/hooks/use-auth';
import { appeals as all_appeals, submissions as all_submissions, users as all_users, assignments as all_assignments, classes as all_classes } from '@/lib/data';
import { AppealsClientPage } from '@/components/appeals/appeals-client-page';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

export default function AppealsPage() {
    const { loading: authLoading } = useAuth();

    if (authLoading) {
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
            initialAppeals={all_appeals}
            allSubmissions={all_submissions}
            allUsers={all_users}
            allAssignments={all_assignments}
            allClasses={all_classes}
        />
    )
}

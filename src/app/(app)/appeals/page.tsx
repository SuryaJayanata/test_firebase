"use client";
import { useAuth } from '@/hooks/use-auth';
import { AppealsClientPage } from '@/components/appeals/appeals-client-page';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

export default function AppealsPage() {
    const { isDataLoading, allData } = useAuth();

    if (isDataLoading) {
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
            initialAppeals={allData.appeals}
            allSubmissions={allData.submissions}
            allUsers={allData.users}
            allAssignments={allData.assignments}
            allClasses={allData.classes}
        />
    )
}

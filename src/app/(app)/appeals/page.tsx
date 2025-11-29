"use client";
import { useAuth } from '@/hooks/use-auth';
import { AppealsClientPage } from '@/components/appeals/appeals-client-page';
import { Skeleton } from '@/components/ui/skeleton';


export default function AppealsPage() {
    const { data, loading } = useAuth();

    if (loading) {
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

    // Pass all data to the client, it will filter and handle logic
    return (
        <AppealsClientPage 
            initialAppeals={data.appeals}
            allSubmissions={data.submissions}
            allUsers={data.users}
            allAssignments={data.assignments}
            allClasses={data.classes}
        />
    )
}

// Dummy components for skeleton
function Card({ children }: { children: React.ReactNode }) {
    return <div className="p-4 border rounded-lg">{children}</div>
}
function CardHeader({ children }: { children: React.ReactNode }) {
    return <div className="mb-4">{children}</div>
}
function CardContent({ children, className }: { children: React.ReactNode, className?: string }) {
    return <div className={className}>{children}</div>
}

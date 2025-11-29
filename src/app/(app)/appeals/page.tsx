// This page will be a server component that fetches initial data
// and passes it to a client component to handle interactions.
import { appeals, submissions, users, assignments, classes } from '@/lib/data';
import { AppealsClientPage } from '@/components/appeals/appeals-client-page';

export default async function AppealsPage() {
    // Pass all data to the client, it will filter and handle logic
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

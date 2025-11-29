import { assignments, submissions, users, classes } from '@/lib/data';
import { notFound } from 'next/navigation';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SubmissionSection } from '@/components/assignment/submission-section';

type AssignmentPageProps = {
    params: { classId: string; assignmentId: string; };
};

export default async function AssignmentPage({ params }: AssignmentPageProps) {
    const assignment = assignments.find(a => a.id === params.assignmentId && a.classId === params.classId);

    if (!assignment) {
        notFound();
    }
    
    const classData = classes.find(c => c.id === params.classId);
    const assignmentSubmissions = submissions.filter(s => s.assignmentId === assignment.id);
    const studentUsers = users.filter(u => classData?.studentIds.includes(u.id));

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
                initialSubmissions={assignmentSubmissions}
                students={studentUsers}
            />
        </div>
    )
}

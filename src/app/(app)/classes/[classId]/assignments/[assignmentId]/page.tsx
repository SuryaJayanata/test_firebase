"use client";

import { useAuth } from '@/hooks/use-auth';
import { assignments as allAssignments, submissions as allSubmissions, users as allUsers, classes as allClasses } from '@/lib/data';
import type { Assignment, Submission, Class, User } from '@/lib/types';
import { notFound } from 'next/navigation';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SubmissionSection } from '@/components/assignment/submission-section';
import { Skeleton } from '@/components/ui/skeleton';
import { useState, useEffect } from 'react';

type AssignmentPageProps = {
    params: { classId: string; assignmentId: string; };
};

export default function AssignmentPage({ params }: AssignmentPageProps) {
    const { loading: authLoading } = useAuth();

    const [assignment, setAssignment] = useState<Assignment | undefined>(undefined);
    const [classData, setClassData] = useState<Class | undefined>(undefined);
    const [assignmentSubmissions, setAssignmentSubmissions] = useState<Submission[]>([]);
    const [studentUsers, setStudentUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    useEffect(() => {
        setIsLoading(true);
        const foundAssignment = allAssignments.find(a => a.id === params.assignmentId);
        setAssignment(foundAssignment);

        if (foundAssignment) {
            const foundClass = allClasses.find(c => c.id === foundAssignment.classId);
            setClassData(foundClass);

            const submissions = allSubmissions.filter(s => s.assignmentId === foundAssignment.id);
            setAssignmentSubmissions(submissions);

            if (foundClass) {
                const students = allUsers.filter(u => foundClass.studentIds.includes(u.id));
                setStudentUsers(students);
            }
        }
        setIsLoading(false);
    }, [params.assignmentId, params.classId]);


    if (authLoading || isLoading) {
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

"use client";

import { useAuth } from '@/hooks/use-auth';
import type { Assignment, Submission, Class, User } from '@/lib/types';
import { notFound } from 'next/navigation';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SubmissionSection } from '@/components/assignment/submission-section';
import { Skeleton } from '@/components/ui/skeleton';
import { useState, useEffect, useMemo } from 'react';

type AssignmentPageProps = {
    params: { classId: string; assignmentId: string; };
};

export default function AssignmentPage({ params }: AssignmentPageProps) {
    const { allData, isDataLoading } = useAuth();
    
    const { assignment, classData, assignmentSubmissions, studentUsers } = useMemo(() => {
        const foundAssignment = allData.assignments.find(a => a.id === params.assignmentId);
        if (!foundAssignment) {
            return { assignment: undefined, classData: undefined, assignmentSubmissions: [], studentUsers: [] };
        }

        const foundClass = allData.classes.find(c => c.id === foundAssignment.classId);
        const submissions = allData.submissions.filter(s => s.assignmentId === foundAssignment.id);
        
        let students: User[] = [];
        if (foundClass) {
            students = allData.users.filter(u => foundClass.studentIds.includes(u.id));
        }

        return { assignment: foundAssignment, classData: foundClass, assignmentSubmissions: submissions, studentUsers: students };

    }, [allData, params.assignmentId, params.classId]);


    if (isDataLoading) {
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

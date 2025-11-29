
"use client"

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import type { Assignment, Submission } from "@/lib/types";
import { format } from "date-fns";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, CheckCircle, Clock, Send } from "lucide-react";
import { CreateAssignmentModal } from "./create-assignment-modal";
import { Badge } from "../ui/badge";

type AssignmentSectionProps = {
    classId: string;
    initialAssignments: Assignment[];
    initialSubmissions: Submission[];
}

export function AssignmentSection({ classId, initialAssignments, initialSubmissions }: AssignmentSectionProps) {
    const { user, data, setData } = useAuth();
    const [isCreateModalOpen, setCreateModalOpen] = useState(false);
    
    // We get the data from props, not from the now-removed global context.
    const assignments = initialAssignments;
    const submissions = initialSubmissions;

    const handleAssignmentCreated = (newAssignment: Assignment) => {
        // This should now trigger a re-fetch or be handled by the real-time listener in the parent component.
        // For now, we'll optimistically update the state passed via props, though this is not ideal.
        // A better solution would involve a state management library or lifting state up.
        console.log("New assignment created, parent state should update.", newAssignment);
    };

    if (!user) return null;

    const getSubmissionStatus = (assignmentId: string) => {
        if (user.role === 'Guru') {
             const submissionsForAssignment = submissions.filter(s => s.assignmentId === assignmentId);
             return { status: "Submissions", count: submissionsForAssignment.length, icon: Send };
        }
        
        const submission = submissions.find(s => s.assignmentId === assignmentId && s.studentId === user.id);
        if (submission) {
            return { status: "Submitted", score: submission.grade?.score, icon: CheckCircle };
        }
        return { status: "Pending", icon: Clock };
    }

    return (
        <>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="font-headline">Assignments</CardTitle>
                        <CardDescription>View and manage class assignments.</CardDescription>
                    </div>
                     {user.role === 'Guru' && (
                        <Button onClick={() => setCreateModalOpen(true)}>
                            <PlusCircle className="mr-2 h-4 w-4" /> Create Assignment
                        </Button>
                    )}
                </CardHeader>
                <CardContent>
                    {assignments.length > 0 ? (
                        <div className="space-y-4">
                            {assignments.map(assignment => {
                                const status = getSubmissionStatus(assignment.id);
                                return (
                                <Link href={`/classes/${classId}/assignments/${assignment.id}`} key={assignment.id}>
                                    <div className="flex items-center p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                                        <div className="flex-grow">
                                            <h3 className="font-semibold text-lg">{assignment.title}</h3>
                                            <p className="text-sm text-muted-foreground">Due: {format(new Date(assignment.dueDate), "PPP")}</p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            {user.role === 'Siswa' ? (
                                                <Badge variant={status.status === 'Submitted' ? 'secondary' : 'outline'} className="py-2 px-3">
                                                    <status.icon className="mr-2 h-4 w-4" />
                                                    {status.status}
                                                    {status.score !== undefined && ` - ${status.score}`}
                                                </Badge>
                                            ) : (
                                                 <Badge variant="outline" className="py-2 px-3">
                                                    <status.icon className="mr-2 h-4 w-4" />
                                                    {status.count} {status.status}
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                </Link>
                            )})}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground text-center py-8">No assignments have been created for this class yet.</p>
                    )}
                </CardContent>
            </Card>

            {user.role === 'Guru' && (
                <CreateAssignmentModal
                    isOpen={isCreateModalOpen}
                    setIsOpen={setCreateModalOpen}
                    onAssignmentCreated={handleAssignmentCreated}
                    classId={classId}
                />
            )}
        </>
    )
}

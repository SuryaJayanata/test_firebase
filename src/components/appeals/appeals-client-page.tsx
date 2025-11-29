"use client"

import { useAuth } from '@/hooks/use-auth';
import { useFirebase } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import type { Appeal, Submission, User, Assignment, Class } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';

type AppealsClientPageProps = {
    initialAppeals: Appeal[];
    allSubmissions: Submission[];
    allUsers: User[];
    allAssignments: Assignment[];
    allClasses: Class[];
}

export function AppealsClientPage({
    initialAppeals,
    allSubmissions,
    allUsers,
    allAssignments,
    allClasses,
}: AppealsClientPageProps) {
    const { user } = useAuth();
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const [revisedGrades, setRevisedGrades] = useState<Record<string, number>>({});

    const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase();

    const handleFinalizeGrade = async (appeal: Appeal, submission: Submission, newGrade: number) => {
        if (!firestore) return;
        
        try {
            // This is tricky because we don't have the full path to the documents.
            // This assumes we can find the doc by ID in a collection group, which we can't for updates.
            // For now, we will assume a simplified path. This will likely need fixing.
            
            // This is a placeholder path - in a real app you'd need the full path to the sub-collection.
            const submissionRef = doc(firestore, `submissions/${submission.id}`);
            const appealRef = doc(firestore, `appeals/${appeal.id}`);

            await updateDoc(submissionRef, { "grade.score": newGrade });
            await updateDoc(appealRef, { status: "Reviewed" });
            
            toast({
                title: "Grade Finalized",
                description: `The new grade has been set to ${newGrade}.`
            });
        } catch (e) {
            console.error(e);
            toast({
                variant: 'destructive',
                title: "Error",
                description: "Could not finalize grade. Note: Full path to document is needed for updates."
            });
        }
    };

    const handleRejectAppeal = async (appeal: Appeal) => {
         if (!firestore) return;
        try {
            // Placeholder path
            const appealRef = doc(firestore, `appeals/${appeal.id}`);
            await updateDoc(appealRef, { status: 'Reviewed' });
            toast({
                title: "Appeal Rejected",
                description: "The appeal has been rejected and closed."
            });
        } catch(e) {
             console.error(e);
            toast({
                variant: 'destructive',
                title: "Error",
                description: "Could not reject appeal. Note: Full path to document is needed for updates."
            });
        }
    }

    if (!user) return null;

    // Filter appeals relevant to the Guru
    const guruClasses = allClasses.filter(c => c.guruId === user.id);
    const guruClassIds = guruClasses.map(c => c.id);
    const guruAssignments = allAssignments.filter(a => guruClassIds.includes(a.classId));
    const guruAssignmentIds = guruAssignments.map(a => a.id);
    const guruSubmissions = allSubmissions.filter(s => guruAssignmentIds.includes(s.assignmentId));
    const guruSubmissionIds = guruSubmissions.map(s => s.id);

    const pendingAppeals = initialAppeals.filter(a => a.status === 'Pending' && guruSubmissionIds.includes(a.submissionId));

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-2xl">Grade Appeals</CardTitle>
                <CardDescription>Review and finalize student grade appeals.</CardDescription>
            </CardHeader>
            <CardContent>
                {pendingAppeals.length > 0 ? (
                    <Accordion type="single" collapsible className="w-full">
                        {pendingAppeals.map(appeal => {
                            const submission = allSubmissions.find(s => s.id === appeal.submissionId);
                            if (!submission) return null;
                            const student = allUsers.find(u => u.id === appeal.studentId);
                            const assignment = allAssignments.find(a => a.id === submission.assignmentId);
                            const studentClass = allClasses.find(c => c.id === assignment?.classId);

                            return (
                                <AccordionItem value={appeal.id} key={appeal.id}>
                                    <AccordionTrigger>
                                        <div className='flex items-center gap-4 w-full'>
                                            <Avatar>
                                                <AvatarImage src={student?.avatarUrl} />
                                                <AvatarFallback>{student ? getInitials(student.name) : '?'}</AvatarFallback>
                                            </Avatar>
                                            <div className='flex-grow text-left'>
                                                <p className='font-semibold'>{student?.name}</p>
                                                <p className='text-sm text-muted-foreground'>{assignment?.title} - {studentClass?.name}</p>
                                            </div>
                                            <div className='text-sm text-muted-foreground pr-4'>
                                                {format(new Date(appeal.createdAt), "PP")}
                                            </div>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent className='space-y-6 pt-4'>
                                        <Card className='bg-muted/30'>
                                            <CardHeader>
                                                <CardTitle className='text-base'>Student's Message</CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <p className='italic'>"{appeal.message}"</p>
                                            </CardContent>
                                        </Card>
                                        
                                        <div className='grid md:grid-cols-2 gap-4'>
                                            <Card>
                                                <CardHeader>
                                                    <CardTitle className='text-base'>Original Grade & Reasoning</CardTitle>
                                                </CardHeader>
                                                <CardContent className='space-y-2'>
                                                    <p className='text-3xl font-bold text-center'>{submission.grade?.score}</p>
                                                    <p className='text-sm italic text-muted-foreground'>"{submission.grade?.reasoning}"</p>
                                                </CardContent>
                                            </Card>
                                             <Card>
                                                <CardHeader>
                                                    <CardTitle className='text-base'>Revise Grade</CardTitle>
                                                </CardHeader>
                                                <CardContent className='space-y-4'>
                                                    <div className='space-y-1'>
                                                        <Label htmlFor={`grade-${appeal.id}`}>New Grade</Label>
                                                        <Input id={`grade-${appeal.id}`} type="number" defaultValue={submission.grade?.score} onChange={(e) => setRevisedGrades(prev => ({...prev, [appeal.id]: parseInt(e.target.value)}))} />
                                                    </div>
                                                    <div className='flex justify-end gap-2'>
                                                         <Button variant="outline" onClick={() => handleRejectAppeal(appeal)}>Reject Appeal</Button>
                                                         <Button onClick={() => {
                                                             const newGrade = revisedGrades[appeal.id] ?? submission.grade?.score;
                                                             handleFinalizeGrade(appeal, submission, newGrade as number);
                                                         }}>Finalize Grade</Button>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                            );
                        })}
                    </Accordion>
                ) : (
                    <div className="text-center py-16 border-2 border-dashed rounded-lg">
                        <h3 className="text-xl font-semibold">No Pending Appeals</h3>
                        <p className="text-muted-foreground mt-2">All student appeals have been addressed.</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

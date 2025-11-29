"use client"

import { useAuth } from '@/hooks/use-auth';
import { appeals as all_appeals } from '@/lib/data';
import type { Appeal, Submission, User, Assignment, Class } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect } from 'react';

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
    const { toast } = useToast();
    const [revisedGrades, setRevisedGrades] = useState<Record<string, number>>({});
    const [pendingAppeals, setPendingAppeals] = useState<Appeal[]>([]);
    
    useEffect(() => {
        if (user && user.role === 'Guru') {
             // Filter appeals relevant to the Guru
            const guruClasses = allClasses.filter(c => c.guruId === user.id);
            const guruClassIds = guruClasses.map(c => c.id);
            const guruAssignments = allAssignments.filter(a => guruClassIds.includes(a.classId));
            const guruAssignmentIds = guruAssignments.map(a => a.id);
            const guruSubmissions = allSubmissions.filter(s => guruAssignmentIds.includes(s.assignmentId));
            const guruSubmissionIds = guruSubmissions.map(s => s.id);

            const filteredAppeals = initialAppeals.filter(a => a.status === 'Pending' && guruSubmissionIds.includes(a.submissionId));
            setPendingAppeals(filteredAppeals);
        }
    }, [user, initialAppeals, allClasses, allAssignments, allSubmissions]);


    const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase();

    const handleFinalizeGrade = async (appeal: Appeal, submission: Submission, newGrade: number) => {
        const appealIndex = all_appeals.findIndex(a => a.id === appeal.id);
        if (appealIndex > -1) {
            all_appeals[appealIndex].status = "Reviewed";
        }
        
        const subIndex = allSubmissions.findIndex(s => s.id === submission.id);
        if (subIndex > -1 && allSubmissions[subIndex].grade) {
            (allSubmissions[subIndex].grade as any).score = newGrade;
        }

        setPendingAppeals(prev => prev.filter(a => a.id !== appeal.id));
        
        toast({
            title: "Grade Finalized",
            description: `The new grade has been set to ${newGrade}.`
        });
    };

    const handleRejectAppeal = async (appeal: Appeal) => {
        const appealIndex = all_appeals.findIndex(a => a.id === appeal.id);
        if (appealIndex > -1) {
            all_appeals[appealIndex].status = "Reviewed";
        }
        setPendingAppeals(prev => prev.filter(a => a.id !== appeal.id));
        toast({
            title: "Appeal Rejected",
            description: "The appeal has been rejected and closed."
        });
    }

    if (!user) return null;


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

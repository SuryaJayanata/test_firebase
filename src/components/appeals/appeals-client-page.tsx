"use client"

import { useAuth } from '@/hooks/use-auth';
import type { Appeal, Submission, User, Assignment, Class } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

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
    const { data, setData } = useAuth();
    const { toast } = useToast();
    
    const appeals = data.appeals;
    const submissions = data.submissions;

    const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase();

    const handleFinalizeGrade = (appealId: string, submissionId: string, newGrade: number) => {
        // Update submission grade
        const updatedSubmissions = submissions.map(sub => 
            sub.id === submissionId ? { ...sub, grade: { ...sub.grade!, score: newGrade } } : sub
        );

        // Update appeal status
        const updatedAppeals = appeals.map(app =>
            app.id === appealId ? { ...app, status: 'Reviewed' } : app
        );
        
        setData({ submissions: updatedSubmissions, appeals: updatedAppeals });

        toast({
            title: "Grade Finalized",
            description: `The new grade has been set to ${newGrade}.`
        });
    };

    const handleRejectAppeal = (appealId: string) => {
        const updatedAppeals = appeals.map(app =>
            app.id === appealId ? { ...app, status: 'Reviewed' } : app
        );
        setData({ appeals: updatedAppeals });
         toast({
            title: "Appeal Rejected",
            description: "The appeal has been rejected and closed."
        });
    }

    const pendingAppeals = appeals.filter(a => a.status === 'Pending');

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
                            const submission = submissions.find(s => s.id === appeal.submissionId);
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
                                                        <Input id={`grade-${appeal.id}`} type="number" defaultValue={submission.grade?.score} />
                                                    </div>
                                                    <div className='flex justify-end gap-2'>
                                                         <Button variant="outline" onClick={() => handleRejectAppeal(appeal.id)}>Reject Appeal</Button>
                                                         <Button onClick={() => {
                                                             const input = document.getElementById(`grade-${appeal.id}`) as HTMLInputElement;
                                                             const newGrade = parseInt(input.value);
                                                             handleFinalizeGrade(appeal.id, submission.id, newGrade);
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

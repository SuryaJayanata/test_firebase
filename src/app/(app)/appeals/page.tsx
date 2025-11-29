import { appeals, submissions, users, assignments, classes } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { format } from 'date-fns';

export default function AppealsPage() {
    const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase();

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-2xl">Grade Appeals</CardTitle>
                <CardDescription>Review and finalize student grade appeals.</CardDescription>
            </CardHeader>
            <CardContent>
                {appeals.length > 0 ? (
                    <Accordion type="single" collapsible className="w-full">
                        {appeals.map(appeal => {
                            const submission = submissions.find(s => s.id === appeal.submissionId);
                            if (!submission) return null;
                            const student = users.find(u => u.id === appeal.studentId);
                            const assignment = assignments.find(a => a.id === submission.assignmentId);
                            const studentClass = classes.find(c => c.id === assignment?.classId);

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
                                                         <Button variant="outline">Reject Appeal</Button>
                                                         <Button>Finalize Grade</Button>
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

'use client';
import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import type { Assignment, Submission, User, Appeal } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FileUp, Loader, Wand2, Star, MessageSquareQuote, Download, Check, User as UserIcon, File as FileIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { autoGradeStudentSubmission } from '@/ai/flows/auto-grade-student-submission';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { format } from 'date-fns';
import { AppealGradeModal } from './appeal-grade-modal';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';

type SubmissionSectionProps = {
    assignment: Assignment;
    initialSubmissions: Submission[];
    students: User[];
};

export function SubmissionSection({ assignment, initialSubmissions, students }: SubmissionSectionProps) {
    const { user } = useAuth();
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState<Record<string, boolean>>({});
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isAppealModalOpen, setAppealModalOpen] = useState(false);
    
    // We now fetch appeals directly here
    const appealsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        const submissionIds = initialSubmissions.map(s => s.id);
        if (submissionIds.length === 0) return null;
        return query(collection(firestore, 'appeals'), where('submissionId', 'in', submissionIds));
    }, [firestore, initialSubmissions]);

    const { data: appeals } = useCollection<Appeal>(appealsQuery);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            setSelectedFile(event.target.files[0]);
        }
    };

    const handleFileUpload = async () => {
        if (!selectedFile || !user) return;
        
        setIsLoading(prev => ({ ...prev, upload: true }));

        const reader = new FileReader();
        reader.readAsDataURL(selectedFile);
        reader.onload = () => {
            const newSubmission: Submission = {
                id: `sub-${Date.now()}`,
                assignmentId: assignment.id,
                studentId: user.id,
                submittedAt: new Date().toISOString(),
                pdfDataUri: reader.result as string,
                grade: null,
            };
            
            // This should trigger a write to Firestore.
            // For now, we'll just log it. A proper implementation would call a function
            // that writes to Firestore.
            console.log("Uploading submission (needs Firestore integration):", newSubmission);
            
            setSelectedFile(null);
            setIsLoading(prev => ({ ...prev, upload: false }));
            toast({
                title: 'Submission Successful',
                description: 'Your assignment has been uploaded. This is a temporary state until Firestore write is implemented.',
            });
        };
        reader.onerror = (error) => {
            console.error("File reading error:", error);
            toast({
                variant: 'destructive',
                title: 'Upload Failed',
                description: 'Could not read the selected file.',
            });
            setIsLoading(prev => ({ ...prev, upload: false }));
        }
    };

    const handleGrade = async (submission: Submission) => {
        setIsLoading(prev => ({ ...prev, [submission.id]: true }));
        try {
            const result = await autoGradeStudentSubmission({
                submissionDataUri: submission.pdfDataUri,
                keywords: assignment.keywords,
            });
            
            // This needs to update the document in Firestore.
            console.log("Grading complete (needs Firestore integration):", { submissionId: submission.id, grade: result.grade, reasoning: result.reasoning });

            toast({ title: 'Grading Complete', description: `Score: ${result.grade}` });
        } catch (error) {
            console.error(error);
            toast({ variant: 'destructive', title: 'Grading Failed', description: 'An error occurred during auto-grading.' });
        } finally {
             setIsLoading(prev => ({ ...prev, [submission.id]: false }));
        }
    };

    if (!user) return null;

    if (user.role === 'Siswa') {
        const mySubmission = initialSubmissions.find(s => s.studentId === user.id);
        const hasAppealed = mySubmission && appeals?.some(a => a.submissionId === mySubmission.id);
        
        return (
            <>
                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">My Submission</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {mySubmission ? (
                            <div className="space-y-6">
                                <div className="flex items-center gap-2 text-lg font-semibold text-green-600">
                                    <Check />
                                    <p>Submitted on {format(new Date(mySubmission.submittedAt), "PPP")}</p>
                                </div>
                                {mySubmission.grade ? (
                                    <div className='grid md:grid-cols-2 gap-4'>
                                        <Card className='bg-secondary/30'>
                                            <CardHeader className="items-center text-center">
                                                <Star className="h-8 w-8 text-yellow-500 mb-2"/>
                                                <CardTitle className="font-headline">Your Grade</CardTitle>
                                            </CardHeader>
                                            <CardContent className='text-center'>
                                                <p className='text-7xl font-bold text-primary'>{mySubmission.grade.score}</p>
                                            </CardContent>
                                        </Card>
                                        <Card>
                                            <CardHeader>
                                                <CardTitle className="font-headline flex items-center gap-2"><MessageSquareQuote /> AI Reasoning</CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <p className='text-muted-foreground italic'>"{mySubmission.grade.reasoning}"</p>
                                            </CardContent>
                                        </Card>
                                        <div className="md:col-span-2 flex justify-end">
                                            <Button variant="outline" onClick={() => setAppealModalOpen(true)} disabled={hasAppealed}>
                                                {hasAppealed ? 'Banding Telah Diajukan' : 'Ajukan Banding Nilai'}
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-muted-foreground">Waiting for grading.</p>
                                )}
                            </div>
                        ) : (
                            <div className="space-y-4 max-w-md mx-auto text-center">
                                <p>You have not submitted your work for this assignment yet.</p>
                                <Input id="pdf-upload" type="file" accept=".pdf" className="hidden" onChange={handleFileChange} />
                                <Label htmlFor="pdf-upload" className="w-full">
                                    <div className="w-full flex items-center justify-center gap-2 border-2 border-dashed rounded-lg p-6 cursor-pointer hover:bg-muted/50">
                                        <FileUp className="h-6 w-6 text-muted-foreground" />
                                        <span className="text-muted-foreground">{selectedFile ? selectedFile.name : "Choose a PDF file"}</span>
                                    </div>
                                </Label>
                                {selectedFile && (
                                    <div className="flex flex-col items-center gap-4">
                                        <div className="flex items-center gap-2 p-2 border rounded-md bg-muted/50">
                                            <FileIcon className="h-4 w-4" />
                                            <p className="text-sm font-mono">{selectedFile.name}</p>
                                        </div>
                                        <Button onClick={handleFileUpload} disabled={isLoading['upload']}>
                                            {isLoading['upload'] ? <Loader className="animate-spin" /> : "Submit Assignment"}
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>
                {mySubmission && mySubmission.grade && (
                    <AppealGradeModal
                        isOpen={isAppealModalOpen}
                        setIsOpen={setAppealModalOpen}
                        submission={mySubmission}
                    />
                )}
            </>
        );
    }
    
    // Guru View
    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Student Submissions</CardTitle>
                 <CardDescription>
                    Review student submissions and use AI to assist with grading.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {students.map(student => {
                    const submission = initialSubmissions.find(s => s.studentId === student.id);
                    const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase();

                    return (
                        <Card key={student.id} className="p-4">
                            <div className="flex items-center gap-4">
                                <Avatar className="h-12 w-12">
                                    <AvatarImage src={student.avatarUrl} />
                                    <AvatarFallback>{getInitials(student.name)}</AvatarFallback>
                                </Avatar>
                                <div className="flex-grow">
                                    <p className="font-semibold">{student.name}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {submission ? `Submitted on ${format(new Date(submission.submittedAt), "PPP")}` : 'Not submitted yet'}
                                    </p>
                                </div>
                                {submission && (
                                     <div className="flex items-center gap-2">
                                        <Button variant="outline" size="sm"><Download className="h-4 w-4 mr-2"/>View</Button>
                                        <Button size="sm" onClick={() => handleGrade(submission)} disabled={!!submission.grade || isLoading[submission.id]}>
                                            {isLoading[submission.id] ? <Loader className="animate-spin h-4 w-4" /> : <><Wand2 className="h-4 w-4 mr-2" /> Grade with AI</>}
                                        </Button>
                                     </div>
                                )}
                            </div>
                            {submission?.grade && (
                                <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 border-t pt-4">
                                    <div className="flex flex-col items-center justify-center bg-muted/50 rounded-lg p-4">
                                        <p className="text-sm text-muted-foreground">Grade</p>
                                        <p className="text-4xl font-bold text-primary">{submission.grade.score}</p>
                                    </div>
                                    <div className="md:col-span-2">
                                        <h4 className="font-semibold flex items-center gap-2 mb-2"><MessageSquareQuote className="h-4 w-4" /> AI Reasoning</h4>
                                        <p className="text-sm text-muted-foreground italic">"{submission.grade.reasoning}"</p>
                                    </div>
                                </div>
                            )}
                        </Card>
                    )
                })}
            </CardContent>
        </Card>
    );
}

// Dummy Label component
const Label = (props: React.LabelHTMLAttributes<HTMLLabelElement>) => <label {...props} />;

"use client";

import { useAuth } from '@/hooks/use-auth';
import { classes as allClasses, materials as allMaterials, assignments as allAssignments, submissions as allSubmissions } from '@/lib/data';
import { useState, useEffect } from 'react';

import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MaterialSection } from '@/components/material/material-section';
import { AssignmentSection } from '@/components/assignment/assignment-section';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import type { Class, Material, Assignment, Submission } from '@/lib/types';


type ClassPageProps = {
    params: { classId: string };
};

export default function ClassPage({ params }: ClassPageProps) {
    const { loading: authLoading } = useAuth();
    const [isLoading, setIsLoading] = useState(true);
    
    const [classData, setClassData] = useState<Class | null>(null);
    const [classMaterials, setClassMaterials] = useState<Material[]>([]);
    const [classAssignments, setClassAssignments] = useState<Assignment[]>([]);
    const [classSubmissions, setClassSubmissions] = useState<Submission[]>([]);

    useEffect(() => {
        setIsLoading(true);
        const foundClass = allClasses.find(c => c.id === params.classId);

        if (foundClass) {
            setClassData(foundClass);
            const materials = allMaterials.filter(m => m.classId === foundClass.id);
            setClassMaterials(materials);
            
            const assignments = allAssignments.filter(a => a.classId === foundClass.id);
            setClassAssignments(assignments);

            const assignmentIds = assignments.map(a => a.id);
            const submissions = allSubmissions.filter(s => assignmentIds.includes(s.assignmentId));
            setClassSubmissions(submissions);
        }
        
        setIsLoading(false);
    }, [params.classId]);

    
    if (authLoading || isLoading) {
        return (
            <div className="space-y-6">
                <Card className="overflow-hidden">
                     <Skeleton className="h-48 w-full" />
                     <CardHeader>
                        <Skeleton className="h-8 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-1/2" />
                     </CardHeader>
                </Card>
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-64 w-full" />
            </div>
        )
    }

    if (!classData) {
        notFound();
    }

    return (
        <div className="space-y-6">
            <Card className="overflow-hidden">
                 <div className="relative h-48 w-full bg-muted">
                    <Image src={classData.bannerUrl} alt={classData.name} fill style={{objectFit: 'cover'}} />
                 </div>
                 <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <CardTitle className="font-headline text-3xl">{classData.name}</CardTitle>
                            <CardDescription>{classData.description}</CardDescription>
                        </div>
                        <Badge variant="secondary" className="text-base">Code: {classData.classCode}</Badge>
                    </div>
                 </CardHeader>
            </Card>

            <Tabs defaultValue="materials">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="materials">Materials</TabsTrigger>
                    <TabsTrigger value="assignments">Assignments</TabsTrigger>
                </TabsList>
                <TabsContent value="materials">
                    <MaterialSection initialMaterials={classMaterials} />
                </TabsContent>
                <TabsContent value="assignments">
                    <AssignmentSection 
                        classId={classData.id}
                        initialAssignments={classAssignments} 
                        initialSubmissions={classSubmissions} 
                    />
                </TabsContent>
            </Tabs>
        </div>
    )
}

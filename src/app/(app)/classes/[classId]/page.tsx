"use client";

import { useAuth } from '@/hooks/use-auth';
import { useState, useEffect, useMemo } from 'react';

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
    const { allData, isDataLoading } = useAuth();
    
    const { classData, classMaterials, classAssignments, classSubmissions } = useMemo(() => {
        const foundClass = allData.classes.find(c => c.id === params.classId);
        if (!foundClass) {
            return { classData: null, classMaterials: [], classAssignments: [], classSubmissions: [] };
        }

        const materials = allData.materials.filter(m => m.classId === foundClass.id);
        const assignments = allData.assignments.filter(a => a.classId === foundClass.id);
        const assignmentIds = assignments.map(a => a.id);
        const submissions = allData.submissions.filter(s => assignmentIds.includes(s.assignmentId));

        return { classData: foundClass, classMaterials: materials, classAssignments: assignments, classSubmissions: submissions };
    }, [allData, params.classId]);

    
    if (isDataLoading) {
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

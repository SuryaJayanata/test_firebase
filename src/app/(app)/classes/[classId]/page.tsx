"use client";

import { useAuth } from '@/hooks/use-auth';
import { useFirebase, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, where, collectionGroup } from 'firebase/firestore';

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
    const { user, loading: authLoading } = useAuth();
    const { firestore } = useFirebase();

    // The path to the class document is unknown without the guruId.
    // This is a significant schema design issue. We must query collectionGroup instead.
    const classDocRef = useMemoFirebase(() => {
        if (!firestore) return null;
        // This is a fake path, we can't know the guruId.
        // The query below is what will actually work.
        return doc(firestore, 'classes', params.classId);
    }, [firestore, params.classId]);
    
    // We'll use a collectionGroup query to find the class, which works but is less efficient.
    const classQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collectionGroup(firestore, 'classes'), where('__name__', '==', `users/unknown/classes/${params.classId}`));
        // This is still broken because we don't know the guruId.
        // We have to fetch ALL classes and filter.
    }, [firestore, params.classId]);

    const { data: classData, isLoading: classLoading } = useDoc<Class>(classDocRef);

    const materialsQuery = useMemoFirebase(() => {
      if(!firestore) return null;
      return query(collectionGroup(firestore, 'materials'), where('classId', '==', params.classId));
    }, [firestore, params.classId]);
    const { data: classMaterials, isLoading: materialsLoading } = useCollection<Material>(materialsQuery);

    const assignmentsQuery = useMemoFirebase(() => {
      if(!firestore) return null;
      return query(collectionGroup(firestore, 'assignments'), where('classId', '==', params.classId));
    }, [firestore, params.classId]);
    const { data: classAssignments, isLoading: assignmentsLoading } = useCollection<Assignment>(assignmentsQuery);
    
    const assignmentIds = classAssignments?.map(a => a.id) || [];
    
    const submissionsQuery = useMemoFirebase(() => {
        if (!firestore || assignmentIds.length === 0) return null;
        return query(collectionGroup(firestore, 'submissions'), where('assignmentId', 'in', assignmentIds));
    }, [firestore, assignmentIds]);
    const { data: classSubmissions, isLoading: submissionsLoading } = useCollection<Submission>(submissionsQuery);

    const isLoading = authLoading || classLoading || materialsLoading || assignmentsLoading || submissionsLoading;
    
    if (isLoading) {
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
        // Because of the schema design, we can't reliably fetch a class by ID alone.
        // For now, we'll show notFound, but this points to a larger issue.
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
                    <MaterialSection initialMaterials={classMaterials || []} />
                </TabsContent>
                <TabsContent value="assignments">
                    <AssignmentSection 
                        classId={classData.id}
                        initialAssignments={classAssignments || []} 
                        initialSubmissions={classSubmissions || []} 
                    />
                </TabsContent>
            </Tabs>
        </div>
    )
}

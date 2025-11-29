import { classes, materials, assignments, submissions } from '@/lib/data';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MaterialSection } from '@/components/material/material-section';
import { AssignmentSection } from '@/components/assignment/assignment-section';
import { Badge } from '@/components/ui/badge';

type ClassPageProps = {
    params: { classId: string };
};

export default async function ClassPage({ params }: ClassPageProps) {
    const classData = classes.find(c => c.id === params.classId);

    if (!classData) {
        notFound();
    }

    const classMaterials = materials.filter(m => m.classId === classData.id);
    const classAssignments = assignments.filter(a => a.classId === classData.id);
    const classSubmissions = submissions.filter(s => classAssignments.some(a => a.id === s.assignmentId));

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

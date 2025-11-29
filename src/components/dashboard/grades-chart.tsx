"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import type { Submission, Assignment } from "@/lib/types"
import { useMemo } from "react"
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase"
import { collectionGroup } from "firebase/firestore"

type GradesChartProps = {
    submissions: Submission[];
}

export function GradesChart({ submissions }: GradesChartProps) {
  const { firestore } = useFirebase();

  const assignmentsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collectionGroup(firestore, 'assignments');
  }, [firestore]);

  const { data: assignments, isLoading } = useCollection<Assignment>(assignmentsQuery);

  const chartData = useMemo(() => {
    if (!assignments) return [];
    return submissions
    .filter(s => s.grade)
    .map(s => {
      const assignment = assignments.find(a => a.id === s.assignmentId);
      return {
        assignment: assignment?.title.split(" ")[0] ?? 'Tugas',
        score: s.grade!.score,
      }
    })
  }, [submissions, assignments]);

  if (isLoading || chartData.length === 0) {
    return (
        <Card>
             <CardHeader>
                <CardTitle className="font-headline">Grade History</CardTitle>
                <CardDescription>Your grades on past assignments.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col items-center justify-center h-60">
                    <p className="text-muted-foreground">{isLoading ? 'Loading chart...' : 'No graded assignments yet.'}</p>
                </div>
            </CardContent>
        </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Grade History</CardTitle>
        <CardDescription>Your grades on past assignments.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={{
            score: {
              label: "Score",
              color: "hsl(var(--primary))",
            },
        }} className="min-h-[250px]">
          <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="assignment"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => value.slice(0, 8)}
            />
            <YAxis domain={[0, 100]} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="score" fill="var(--color-score)" radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

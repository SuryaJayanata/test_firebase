"use client"
import { useState } from "react"
import { useAuth } from "@/hooks/use-auth"
import { useFirebase } from "@/firebase"
import { collection } from "firebase/firestore"
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates"
import { summarizeUploadedMaterial } from "@/ai/flows/summarize-uploaded-material"
import type { Material } from "@/lib/types"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Loader, Wand2, FileUp, Download } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

type MaterialSectionProps = {
    initialMaterials: Material[]
}

export function MaterialSection({ initialMaterials }: MaterialSectionProps) {
    const { user } = useAuth()
    const { firestore } = useFirebase();
    const { toast } = useToast()
    const materials = initialMaterials
    const [file, setFile] = useState<File | null>(null)
    const [fileName, setFileName] = useState("")
    const [summary, setSummary] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [editableSummary, setEditableSummary] = useState("")

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0]
        if (selectedFile) {
            setFile(selectedFile)
            setFileName(selectedFile.name)
        }
    }
    
    const handleSummarize = async () => {
        if (!file) {
            toast({ variant: "destructive", title: "No file selected", description: "Please select a PDF file to summarize." })
            return
        }

        setIsLoading(true)
        setSummary("")
        setEditableSummary("")

        try {
            const reader = new FileReader()
            reader.readAsDataURL(file)
            reader.onload = async () => {
                const pdfDataUri = reader.result as string
                const result = await summarizeUploadedMaterial({ pdfDataUri })
                setSummary(result.summary)
                setEditableSummary(result.summary)

                const newMaterial: Omit<Material, 'id'> = {
                    classId: 'temp', // This should be passed as a prop
                    name: fileName,
                    summary: result.summary,
                    pdfUrl: '#', // Placeholder
                };
                addDocumentNonBlocking(collection(firestore, 'materials'), newMaterial);

                toast({ title: "Summarization complete!", description: result.progress })
            }
        } catch (error) {
            console.error(error)
            toast({ variant: "destructive", title: "Summarization failed", description: "An error occurred while summarizing the material." })
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="grid gap-6 lg:grid-cols-5">
            {user?.role === 'Guru' && (
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="font-headline flex items-center gap-2">
                                <Wand2 className="h-5 w-5 text-primary" />
                                AI Material Summarizer
                            </CardTitle>
                            <CardDescription>Upload a PDF to generate a summary.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center gap-2">
                                <Input id="pdf-upload" type="file" accept=".pdf" onChange={handleFileChange} className="hidden" />
                                <Label htmlFor="pdf-upload" className="flex-grow">
                                    <Button variant="outline" asChild className="w-full cursor-pointer">
                                        <div>
                                            <FileUp className="h-4 w-4 mr-2" />
                                            <span>{fileName || "Choose a PDF file"}</span>
                                        </div>
                                    </Button>
                                </Label>
                                <Button onClick={handleSummarize} disabled={isLoading || !file}>
                                    {isLoading ? <Loader className="animate-spin h-4 w-4" /> : "Summarize"}
                                </Button>
                            </div>

                            {(isLoading || summary) && (
                                <div className="space-y-2 pt-4">
                                    <h4 className="font-semibold">Generated Summary</h4>
                                    {isLoading ? (
                                        <div className="space-y-2">
                                            <div className="h-4 w-full bg-muted rounded animate-pulse" />
                                            <div className="h-4 w-full bg-muted rounded animate-pulse" />
                                            <div className="h-4 w-4/5 bg-muted rounded animate-pulse" />
                                        </div>
                                    ) : (
                                        <Textarea
                                            value={editableSummary}
                                            onChange={(e) => setEditableSummary(e.target.value)}
                                            rows={8}
                                            className="bg-secondary/30"
                                        />
                                    )}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            )}
            <div className={user?.role === 'Guru' ? 'lg:col-span-3' : 'lg:col-span-5'}>
                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Class Materials</CardTitle>
                        <CardDescription>Review the materials available for this class.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {materials.length > 0 ? (
                             <Accordion type="single" collapsible className="w-full">
                                {materials.map(material => (
                                    <AccordionItem value={material.id} key={material.id}>
                                        <AccordionTrigger className="font-semibold">{material.name}</AccordionTrigger>
                                        <AccordionContent className="space-y-4">
                                            <p className="text-sm text-muted-foreground">{material.summary}</p>
                                            <Button variant="outline" size="sm">
                                                <Download className="mr-2 h-4 w-4" />
                                                Download PDF
                                            </Button>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        ) : (
                             <p className="text-sm text-muted-foreground text-center py-8">No materials have been added to this class yet.</p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
// Dummy Label component for compilation
const Label = (props: React.LabelHTMLAttributes<HTMLLabelElement>) => <label {...props} />

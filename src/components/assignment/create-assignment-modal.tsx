"use client"
import { useState } from "react"
import { format } from "date-fns"
import type { Assignment } from "@/lib/types"

import { useFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Calendar as CalendarIcon } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { cn } from "@/lib/utils"


type CreateAssignmentModalProps = {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  onAssignmentCreated: (newAssignment: Assignment) => void
  classId: string
}

export function CreateAssignmentModal({ isOpen, setIsOpen, onAssignmentCreated, classId }: CreateAssignmentModalProps) {
  const { firestore } = useFirebase();
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [dueDate, setDueDate] = useState<Date>()
  const [keywords, setKeywords] = useState("")

  const handleSubmit = () => {
    if (!title || !description || !dueDate || !classId) return

    const newAssignment: Omit<Assignment, 'id'> = {
      classId,
      title,
      description,
      dueDate: dueDate.toISOString(),
      keywords: keywords.split(',').map(k => k.trim()).filter(k => k),
    }

    const assignmentsCollectionRef = collection(firestore, 'assignments');
    addDocumentNonBlocking(assignmentsCollectionRef, newAssignment);

    // onAssignmentCreated is now just for local state updates if needed, but not necessary with realtime listeners
    setIsOpen(false)
    setTitle("")
    setDescription("")
    setDueDate(undefined)
    setKeywords("")
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-headline">Create New Assignment</DialogTitle>
          <DialogDescription>
            Fill in the details for the new assignment. Add keywords for AI grading.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="title" className="text-right">Title</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">Description</Label>
            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="due-date" className="text-right">Due Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-[280px] justify-start text-left font-normal col-span-3",
                    !dueDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dueDate ? format(dueDate, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={dueDate}
                  onSelect={setDueDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="keywords" className="text-right">Keywords</Label>
            <Input
              id="keywords"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              className="col-span-3"
              placeholder="e.g., inersia, F=ma, aksi-reaksi"
            />
          </div>
           <p className="text-xs text-muted-foreground col-start-2 col-span-3">Separate keywords with commas for AI auto-grading.</p>
        </div>
        <DialogFooter>
          <Button type="submit" onClick={handleSubmit}>Create Assignment</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

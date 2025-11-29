"use client"
import { useState } from "react"
import type { Appeal, Submission } from "@/lib/types"

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"

type AppealGradeModalProps = {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  submission: Submission
  onAppealSubmitted: (newAppeal: Appeal) => void
}

export function AppealGradeModal({ isOpen, setIsOpen, submission, onAppealSubmitted }: AppealGradeModalProps) {
  const [message, setMessage] = useState("")
  const { toast } = useToast()

  const handleSubmit = () => {
    if (!message || !submission) {
        toast({
            variant: "destructive",
            title: "Pesan diperlukan",
            description: "Silakan tulis alasan banding Anda.",
        })
        return
    }

    const newAppeal: Appeal = {
      id: `appeal-${Date.now()}`,
      submissionId: submission.id,
      studentId: submission.studentId,
      message,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    }

    onAppealSubmitted(newAppeal)
    toast({
        title: "Banding Terkirim",
        description: "Banding Anda telah dikirim untuk ditinjau.",
    })
    setIsOpen(false)
    setMessage("")
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-headline">Ajukan Banding Nilai</DialogTitle>
          <DialogDescription>
            Jelaskan mengapa Anda yakin nilai Anda harus ditinjau kembali. Pesan Anda akan dikirim ke guru Anda.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
            <div className="grid w-full items-center gap-2">
                <Label htmlFor="message">Pesan Anda</Label>
                <Textarea 
                    id="message" 
                    value={message} 
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tulis alasan banding Anda di sini..."
                    rows={6}
                />
            </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>Batal</Button>
          <Button type="submit" onClick={handleSubmit}>Kirim Banding</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

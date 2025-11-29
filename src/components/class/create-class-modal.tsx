"use client";
import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useFirebase } from '@/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

type CreateClassModalProps = {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
};

export function CreateClassModal({ isOpen, setIsOpen }: CreateClassModalProps) {
  const { user } = useAuth();
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name || !description || !user || !firestore) return;

    setIsLoading(true);

    const newClassData = {
      name,
      description,
      guruId: user.id,
      studentIds: [],
      classCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
      bannerUrl: `https://picsum.photos/seed/${name.replace(/\s/g, '')}/800/200`,
    };

    try {
      if (user?.role === 'Guru') {
        // Path: /users/{guruId}/classes/{classId}
        const userClassesCollection = collection(firestore, "users", user.id, "classes");
        await addDoc(userClassesCollection, newClassData);
        
        toast({
          title: "Class Created",
          description: `${name} has been successfully created.`
        })
        setIsOpen(false);
        setName('');
        setDescription('');
      }
    } catch (error) {
      console.error("Error creating class: ", error);
       toast({
        variant: "destructive",
        title: "Error",
        description: "Could not create the class. Please try again."
      })
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline">Create New Class</DialogTitle>
          <DialogDescription>Fill in the details below to create a new class.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Name
            </Label>
            <Input id="name" value={name} onChange={e => setName(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">
              Description
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="col-span-3"
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="submit" onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? "Creating..." : "Create Class"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

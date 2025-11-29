"use client";
import { useAuth } from '@/hooks/use-auth';
import { ClassList } from '@/components/class/class-list';

export default function ClassesPage() {
  const { data } = useAuth();

  return (
    <div className="container mx-auto">
      <ClassList initialClasses={data.classes} allUsers={data.users} />
    </div>
  );
}

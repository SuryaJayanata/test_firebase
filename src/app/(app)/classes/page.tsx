// This page will be a server component that fetches initial data
// and passes it to a client component to handle interactions.
import {
  classes,
  users,
} from '@/lib/data';
import { ClassList } from '@/components/class/class-list';

export default async function ClassesPage() {
  // We pass all data, the client component will filter based on the logged in user
  const all_classes = classes;
  const all_users = users;

  return (
    <div className="container mx-auto">
      <ClassList initialClasses={all_classes} allUsers={all_users} />
    </div>
  );
}

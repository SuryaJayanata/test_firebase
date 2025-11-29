// This page will be a server component that fetches initial data
// and passes it to a client component to handle interactions.
import {
  classes,
  users,
} from '@/lib/data';
import { ClassList } from '@/components/class/class-list';

// This is a mock function to get the current user. 
// In a real app, you'd get this from your auth session.
const getCurrentUser = async () => {
  // We'll simulate a logged-in user. Let's assume it's a Guru for now.
  // The client-side `useAuth` will provide the actual user for interactions.
  // This server-side data fetching is for initial page load.
  return users.find(u => u.id === 'user-2'); // Mock Guru
};

export default async function ClassesPage() {
  // For this example, we'll just pass all classes.
  // In a real app, you would fetch only the relevant classes for the user.
  const all_classes = classes;
  const all_users = users;

  return (
    <div className="container mx-auto">
      <ClassList initialClasses={all_classes} allUsers={all_users} />
    </div>
  );
}

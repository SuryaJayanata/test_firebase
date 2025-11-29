import type { User, Class, Assignment, Submission, Appeal, Material } from './types';

// Data is now managed by the user's actions in the app.
// These are initialized as empty arrays.

export let users: User[] = [];

export let classes: Class[] = [];

export let materials: Material[] = [];

export let assignments: Assignment[] = [];

export let submissions: Submission[] = [];

export let appeals: Appeal[] = [];

import type { User, Class, Assignment, Submission, Appeal, Material } from './types';

// This file now provides the initial structure for the in-memory data store.
// The actual data will be managed by the AuthProvider and stored in localStorage.
// You can seed initial data within the AuthProvider if needed.

export let users: User[] = [];

export let classes: Class[] = [];

export let materials: Material[] = [];

export let assignments: Assignment[] = [];

export let submissions: Submission[] = [];

export let appeals: Appeal[] = [];

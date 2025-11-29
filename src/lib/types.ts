export type Role = "Admin" | "Guru" | "Siswa";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl: string;
};

export type Class = {
  id: string;
  name: string;
  description: string;
  guruId: string;
  studentIds: string[];
  classCode: string;
  bannerUrl: string;
};

export type Material = {
  id: string;
  classId: string;
  name: string;
  summary: string;
  pdfUrl?: string; // Original PDF URL
};

export type Assignment = {
  id: string;
  classId: string;
  title: string;
  description: string;
  dueDate: string;
  keywords: string[];
};

export type Submission = {
  id: string;
  assignmentId: string;
  studentId: string;
  submittedAt: string;
  pdfDataUri: string;
  grade: Grade | null;
};

export type Grade = {
  score: number;
  reasoning: string;
  gradedAt: string;
};

export type Appeal = {
  id: string;
  submissionId: string;
  studentId: string;
  message: string;
  status: 'Pending' | 'Reviewed';
  createdAt: string;
};

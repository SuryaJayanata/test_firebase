import type { User, Class, Assignment, Submission, Appeal, Material } from './types';

export const users: User[] = [
  { id: 'user-1', name: 'Admin', email: 'admin@example.com', role: 'Admin', avatarUrl: 'https://picsum.photos/seed/admin/100/100' },
  { id: 'user-2', name: 'Pak Budi', email: 'budi.guru@example.com', role: 'Guru', avatarUrl: 'https://picsum.photos/seed/guru/100/100' },
  { id: 'user-3', name: 'Ani', email: 'ani.siswa@example.com', role: 'Siswa', avatarUrl: 'https://picsum.photos/seed/siswa/100/100' },
  { id: 'user-4', name: 'Cahyo', email: 'cahyo.siswa@example.com', role: 'Siswa', avatarUrl: 'https://picsum.photos/seed/siswa2/100/100' },
];

export const classes: Class[] = [
  {
    id: 'class-1',
    name: 'Fisika Kelas 10',
    description: 'Mempelajari dasar-dasar fisika mekanik dan gelombang.',
    guruId: 'user-2',
    studentIds: ['user-3', 'user-4'],
    classCode: 'PHYX10',
    bannerUrl: 'https://picsum.photos/seed/physics/800/200'
  },
  {
    id: 'class-2',
    name: 'Matematika Lanjut',
    description: 'Kalkulus, aljabar linear, dan persamaan diferensial.',
    guruId: 'user-2',
    studentIds: ['user-3'],
    classCode: 'MATHADV',
    bannerUrl: 'https://picsum.photos/seed/math/800/200'
  },
];

export const materials: Material[] = [
    { id: 'mat-1', classId: 'class-1', name: 'Bab 1: Gerak Lurus', summary: 'Ini adalah ringkasan singkat tentang gerak lurus beraturan dan berubah beraturan.' },
    { id: 'mat-2', classId: 'class-1', name: 'Bab 2: Hukum Newton', summary: 'Ringkasan mengenai 3 Hukum Newton tentang gerak.' },
];

export const assignments: Assignment[] = [
  {
    id: 'assign-1',
    classId: 'class-1',
    title: 'Tugas Hukum Newton',
    description: 'Jelaskan dan berikan contoh untuk ketiga Hukum Newton.',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    keywords: ['inersia', 'F=ma', 'aksi-reaksi'],
  },
  {
    id: 'assign-2',
    classId: 'class-1',
    title: 'Laporan Praktikum Gerak Parabola',
    description: 'Upload laporan praktikum Anda dalam format PDF.',
    dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    keywords: ['gravitasi', 'sudut elevasi', 'jarak maksimum'],
  },
  {
    id: 'assign-3',
    classId: 'class-2',
    title: 'Tugas Integral',
    description: 'Selesaikan soal-soal integral berikut.',
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    keywords: ['integral tak tentu', 'integral tentu', 'luas di bawah kurva'],
  },
];

export const submissions: Submission[] = [
    {
        id: 'sub-1',
        assignmentId: 'assign-2',
        studentId: 'user-3',
        submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        pdfDataUri: '', // empty for mock
        grade: {
            score: 85,
            reasoning: 'Penjelasan cukup baik dan mencakup semua kata kunci yang dibutuhkan. Beberapa detail bisa lebih diperdalam.',
            gradedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        },
    },
     {
        id: 'sub-2',
        assignmentId: 'assign-2',
        studentId: 'user-4',
        submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        pdfDataUri: '', // empty for mock
        grade: {
            score: 70,
            reasoning: 'Penjelasan kurang lengkap. Hanya 2 dari 3 kata kunci ditemukan dalam jawaban. Contoh yang diberikan kurang relevan.',
            gradedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        },
    }
];

export const appeals: Appeal[] = [
    {
        id: 'appeal-1',
        submissionId: 'sub-2',
        studentId: 'user-4',
        message: 'Menurut saya, jawaban saya sudah mencakup semua aspek yang diminta. Mohon ditinjau kembali, terutama pada bagian contoh penerapan gravitasi.',
        status: 'Pending',
        createdAt: new Date().toISOString(),
    }
];

import type { User, Class, Assignment, Submission, Appeal, Material } from './types';
import { PlaceHolderImages } from './placeholder-images';

// This file now provides the initial structure for the in-memory data store.
// The actual data will be managed by the AuthProvider and stored in localStorage.
// You can seed initial data within the AuthProvider if needed.

export let users: User[] = [
    { id: 'admin-1', name: 'Admin Utama', email: 'admin@example.com', role: 'Admin', avatarUrl: PlaceHolderImages.find(p => p.id === 'admin-avatar')?.imageUrl || '' },
    { id: 'guru-1', name: 'Budi Guru', email: 'guru@example.com', role: 'Guru', avatarUrl: PlaceHolderImages.find(p => p.id === 'guru-avatar')?.imageUrl || '' },
    { id: 'siswa-1', name: 'Ani Siswa', email: 'siswa@example.com', role: 'Siswa', avatarUrl: PlaceHolderImages.find(p => p.id === 'siswa-avatar')?.imageUrl || '' },
    { id: 'siswa-2', name: 'Charlie Siswa', email: 'charlie@example.com', role: 'Siswa', avatarUrl: `https://picsum.photos/seed/charlie/100/100` },
];

export let classes: Class[] = [
    { 
        id: 'kelas-1', name: 'Fisika XII', description: 'Mempelajari fisika tingkat lanjut untuk kelas 12.', guruId: 'guru-1', 
        studentIds: ['siswa-1', 'siswa-2'], classCode: 'FIS123', bannerUrl: PlaceHolderImages.find(p => p.id === 'class-banner-1')?.imageUrl || ''
    },
    { 
        id: 'kelas-2', name: 'Matematika XII', description: 'Mempelajari matematika tingkat lanjut untuk kelas 12.', guruId: 'guru-1', 
        studentIds: ['siswa-1'], classCode: 'MAT456', bannerUrl: PlaceHolderImages.find(p => p.id === 'class-banner-2')?.imageUrl || ''
    },
];

export let materials: Material[] = [
    { id: 'mat-1', classId: 'kelas-1', name: 'Hukum Newton', summary: 'Ringkasan tentang 3 Hukum Newton dan penerapannya dalam kehidupan sehari-hari.', pdfUrl: '#' },
    { id: 'mat-2', classId: 'kelas-1', name: 'Termodinamika', summary: 'Pengantar konsep dasar termodinamika, termasuk hukum-hukumnya.', pdfUrl: '#' },
    { id: 'mat-3', classId: 'kelas-2', name: 'Integral', summary: 'Dasar-dasar kalkulus integral dan contoh soal.', pdfUrl: '#' },
];

export let assignments: Assignment[] = [
    { id: 'assign-1', classId: 'kelas-1', title: 'Latihan Hukum Newton', description: 'Kerjakan soal-soal mengenai Hukum Newton 1, 2, dan 3.', dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), keywords: ['inersia', 'F=ma', 'aksi-reaksi'] },
    { id: 'assign-2', classId: 'kelas-2', title: 'Latihan Integral', description: 'Selesaikan soal-soal integral tak tentu.', dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), keywords: ['integral', 'turunan', 'kalkulus'] },
     { id: 'assign-3', classId: 'kelas-1', title: 'Laporan Praktikum Termodinamika', description: 'Buat laporan dari praktikum yang telah dilakukan.', dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), keywords: ['panas', 'kalor', 'sistem'] },
];

export let submissions: Submission[] = [
    { id: 'sub-1', assignmentId: 'assign-3', studentId: 'siswa-1', submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), pdfDataUri: '', grade: { score: 85, reasoning: 'Jawaban cukup lengkap dan sesuai dengan kata kunci.', gradedAt: new Date().toISOString() } },
];

export let appeals: Appeal[] = [
    { id: 'appeal-1', submissionId: 'sub-1', studentId: 'siswa-1', message: 'Saya merasa jawaban saya pantas mendapatkan nilai lebih tinggi.', status: 'Pending', createdAt: new Date().toISOString() }
];

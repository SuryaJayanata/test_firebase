import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-uploaded-material.ts';
import '@/ai/flows/auto-grade-student-submission.ts';
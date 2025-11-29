'use server';

/**
 * @fileOverview An AI agent that automatically grades student submissions based on keyword matching and AI reasoning.
 *
 * - autoGradeStudentSubmission - A function that handles the auto-grading process.
 * - AutoGradeStudentSubmissionInput - The input type for the autoGradeStudentSubmission function.
 * - AutoGradeStudentSubmissionOutput - The return type for the autoGradeStudentSubmission function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AutoGradeStudentSubmissionInputSchema = z.object({
  submissionDataUri: z
    .string()
    .describe(
      "The student's submission as a PDF data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  keywords: z.array(z.string()).describe('Keywords to look for in the answer.'),
});
export type AutoGradeStudentSubmissionInput = z.infer<
  typeof AutoGradeStudentSubmissionInputSchema
>;

const AutoGradeStudentSubmissionOutputSchema = z.object({
  grade: z.number().describe('The grade for the submission (0-100).'),
  reasoning: z.string().describe('The reasoning behind the grade.'),
});
export type AutoGradeStudentSubmissionOutput = z.infer<
  typeof AutoGradeStudentSubmissionOutputSchema
>;

export async function autoGradeStudentSubmission(
  input: AutoGradeStudentSubmissionInput
): Promise<AutoGradeStudentSubmissionOutput> {
  return autoGradeStudentSubmissionFlow(input);
}

const autoGradeStudentSubmissionPrompt = ai.definePrompt({
  name: 'autoGradeStudentSubmissionPrompt',
  input: {schema: AutoGradeStudentSubmissionInputSchema},
  output: {schema: AutoGradeStudentSubmissionOutputSchema},
  prompt: `You are an AI grading assistant.  A student has submitted a PDF document as a data URI, and you are to grade it based on keyword matching and AI reasoning.

The keywords to look for in the PDF are: {{keywords}}.

Grade the submission based on the presence and correct usage of these keywords. Provide a grade between 0 and 100.  Also include a detailed explanation of the reasoning behind the grade.

Submission: {{media url=submissionDataUri}}`,
});

const autoGradeStudentSubmissionFlow = ai.defineFlow(
  {
    name: 'autoGradeStudentSubmissionFlow',
    inputSchema: AutoGradeStudentSubmissionInputSchema,
    outputSchema: AutoGradeStudentSubmissionOutputSchema,
  },
  async input => {
    const {output} = await autoGradeStudentSubmissionPrompt(input);
    return output!;
  }
);

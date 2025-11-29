'use server';

/**
 * @fileOverview Summarizes uploaded PDF materials using AI.
 *
 * - summarizeUploadedMaterial - A function that handles the summarization process.
 * - SummarizeUploadedMaterialInput - The input type for the summarizeUploadedMaterial function.
 * - SummarizeUploadedMaterialOutput - The return type for the summarizeUploadedMaterial function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeUploadedMaterialInputSchema = z.object({
  pdfDataUri: z
    .string()
    .describe(
      'A PDF document as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'  
    ),
});
export type SummarizeUploadedMaterialInput = z.infer<typeof SummarizeUploadedMaterialInputSchema>;

const SummarizeUploadedMaterialOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the PDF material, formatted with bullet points.'),
  progress: z.string().describe('Progress of the summarization. This field is manually set.'),
});
export type SummarizeUploadedMaterialOutput = z.infer<typeof SummarizeUploadedMaterialOutputSchema>;

export async function summarizeUploadedMaterial(
  input: SummarizeUploadedMaterialInput
): Promise<SummarizeUploadedMaterialOutput> {
  return summarizeUploadedMaterialFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeUploadedMaterialPrompt',
  input: {schema: SummarizeUploadedMaterialInputSchema},
  output: {schema: SummarizeUploadedMaterialOutputSchema},
  prompt: `You are an expert summarizer of PDF documents. First, identify the primary language of the document. Then, create a concise and informative summary of the document in that same language. Please format the summary using bullet points to make it easier to read and understand.\n\nDocument: {{media url=pdfDataUri}}`,
});

const summarizeUploadedMaterialFlow = ai.defineFlow(
  {
    name: 'summarizeUploadedMaterialFlow',
    inputSchema: SummarizeUploadedMaterialInputSchema,
    outputSchema: SummarizeUploadedMaterialOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    // add one sentence progress indicator in output
    return {
      ...output!,
      progress: 'Generated concise summary of the uploaded PDF material.',
    };
  }
);

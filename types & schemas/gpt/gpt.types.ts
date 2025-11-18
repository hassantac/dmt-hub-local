import { z } from 'zod';
import {
  gptImproveWritingSchema,
  gptTranslateSchema,
  gptWriteWithMeSchema,
} from './gpt.schemas';

export type IGptWithWithMeFormType = z.infer<typeof gptWriteWithMeSchema>;
export type IGptImproveWritingFormType = z.infer<
  typeof gptImproveWritingSchema
>;
export type IGptTranslateFormType = z.infer<typeof gptTranslateSchema>;

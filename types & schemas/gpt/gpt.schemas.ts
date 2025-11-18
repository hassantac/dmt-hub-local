import { z } from 'zod';

export const gptImproveWritingSchema = z.object({
  improve_type: z.string().min(1, { message: 'message.thisFieldIsMandatory' }),
  message: z.string().min(1, { message: 'message.thisFieldIsMandatory' }),
  tone: z.string().min(1, { message: 'message.thisFieldIsMandatory' }),
});

export const gptWriteWithMeSchema = z.object({
  title: z.string().min(1, { message: 'message.thisFieldIsMandatory' }),
  message: z.string().min(1, { message: 'message.thisFieldIsMandatory' }),
  tone: z.string().min(1, { message: 'message.thisFieldIsMandatory' }),
});

export const gptTranslateSchema = z.object({
  language: z.string().min(1, { message: 'message.thisFieldIsMandatory' }),
  message: z.string().min(1, { message: 'message.thisFieldIsMandatory' }),
});

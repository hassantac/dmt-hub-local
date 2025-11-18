import { z } from 'zod';

export const todoFormSchema = z.object({
  description: z
    .string()
    .min(1, { message: 'message.pleaseAddTodo' })
    .default(''),
});

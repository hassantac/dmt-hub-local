import { z } from 'zod';

export const assignSchema = z.object({
  userName: z
    .array(
      z.object({
        label: z.string().min(1, 'label is required'),
        value: z.string().min(1, 'value is required'),
      })
    )
    .min(1, 'At least one user is required'),
  comments: z.string().min(1, 'Comments are required'),
});

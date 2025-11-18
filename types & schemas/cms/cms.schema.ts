import { z } from 'zod';

export const ComposeMessageSchema = z.object({
  dueDate: z.string().min(1, { message: 'message.pleaseSelectDate' }),
  to: z
    .array(z.object({ value: z.string(), label: z.string() }))
    .min(1, { message: 'message.selectRecipient' }),
  cc: z.array(z.object({ value: z.string(), label: z.string() })),
  purposeCode: z.string().min(1, { message: 'message.selectPurpose' }),
  comments: z.string().optional(),
});

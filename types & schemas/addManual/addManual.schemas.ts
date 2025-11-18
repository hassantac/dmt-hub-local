import { z } from 'zod';

export const addManualSchema = z.object({
  reasonId: z.string().min(1, { message: 'message.pleaseSelectReason' }),
  entryDate: z.string().min(1, { message: 'message.pleaseSelectDate' }),
  entryTime: z.string().min(1, { message: 'message.pleaseSelectTime' }),
  remarks: z.string().optional(),
});

import { z } from 'zod';

export const createRasedSchema = z.object({
  entityId: z.string().min(1, { message: 'message.selectEntity' }),
  typeId: z.string().min(1, { message: 'message.selectType' }),
  remarks: z.string().optional(),
});

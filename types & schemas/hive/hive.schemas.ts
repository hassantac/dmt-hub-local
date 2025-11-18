import { z } from 'zod';

export const createHiveFormSchema = z.object({
  titleEn: z.string().min(1, { message: 'message.addTitle' }),
  titleAr: z.string().min(1, { message: 'message.addTitle' }),
  detailEn: z.string().min(1, { message: 'message.addDescription' }),
  detailAr: z.string().min(1, { message: 'message.addDescription' }),
  expiryTime: z
    .number({ coerce: true })
    .positive({ message: 'message.addExpiryTime' }),
});

import { z } from 'zod';

export const askItFormSchema = z.object({
  categoryId: z
    .string()
    .min(1, { message: 'message.pleaseSelectCategory' })
    .default(''),
  subCategoryId: z
    .string()
    .min(1, { message: 'message.pleaseSelectSubCategory' })
    .default(''),
  itemId: z.string().default(''),
  description: z.string().min(1, { message: 'message.thisFieldIsMandatory' }),
});

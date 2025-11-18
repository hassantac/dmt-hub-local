import { z } from 'zod';
import { askItFormSchema } from './askIt.schemas';

export type IAskItFormType = z.infer<typeof askItFormSchema>;

export interface IAskCategoryType {
  id: string | number;
  name: string;
  description: string;
}

import { z } from 'zod';
import { createRasedSchema } from './rased.schemas';

export type IRasedFormType = z.infer<typeof createRasedSchema>;

export interface IRasedFetchDistortionResponse {
  entityId: number;
  entityEn: string;
  entityAr: string;
  distortionTypeId: number;
  distortionTypeEn: string;
  distortionTypeAr: string;
}

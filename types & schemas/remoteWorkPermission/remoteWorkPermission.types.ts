import { z } from 'zod';
import { remoteWorkPermissionSchema } from './remoteWorkPermission.schemas';

export type IRemoteWorkPermissionFormType = z.infer<
  typeof remoteWorkPermissionSchema
>;


export interface ISectorsType {
  sectorId: number;
  sectorNameEn: string;
  sectorNameAr: string;
}

export interface IDivisionType {
  divisionId: number;
  divisionNameEn: string;
  divisionNameAr: string;
}

export interface ICenterType {
  id: number;
  valueEn: string;
  valueAr: string;
}
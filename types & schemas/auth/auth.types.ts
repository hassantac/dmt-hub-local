import { z } from 'zod';
import { loginFormSchema } from './auth.schemas';

export type ILoginFormType = z.infer<typeof loginFormSchema>;

export type ILoginResponseType = {
  accessToken: string;
  refreshToken: string;
};

export type IOrgType = {
  orgId: number;
  orgCode: string | null;
  orgNameEn: string;
  orgNameAr: string;
};

type ISectorType = {
  sectorId: number;
  sectorNameEn: string;
  sectorNameAr: string;
};

type IDivisionType = {
  divisionId: number;
  divisionNameEn: string;
  divisionNameAr: string;
};

type ISectionType = {
  sectionId: number;
  sectionNameEn: string;
  sectionNameAr: string;
};

type IProfileImageType = {
  docId: number;
  docName: string;
  externalDocumentId: string;
};

export type IUserType = {
  id: number;
  organization: IOrgType;
  employeeId: number;
  empHrmsId: number;
  name: string;
  role: string | null;
  email: string;
  mobile: string;
  title: string;
  extension: string;
  nameEn: string;
  nameAr: string;
  genderEn: string;
  genderAr: string;
  gradeAr: string;
  nationalityAr?: string | null;
  nationalityEn?: string | null;
  gradeEn: string | null;
  sector: ISectorType;
  division: IDivisionType;
  section: ISectionType;
  profileImage: IProfileImageType;
  qrCode: string;
  vcard: string;
  contractTypeAr?: string | null;
  contractTypeEn?: string | null;
  dob?: string;
  emiratesId?: string;
  hireDate?: string | null;
  maritalStatusAr?: string | null;
  maritalStatusEn?: string | null;
  manager?: {
    userId: number;
    userNameEn: string;
    userNameAr: string;
    email: string;
    mobile: string;
    profileImage: IProfileImageType;
    required: boolean;
  };
};

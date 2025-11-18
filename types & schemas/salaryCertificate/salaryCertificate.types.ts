import { z } from 'zod';
import { SalaryCertificateSchema } from './salaryCertificate.schemas';

export type ISalaryCertificateFormType = z.infer<
  typeof SalaryCertificateSchema
>;

export interface ILetterSubmitToType {
  code: string;
  tilte: string;
}

export interface ISalaryLetterType {
  typeId: number;
  type: string;
  categoryCode: string;
  category: string;
}

export interface IFusionEmployeeType {
  assignmentId: number;
  personId: number;
  contractId: number;
  personNumber: number;
  locationName: string;
  userStatus: string;
  legalEmployerName: string;
  legalEntityId: number;
  businessUnitName: string;
  departmentName: string;
  country: string;
  displayName: string;
}

export interface IFusionSelfDetailType {
  personNumber: number;
  userName: string;
  displayName: string;
  firstName: string;
  lastName: string;
  emailAddress: string;
  initials: string;
  accountType: string;
}

export interface ISalaryLetterAttachmentType {
  attachmentId: number;
  name: string;
  title: string;
  contentType: string;
}

export interface ISalaryCertificateItemType {
  documentsOfRecordId: string;
  documentTypeId: string;
  documentType: string;
  lastUpdateDate: string;
  category: string;
  documentCode: string;
  attachmentsCount: number;
  country: string;
  submittalToDisplayValue: string;
}

export interface ISalaryCertificateResultType {
  count: number;
  hasMore: boolean;
  limit: number;
  salaryletters: ISalaryCertificateItemType[];
}
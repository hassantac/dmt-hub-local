import { z } from 'zod';
import { assignSchema } from './aderp.schemas';

export type IAssignSchemaFormType = z.infer<typeof assignSchema>;

export interface IAderpProfileType {
  businessGroupId: string;
  personId: string;
  employeeNumber: string;
  fullNameEn: string;
  fullNameAr: string;
  gender: string;
  title: string;
  emiratesId: string;
  dateOfBirth: string;
  nationality: string;
  emailAddress: string;
  organization: string;
  job: string;
  position: string;
  location: string;
  grade: string;
  payroll: string;
  supEmployeeNumber: string;
  supFullNameEn: string;
  supFullNameAr: string;
  image: string;
  mobileNumber: string;
  userId: string;
  userName: string;
}

export interface IADERPDetails {
  attachmentsCount: string;
  displayName: string;
  endDate: string | null;
  fromRole: string;
  fromUser: string;
  isFyi: string;
  itemKey: string;
  language: string | null;
  mailStatus: string;
  messageName: string;
  messageType: string;
  notificationId: string;
  originalRecipient: string;
  otpFlag: string;
  priority: string;
  recipientRole: string;
  requestDate: string;
  status: string;
  subject: string;
  toUser: string;
  url1: string;
  url2: string;
  wfColor: string;
  empHrmsId: string;
  orgId: string;
}

export interface IADERPActions {
  lookupCode: string;
  meaning: string;
  otpFlag: string;
}

export interface IAttachmentType {
  attachedDocumentId: string;
  attachmentEntity: string;
  attachmentPk: string;
  categoryCode: string;
  categoryName: string;
  datatypeId: string;
  datatypeName: string;
  documentId: string;
  fileContentType: string;
  fileData: string;
  fileId: string;
  fileName: string;
  fileUrl: string;
  lobFormat: string;
  mediaId: string;
  mimeType: string;
  sequenceNumber: string;
}

export interface IUserNameType {
  fullName: string;
  userName: string;
}

export interface IAderpFilterType {
  countNtfcs: string;
  displayName: string;
  isFyi: string;
  messageType: string;
  status: string;
  wfColor: string;
}
import { z } from 'zod';
import { ComposeMessageSchema } from './cms.schema';

export const FOR_SIGNATURE_CONST = 'For Signature';
export const INBOX_CONST = 'Inbox';
export const SIGN_CONST = 'Sign';
export const SEND_CONST = 'Send';
export const FORWARD_CONST = 'Forward';
export const RETURN_CONST = 'Return';

export type IComposeMessageFormType = z.infer<typeof ComposeMessageSchema>;

export type IInboxType = {
  code: number;
  valueEn: string;
  valueAr: string;
};

export type ICmsInboxType = {
  id: number;
  createdDate: string;
  modifiedDate: string;
  referenceNumber: string;
  subject: string;
  body: string | null;
  dueDate: string;
  attachmentId: number;
  isSigned: boolean;
  documentId: number;
  transferId: number;
  overdue?: string;
  overdueDays?: number;
  recipient: string;
  sender: string;
  purpose: string;
  recievedDate?: string;
  transferInstruction?: string;
  transferCreatedByUserId?: number;
  purposeId: number;
  openedDate: string;
  hasAttachment: number;
  canSign: number;
  ownerUserId: number;
  senderUser: string;
  ownerUser: string;
  receivedDate?: string;
  documentCreatedDate: string;
  documentDate: string;
  totalCount: number;
  status: string;
  privacy: string;
  priority: string;
  fromUser: string;
  sentTo: string;
  fromStructureId: number;
  transferFromUserId: number;
};

export type ICmsAttachmentType = {
  id: number;
  name: string;
  extension: string;
  fileSize: number;
  createdBy: string;
  createdDate: string;
  isEditable: boolean;
};

export type ICmsAttachmentDownloadType = {
  attachmentId: number;
  extension: string;
  originalFileExtension: string;
  fileContent: string;
  canShowAttachment: boolean;
  isProtected: boolean;
};

export type CmsSignLetterType = {
  cmsToken: string;
  language: string;
  documentId: number;
  transferId: number;
};

export type ICmsPurposeType = {
  id: number;
  name: string;
  nameFr: string;
  nameAr: string;
};

export type ICmsContactsType = {
  userId: string;
  userName: string;
  email: string;
  structureId: string;
  structureName: string;
};

export type ICmsTransferLetterBodyType = {
  cmsToken: string;
  language: string;
  structureId: number;
  transferId: number;
  purposeCode: number;
  to: string[];
  cc: string[];
} & Omit<IComposeMessageFormType, 'purposeCode' | 'to' | 'cc'>;

export interface ICmsTrackingType {
  id: number;
  fromStructureId: number;
  fromStructureName: string;
  toStructureId: number;
  toStructureName: string;
  fromUserId: number;
  fromUserFullName: string;
  fromUserFullNameAr: string;
  toUserId: number;
  toUserFullName: string;
  toUserFullNameAr: string;
  purpose: string;
  purposeAr?: string;
  dueDate?: string;
  createdDate?: string;
  fromCompanyName?: string;
  fromCompanyNameAr?: string;
  toCompanyName?: string;
  toCompanyNameAr?: string;
}

export interface IStructureType {
  id: number;
  structureId: number;
  structureName: string;
  profession: string;
  professionAr: string;
  privacyLevel: number;
  active: boolean;
  defaultStructure: boolean;
}

export interface ISwitchStructureBodyType {
  cmsToken: string;
  language: string;
  structureId: number;
}

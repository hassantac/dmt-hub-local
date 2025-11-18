import { z } from 'zod';
import { addManualSchema } from './addManual.schemas';

export type IAddManualFormType = z.infer<typeof addManualSchema>;

export type ISubmitManualRequestType = {
  attachmentInfo: {
    attachmentContent: string;
    attachmentExt: string;
  } | null;
  entryDate: string;
  entryTime: string;
  entryType: string;
  reasonId: number;
  remarks?: string;
  taEmployeeId: number;
  taUserId: number;
};

export type ITAReasonType = {
  reasonCode: number;
  reasonName: string;
  reasonArabicName: string;
  entryType: string;
};

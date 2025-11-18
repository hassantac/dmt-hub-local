import { z } from 'zod';
import { requestPermissionFormSchema } from './requestPermission.schemas';

export type IRequestPermissionFormType = z.infer<
  typeof requestPermissionFormSchema
>;

export type SubmitRequestType = {
  attachmentInfo: {
    attachmentContent: string;
    attachmentExt: string;
  } | null;
  endDate?: string;
  flexibilePermissionDuration: number;
  fromTime?: string;
  isFlexible: boolean;
  isForPeriod: boolean;
  isFullDay: boolean;
  permDate: string;
  permId: number;
  remarks?: string;
  taEmployeeId: number;
  taUserId: number;
  toTime?: string;
};

export type IPermissionTypeType = {
  attachmentIsMandatory: boolean;
  generalGuide: string;
  generalGuideAr: string;
  hasFlexiblePermission: boolean;
  hasFullDayPermission: boolean;
  hasPermissionForPeriod: boolean;
  maxDuration: number;
  minDuration: number;
  permArabicName: string;
  permId: number;
  permName: string;
  remarksIsMandatory: boolean;
  showRemainingBalance: string;
  allowedAfterDays?: string;
  allowedBeforeDays?: string;
};
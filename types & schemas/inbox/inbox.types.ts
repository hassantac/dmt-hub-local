import { IGeneralDocType } from 'types & schemas/common.types';

type IRequestInfoType = {
  requestId: number;
  statusName: string;
  statusNameArabic: string;
  createdDate: string;
  serviceType: string;
};

type IRequestorInfoType = {
  employeeNo: string;
  employeeArabicName: string;
  employeeName: string;
};

type IManualEntryAttributeType = {
  entryType: string;
  reasonName: string;
  reasonArabicName: string;
  rejectionReason: string | null;
};

type IPermissionReqAttributesType = {
  permName: string;
  permArabicName: string;
  totalTime: string;
  flexibilePermissionDuration: number;
  forPeriod: boolean;
  fullDay: boolean;
  flexible: boolean;
};

export interface ITAFilterType {
  labelEn: string;
  labelAr: string;
  value: string | null;
}

export interface ITAInboxResponseType {
  inboxList: ITAInboxType[];
  filters: ITAFilterType[];
}

export interface ITAInboxType {
  requestId: number;
  statusNameEnglish: string;
  statusNameArabic: string;
  employeeEnglishName: string;
  employeeArabicName: string;
  date: string;
  serviceType: string;
  systemType: string;
}

export interface ITAInboxDetailType {
  endDate: string | null;
  endTime: string;
  fileExtension: string | null;
  manualEntryAttributes?: IManualEntryAttributeType;
  permissionReqAttributes?: IPermissionReqAttributesType;
  remarks: string;
  requestInfo: IRequestInfoType;
  requesterInfo: IRequestorInfoType;
  startDate: string;
  startTime: string;
}

type CreatorType = {
  userId: number;
  userNameEn: string;
  userNameAr: string;
  email: string;
  mobile?: string | null;
  profileImage?: IGeneralDocType | null;
};

export type DmtInboxCurrentStepType = {
  isCompleted: boolean;
  isCurrentStep: boolean;
  requestId: number;
  stepId: number;
  stepNameAr: string;
  stepNameEn: string;
  stepOrder: number;
  stepRefName: string;
};

type ServiceType = {
  serviceId: number;
  serviceNameAr: string;
  serviceNameEn: string;
};

export interface IDmtInboxType {
  requestId: number;
  hearingId?: number | null;
  requestNumber: number;
  creationDate: number;
  creator: CreatorType;
  currentStep: DmtInboxCurrentStepType;
  service: ServiceType;
}

export interface IDmtInboxResponseType {
  inboxList: IDmtInboxType[];
  filters: ITAFilterType[];
}

export type DmtInboxActionType = {
  actionId: number;
  actionNameAr: string;
  actionNameEn: string;
  actionOrder: number;
  actionRefName: string;
  actionType: string;
  currentStepId: number;
  isEndAction: boolean;
  nestStepId: number;
};

export type DmtInboxFieldType = {
  labelAr: string;
  labelEn: string;
  valueAr: string;
  valueEn: string;
};

export type DmtInboxLogType = {
  action: {
    actionId: number;
    actionNameAr: string;
    actionNameEn: string;
    actionOrder: number;
    actionRefName: string;
    actionType: string;
    currentStepId: number;
    isEndAction: boolean;
    nestStepId: number;
  };
  actionDate: string;
  actualDays: number;
  logDate: string;
  logId: number;
  remarksAr: string;
  remarksEn: string;
  requestId: number;
  service: ServiceType;
  starRating: number;
  step: DmtInboxCurrentStepType;
  targetDays: number;
  user: CreatorType;
};

type OrgType = {
  orgCode: string;
  orgId: number;
  orgNameAr: string;
  orgNameEn: string;
};

export interface IHearingInboxType extends IDmtInboxType {
  hearingId: number;
  hearingSerialNo?: string;
}

export interface IHearingInboxResponseType {
  actions: DmtInboxActionType[];
  inboxList: IHearingInboxType[];
  filters: ITAFilterType[];
}

type DmtInboxRequestHeaderType = {
  requestId: number;
  hearingId?: number | null;
  requestNumber: number;
  creationDate: number;
  status: number;
  parentRequestId: number | null;
  assignedGroup: {
    groupId: number;
    groupNameAr: string;
    groupNameEn: string;
    members: CreatorType[];
  };
  assignedUser: CreatorType;
  creator: CreatorType;
  currentStep: DmtInboxCurrentStepType;
  organization: OrgType;
  service: ServiceType;
};

type DmtSectionFieldType = {
  headingEn: string;
  headingAr: string;
  collapsable: boolean;
  fields: DmtInboxFieldType[];
};

type DmtDocumentType = {
  fileNameEn: string;
  fileNameAr: string;
  documentInfo: Array<IGeneralDocType>;
};

export interface IDmtInboxDetailType {
  actions: DmtInboxActionType[];
  fields: DmtInboxFieldType[];
  sectionsFields: DmtSectionFieldType[];
  requestHeader: DmtInboxRequestHeaderType;
  workflowSteps: DmtInboxCurrentStepType[];
  historyLogs?: DmtInboxLogType[];
  documents?: DmtDocumentType[];
}

export interface IDashboardInboxType {
  requestId?: number;
  hearingId?: number;
  requestNumber?: number;
  hearingSerialNo?: string;
  date?: string;
  statusNameEnglish?: string;
  statusNameArabic?: string;
  employeeEnglishName?: string;
  employeeArabicName?: string;
  systemType: 'DmtHub Inbox' | 'Hearing Inbox' | 'Time Attendance';
  serviceType?: string;
  currentStep: DmtInboxCurrentStepType;
  service?: ServiceType;
}

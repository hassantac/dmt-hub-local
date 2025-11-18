import { ICreatedBy, IGeneralDocType } from 'types & schemas/common.types';
import { z } from 'zod';
import { addChairmanTask } from './chairmanTasks.schemas';

export type IAddChairmanTaskFormType = z.infer<typeof addChairmanTask>;

export type IUpdateChairmanTaskFormType = {
  feedback: string;
  assigneeToId: string;
  actionId: string;
  technicalOpinion: string;
  technicalOpinionLevel1: string;
};

export type AddChairmanTaskApiType = {
  requestType: number;
  title: string;
  action: string;
  dueDate: string;
  priority: number;
  confidential: number;
  sendCopy: number;
  assigneeToId: number;
};

export type AddChairmanTaskApiResponseType = {
  requestId: number;
  requestLogId: number;
  requestNumber: string;
  stepId: number;
};

export type AddChairmanTaskAttachmentType = {
  requestId: number;
  stepId: number;
  file: any;
};

export interface IChairmanTaskCount {
  count: number;
  percentage: number;
  statusId: number;
}

export interface IAssigneeResponseType {
  assignee: Array<{
    userId: number;
    userNameEn: string;
    userNameAr: string;
    email: string;
    mobile: string;
    profileImage: IGeneralDocType | null;
  }>;
}

type IStepType = {
  stepId: number;
  stepNameEn: string;
  stepNameAr: string;
  level: number;
};

export interface IChairmanTaskItem {
  confidential: number;
  createdBy: ICreatedBy;
  createdOn: number;
  dueDate: number;
  requestId: number;
  requestNumber: string;
  requestType: number;
  status: {
    id: number;
    statusAr: string;
    statusEn: string;
  };
  priority: {
    id: number;
    priorityEn: string;
    priorityAr: string;
  };
  title: string;
  currentStep: IStepType;
  toAction: boolean;
  scheduled: boolean;
  hasAttachment: boolean;
}

export interface IChairmanTaskDetail extends IChairmanTaskItem {
  action: string;
  currentAssignee: ICreatedBy;
  primaryAssignee: ICreatedBy;
  technicalFeedback?: string | null;
  comment: string | null;
  recommendation: string | null;
  meetingDate: string;
  startTime: string;
  endTime: string;
  location: string;
  channelFrom?: string | null;
  contact?: string | null;
  receivedChannelAr?: string | null;
  receivedChannelEn: string | null;
  inputChannel?: string | null;
  technicalOpinion?: string | null;
  officeRecommendation: string | null;
  recommendationLevel1: string | null;
  technicalOpinionLevel1: string | null;
  participants: Array<ICreatedBy>;
}

export interface IStepActionType {
  actionId: number;
  actionNameEn: string;
  actionNameAr: string;
  actionOrder: number;
  showAssignedTo: boolean;
  showFromDivision: boolean;
  showTechnicalOpinion: boolean;
}

export interface IRequestAttachmentsType {
  attachedDocument: IGeneralDocType;
  createdBy: ICreatedBy;
  createdOn: string;
  deletable: boolean;
  logId: number;
  step: IStepType;
}

export interface IRequestCommentType {
  createdBy: ICreatedBy;
  createdOn: string;
  feedback: string;
  logId: number;
  step: IStepType;
}

export interface IMandatoryFields {
  id: number;
  name: string;
  mandatory: boolean;
  stepId: number;
  requestTypeId: number;
}

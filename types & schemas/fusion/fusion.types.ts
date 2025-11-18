import { ITAFilterType } from 'types & schemas/inbox/inbox.types';

export interface IFusionListType {
  count: number;
  hasMore: boolean;
  totalResults: number;
  filters: ITAFilterType[];
  taskList: IFusionTaskType[];
}

export interface IFusionTaskType {
  title: string;
  category: string;
  assignedDate: string;
  createdBy: string;
  createdDate: string;
  fromUserDisplayName: string;
  fromUserName: string;
  number: number;
  priority: number;
  updatedDate: string;
  taskDefinationName: string;
  entity: string;
}

export type IFusionActionType = {
  title: string;
  actionId: string;
  actionType: string;
};

export interface IFusionDetailType {
  number: number;
  title: string;
  applicationContext: string;
  approvalDuration: number;
  assignedDate: string;
  category: string;
  createdBy: string;
  createdDate: string;
  hasSubTasksFlag: boolean;
  identificationKey: string;
  outcome: string;
  ownerUser: string;
  priority: number;
  rootTaskNumber: number | null;
  state: string;
  taskDefinitionName: string;
  taskId: string;
  taskNamespace: string;
  titlePrefix: string | null;
  updatedDate: string;
  actionList: IFusionActionType[];
  fromUserName: string;
  creatorEmail: string;
  entity: string;
  additionalInfo: {
    labelEn: string;
    labelAr: string;
    attributeTag: string;
    icon: string;
  }[];
}

export interface IFusionAttachmentType {
  title: string;
  attachmentName: string;
  attachmentSize: number;
  mimeType: string;
  attachmentUrl: string;
}

export interface IFusionCommentType {
  scope: string;
  comment: string;
  updatedBy: string;
  updatedDate: string;
  userId: string;
}

export interface IFusionHistoryType {
  actionName: string;
  displayName: string;
  pattern: string;
  reason: string;
  state: string;
  updatedDate: string;
  userId: string;
  infoRequestedFrom: string;
  infoSubmittedTo: string;
}

export interface IAssigneeType {
  personNumber: number;
  displayName: string;
  workEmailAddress: string;
}

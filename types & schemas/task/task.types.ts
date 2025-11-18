import { ICreatedBy, IGeneralDocType } from 'types & schemas/common.types';
import { z } from 'zod';
import {
  addTaskFormSchema,
  editTaskDescriptionSchema,
  taskCommentSchema,
} from './task.schemas';

export type IAddTaskFormType = z.infer<typeof addTaskFormSchema>;
export type ITaskCommentFormType = z.infer<typeof taskCommentSchema>;
export type IEditTaskDescriptionFormType = z.infer<
  typeof editTaskDescriptionSchema
>;

export type ITaskCommentApiType = ITaskCommentFormType & {
  taskId: number;
};

export type IAddTaskApiType = Omit<IAddTaskFormType, 'taskMember'> & {
  taskMembers: number[];
  activityType: null;
  completedPercentage: null;
  taskId: null;
  topicId: number;
};

export interface ITaskCounts {
  myInbox: string;
  createdByMe: string;
  allTask: string;
}

export interface ITaskEnumType {
  code: string;
  valueEn: string;
  valueAr: string;
}

export type ITopicType = {
  topicId: string;
  topicNameEn: string;
  topicNameAr: string;
};

type IOrgType = {
  orgId: number;
  orgCode?: string | null;
  orgNameEn: string;
  orgNameAr: string;
};

type IAssignType = {
  valueId: number;
  valueAr: string;
  valueEn: string;
  code: string;
};

export interface ITaskTeamType {
  teamId: number;
  teamName: string;
  teamMembers: ICreatedBy[];
}

export interface ITaskType {
  taskId: string;
  createdBy: ICreatedBy;
  createdDate: string;
  taskName: string;
  topic: ITopicType;
  priorityType: number;
  description: string;
  taskDueDate: number;
  status: number;
  completedPercentage: number;
  completedBy?: ICreatedBy | null;
  completedDate?: string | null;
  organization: IOrgType;
  assignType: IAssignType;
  closeWithApproval: number;
  onBehalfOf?: unknown | null;
  requestedClosureBy?: unknown | null;
  requestedClosureOn?: unknown | null;
  rating?: unknown | null;
  taskStartDate: number;
  teams?: ITaskTeamType[];
  taskMembers: ICreatedBy[];
  taskCCMembers?: ICreatedBy[];
  documents: IGeneralDocType[];
  tasktags?: unknown | null;
  sectors?: unknown | null;
  divisions?: unknown | null;
  editable: boolean;
  attachmentCount?: number;
  underSecretaryTask?: boolean;
  ppctask?: boolean;
}

export interface ITasksResponseType {
  taskManagementList: ITaskType[];
}

export interface IUpdateTask {
  taskId: number;
  completedPercentage?: number;
  activityType: number;
  taskDueDate?: string;
  description?: string;
  taskMembers?: number[];
}

export interface IGeneralUserType {
  userId: number;
  userNameEn: string;
  userNameAr: string;
  email: string;
  mobile: string;
  profileImage: IGeneralDocType;
}

export interface ITMSearchedUsersResponseType {
  applicationUsersList: IGeneralUserType[];
  favouriteUsersList: IGeneralUserType[];
}

export interface ITaskWorkLog {
  id: number;
  taskId: number;
  logDate: number;
  spentHours: number | null;
  user: ICreatedBy;
  createdOn: number;
  notes: string;
  activityType: number;
  assignedTeam: unknown;
  assignedMemebr: ICreatedBy;
}

export interface ITaskWorkLogApiResponse {
  taskWorkLogList: ITaskWorkLog[];
}

export interface ITaskComment {
  id: number;
  taskId: number;
  logDate: number;
  user: ICreatedBy;
  comments: string;
}

export interface ITaskCommentsApiResponse {
  taskCommentList: ITaskComment[];
}

export type ITaskWidgetType = 'US' | 'PPC' | 'GeneralTask';
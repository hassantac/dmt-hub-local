import { ICreatedBy, IGeneralDocType } from 'types & schemas/common.types';

export interface IHiveSaveType {
  type: number;
  expiryTime?: number | string;
  titleEn: string;
  titleAr: string;
  organizations: unknown[];
  detailEn: string;
  detailAr: string;
}

export interface IHiveType {
  createdBy: ICreatedBy;
  createdOn: string;
  detailAr: string;
  detailEn: string;
  documents: IGeneralDocType[];
  id: number;
  likedByMe: boolean;
  numberOfComments: number;
  numberOfLikes: number;
  previewDuration?: number;
  titleAr: string;
  titleEn: string;
  canDelete: boolean;
}

export interface ITransformedStory extends IGeneralDocType {
  storyId: number;
  titleEn: string;
  titleAr: string;
  detailEn: string;
  detailAr: string;
  previewDuration?: number;
  likedByMe: boolean;
  canDelete: boolean;
  numberOfLikes: number;
  numberOfComments: number;
}

export interface ITransformedStoryGroup {
  id: string;
  titleEn: string;
  titleAr: string;
  stories: ITransformedStory[];
}

export type HiveSaveResponseType = {
  hiveId: number;
};

export type AddHiveAttachmentType = {
  hiveId: number;
  file: any;
};

export interface IHiveCommentType {
  body: string;
  createdOn: string;
  id: number;
  user: ICreatedBy;
}

export interface IHiveLikeResponse {
  numberOfLikes: number;
  like?: boolean;
  unLike?: boolean;
}

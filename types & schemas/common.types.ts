import { AxiosResponse, AxiosError } from 'axios';

export type AxiosApiResponse<T> = AxiosResponse<ApiResponse<T>>;
export type AxiosDocApiResponse<T> = AxiosResponse<DocApiResponse<T>>;
export type AxiosErrorResponse = AxiosError<ErrorResponse>;

type IErrorType = {
  code: string;
  message_En: string;
  message_Ar: string;
};

export interface ApiResponse<T> {
  status: boolean;
  error: IErrorType | null;
  result: T;
}

export interface DocApiResponse<T> {
  result: boolean;
  errorCode: string | null;
  errorDescription: string | null;
  document: T;
}

export interface ErrorResponse {
  status: boolean;
  error: IErrorType;
  errorCode?: string;
  errorDescription?: string;
}

export type ISelectOption = {
  value: number | string;
  label: string;
};

export type IGeneralDocType = {
  contentType: string;
  docId: number;
  docName: string;
  externalDocumentId: string;
  extDocThumbId?: string;
};

export type ICreatedBy = {
  email: string;
  mobile: string;
  profileImage: IGeneralDocType;
  required?: boolean;
  userId: number;
  userNameAr: string;
  userNameEn: string;
};

export type CheckUpdateType = {
  appVersion: string;
  closable?: boolean;
  descriptionMarkdownAr?: string;
  descriptionMarkdownEn?: string;
  linkTitleAr: string;
  linkTitleEn: string;
  titleAR: string;
  titleEN: string;
  url?: string;
};
export type Base64FileUploadType = {
  file_identifier?: string | null;
  file_content?: string | null;
  file_name?: string | null;
  file_path?: string | null;
  file_extension?: string | null;
};

export interface ICameraMediaType {
  sourceType?: 'video' | 'image';
  uri: string;
  type: string;
  name: string;
  base64?: string;
}

export interface ICommonOptionsType {
  id: number;
  nameAr: string;
  nameEn: string;
}

export interface IApplicableHomeWidgetType {
  id: number;
  widgetCode:
    | 'ANNOUNCEMENTS'
    | 'FEATURED_INBOX'
    | 'TA_DRIVE_SAFE'
    | 'TA_REMOTE'
    | 'TA_GEOFENCING'
    | 'MEETINGS'
    | 'NEWS'
    | 'TASKS'
    | 'CMS'
    | 'ASK_IT'
    | 'ASK_HR'
    | 'OFFICE_APPS'
    | 'TODO_LIST'
    | 'DISCOUNTS'
    | 'LINKS'
    | 'HIVE'
    | 'RASED'
    | 'CHAIRMAN_TASKS'
    | 'UNDERSECRETARY_TASKS'
    | 'ADERP'
    | 'PPC_TASK'
    | 'TA_SERVICES';
}

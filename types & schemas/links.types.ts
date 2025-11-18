import { IGeneralDocType } from './common.types';

export interface ILinksListType {
  id: number;
  title: string;
  titleEn: string;
  url: string;
  orgLink: boolean;
  icon: IGeneralDocType;
  createdOn: number;
  favourite: boolean;
  orderNo: number;
}

export type IDocumentType = {
  documentName: string;
  documentType: string;
  documentContent: string;
};

export type ITADocumentType = {
  contentType: string;
  content: string;
};

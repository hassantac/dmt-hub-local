import { ICreatedBy, IGeneralDocType } from './common.types';

interface Category {
  valueId: number;
  valueAr: string;
  valueEn: string;
}

export interface IDiscountType {
  id: number;
  company: string | null;
  discount: number;
  details: string;
  category: Category;
  from: number;
  to: number;
  contactNo: string | null;
  documents: IGeneralDocType[];
  icon: IGeneralDocType;
  media: IGeneralDocType;
  createdBy: ICreatedBy | null;
  createdOn: number;
  numberOfLikes: number;
  numberOfComments: number;
}

export interface ICategoriesType {
  id: number;
  nameEn: string;
  nameAr: string;
}

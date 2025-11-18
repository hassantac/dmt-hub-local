import { IGeneralDocType } from './common.types';

export interface IAnnouncementsType {
  body: string;
  createdOn: number;
  bannerImg: IGeneralDocType;
  documents: IGeneralDocType[];
  media: IGeneralDocType;
  id: number;
  image: string | null;
  link: string | null;
  numberOfComments: number;
  numberOfLikes: number;
  popup: number;
  repetitions: string | null;
  subject: string;
  targetedAudience: string | null;
  validUntil: number;
}

import { ICreatedBy, IGeneralDocType } from './common.types';

interface NewsTopic {
  id: number;
  nameAr: string;
  nameEn: string;
}

type ICongratulationFor = {
  valueAr: string;
  valueEn: string;
  valueId: number;
};

export interface INewsDetailsType {
  body: string;
  bodyAr: string;
  congratulationFor: ICongratulationFor | null;
  contactNo: string | null;
  createdBy: ICreatedBy | null;
  creationDate: number;
  document: IGeneralDocType[];
  media: IGeneralDocType;
  hotTopic: number;
  hotTopicUntil: number | null;
  id: number;
  newsSource: string | null;
  numberOfComments: number;
  numberOfLikes: number;
  priority: number;
  subject: string;
  subjectAr: string;
  topic: NewsTopic;
  validUntil: number;
  thumbnailDocuments: IGeneralDocType;
}

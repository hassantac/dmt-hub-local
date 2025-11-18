export interface ISingleNotification {
  id: number;
  userId: number;
  dateTime: number;
  subjectEn: string;
  subjectAr: string;
  contentEn: string;
  contentAr: string;
  mediaDoc: MediaDoc;
  appRedirPath: string;
  iconCode: string;
  iconColor: string;
  priority: any;
  readFlag: number;
  notificationType: string;
  notificationTypeParam1: string;
  notificationTypeParam2: string;
}

interface MediaDoc {
  docId: number;
  docName: string;
  externalDocumentId: string;
  contentType: any;
}

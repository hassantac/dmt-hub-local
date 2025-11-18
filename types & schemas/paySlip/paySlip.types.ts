export interface IPaySlipItemType {
  amount: string;
  currencyCode: string;
  payslipViewDate: string;
  periodStartDate: string;
  periodEndDate: string;
  paymentDate: string;
  documentsOfRecordId: string;
}

export interface IPaySlipResultType {
  count: number;
  hasMore: boolean;
  limit: number;
  paySlip: IPaySlipItemType[];
}

export interface IPaySlipDocumentInfoType {
  attachmentId: number;
  name: string;
  title: string;
  contentType: string;
  fileSize: string;
  content: unknown;
}

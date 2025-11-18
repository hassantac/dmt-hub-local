export type IAskHrFormType = {
  expectedSection: string;
  inquiryType: string;
  otherInquiryType: string;
  requestType: string;
  inquiry: string;
};

export interface ICommonEnumType {
  id: number;
  valueEn: string;
  valueAr: string;
  code?: string;
}

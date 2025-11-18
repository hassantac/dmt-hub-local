export interface AbsenceType {
  typeId: number;
  typeName: string;
  description: string;
  durationUOMCode: string;
  durationUOMCodeMeaning: string;
  partialDay: string;
}

export interface AbsenceBalance {
  absenceTypeUOM: string;
  totalBalance: string;
  uomMeaning: string;
}

export interface AdditionalField {
  fieldCode: string;
  title: string;
  type: string;
  description: string;
  nullable: boolean;
  controlType: 'choice' | 'text' | 'date' | 'radio';
  valueSetInfo: string;
  required: boolean;
  dependsOnAttribute: string | null;
  updateable: boolean;
}

export interface DisplayField {
  absenceTypeId: number;
  comments: 'DISPLAY_AND_EDIT' | 'ENTRY_REQUIRED' | 'DO_NOT_DISPLAY';
  reason: 'ENTRY_REQUIRED' | 'DISPLAY_AND_EDIT' | 'DO_NOT_DISPLAY';
  absenceEndDate: 'DISPLAY_AND_EDIT' | 'ENTRY_REQUIRED' | 'DO_NOT_DISPLAY';
  absenceStartDate: 'DISPLAY_AND_EDIT' | 'ENTRY_REQUIRED' | 'DO_NOT_DISPLAY';
  attachments: 'ENABLE' | 'NOTENABLED';
  additionFileds: AdditionalField[];
}

export interface AbsenceReason {
  absenceTypeReasonId: number;
  reasonId: number;
  value: string;
  displayValue: string;
}

export interface DisplayFieldValue {
  valueSetCode: string;
  value: string;
  valueId: number;
  displayValue: string;
}

export interface LeaveRequestFormData {
  absenceTypeId: string;
  assignmentId: string;
  absenceStartDate: string;
  absenceEndDate: string;
  reason?: string;
  comments?: string;
  attachments?: File[];
  additionalFields: Record<string, any>;
}

export interface SubmitLeaveRequestData {
  lang: string;
  personId: number;
  absenceType: string;
  absenceTypeId: number;
  assignmentId: string;
  legalEntityId: string;
  startDate: string;
  startDateDuration: string;
  endDate: string;
  endDateDuration: string;
  absenceStatusCd: string;
  absenceReason?: string;
  comments?: string;
  absenceAttachments?: {
    fileContents: string;
    uploadedFileContentType: string;
    datatypeCode: 'FILE';
    fileName: string;
    categoryName: 'MISC';
    title: string;
    description: string;
  }[];
  absenceRecordingDFF: Record<string, any>[];
}

export interface ILeaveRequestResultType {
  count: number;
  hasMore: boolean;
  limit: number;
  leaveHistory: ILeaveRequestItem[];
}
export interface ILeaveRequestItem {
  typeId: number;
  type: string;
  startDate: string;
  endDate: string;
  formattedDuration: string;
  absenceStatus: 'Completed' | 'Saved' | 'محفوظ' | 'تام';
  comments?: string | null;
}


import { z } from 'zod';
import { reportFormSchema } from './report.schemas';

export type IReportFormType = z.infer<typeof reportFormSchema>;


export interface ITaReportType {
  employeeNo: string;
  name: string;
  employeeArabicName: string;
  violationDate: string;
  inTime: string;
  outTime: string;
  delay: string;
  earlyOut: string;
  status: 'R' | 'A' | 'H' | 'P' | 'L' | 'O' | 'I' | 'E' | 'T' | 'D' | '';
  duration: string;
  overTime: string;
  statusName: string;
  statusNameArb: string;
  holidayName: string;
  holidayArabicName: string;
  leaveName: string;
  leaveArabicName: string;
  permName: string;
  permArabicName: string;
  entityName: string;
  entityArabicName: string;
  companyName: string;
  companyArabicName: string;
  scheduleName: string;
  scheduleArabicName: string;
  lostTime: string;
  remarks: string;
}
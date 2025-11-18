export interface IRemoteAttendanceReport {
  remoteAttendanceAllowed: boolean;
  timeInAllowed: boolean;
  timeOutAllowed: boolean;
  lastCrossOverLoginTime: string;
  timeIn: string;
  timeOut: string;
  userOrgId: number;
}

type IGfLocationsType = {
  description: string;
  locNameAr: string;
  locNameEn: string;
  locationId: number;
  locationWKT: string;
  orgId: number;
  roleAr: string;
  roleEn: string;
  roleId: number;
  userId: number;
  wkId: string;
};


export interface IGeoFencingAttendanceType {
  attendanceAllowed: boolean;
  timeIn: string;
  timeInAllowed: boolean;
  timeOut: string;
  timeOutAllowed: boolean;
  gfLocations: IGfLocationsType[];
}

export interface IGeoFencingMarkResponseType {
  actionTime: string;
  timeInAllowed: boolean;
  timeOutAllowed: boolean;
}

export interface ITaUserResponseType {
  userId: string;
  userEmail: string;
  defaultEmailLang: string;
  id: number;
  taEmployeeId: number;
  active: 0 | 1;
}

export interface ITaUserAttendanceSummary {
  inTime: string;
  expectedOut: string;
  remainingPermissionBalance: string;
  earlyCount: number;
  delayCount: number;
  absentCount: number;
  leaveCount: number;
  totalAnnualLeave: number;
  lostTime: string;
  missingIn: number;
  missingOut: number;
  delay: string;
  earlyOut: string;
  delayEarlyOut: string;
}

export interface ITaAttendanceViolationType {
  delay: string;
  descriptionEn: string;
  descriptionAr: string;
  duration: string;
  earlyOut: string;
  fileExtension: string;
  outTime: string;
  permEnd: string;
  permStart: string;
  permTypeEn: string;
  permTypeAr: string;
  permissionId: number;
  remark: string;
  type: 'P' | 'A' | 'V' | 'L' | 'D' | 'E' | 'T';
  violationDate: string;
  permissionApplicable?: boolean;
  manualApplicable?: boolean;
}
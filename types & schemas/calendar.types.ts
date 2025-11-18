export interface ICalenderListItemType {
  id: string;
  isCancelled: boolean;
  startDateTime: string;
  endDateTime: string;
  subject: string;
}

type MeetingAttendeeType = {
  type: 'required' | 'optional';
  userInfo: {
    name: string;
    address: string;
  };
};

export interface ICalenderDetailType extends ICalenderListItemType {
  bodyPreview: string;
  bodyInfo: {
    contentType: string;
    content: string;
  };
  webLink: string;
  isOnlineMeeting: boolean;
  location?: {
    displayName: string;
    locationType: string;
  };
  attendees: MeetingAttendeeType[];
  onlineMeeting?: {
    joinUrl: string;
  };
  hasAttachments: boolean;
}

export interface IMeetingAttachmentType {
  attachmentId: string;
  name: string;
  size: number;
  contentType: string;
  contentBytes?: string | null;
}

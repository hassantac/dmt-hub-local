import { router } from 'expo-router';

export const notificationTypes = {
  announcement: ['announcementId'],
  notification: [],
  task: ['taskId'],
  received_task: ['filterCode'], //taskManagement/enum/filters
  sent_task: ['filterCode'], //taskManagement/enum/filters
  discount: ['discountId'],
  discounts_list: [],
  news: ['newsId'],
  inbox_ta: [],
  inbox_request_ta: ['requestId', 'serviceType'],
  inbox_dhub: [],
  inbox_request_dhub: ['requestId', 'hearingId'],
  hearing_voting_inbox: [],
  services: [],
  general: [],
  reminder: [],
  chairman_office: ['RequestTypeId'],
  chairman_office_request: ['RequestTypeId', 'RequestId'],
  todays_activities: [],
};

const notificationRouting = (type: string, param1: string, param2: string) => {
  if (getRouteLinksBasedOnNotificationType[type]) {
    getRouteLinksBasedOnNotificationType[type](param1, param2);
  }
};

export default notificationRouting;

const getRouteLinksBasedOnNotificationType: Record<
  keyof typeof notificationTypes,
  (param1?: string, param2?: string) => void
> = {
  announcement: param1 =>
    router.navigate(`/private/announcementDetails/${param1}`),
  notification: () => router.navigate('/private/notification'),
  task: param1 => router.navigate(`/private/task/task-detail/${param1}`),
  received_task: (param1, param2) =>
    router.navigate(`/private/task?filter=${param1}&widgetType=${param2}`),
  sent_task: (param1, param2) =>
    router.navigate(`/private/task?filter=${param1}&widgetType=${param2}`),
  discount: param1 =>
    router.navigate(`/private/discount/discount-details/${param1}`),
  discounts_list: () => router.navigate('/private/discount'),
  news: param1 => router.navigate(`/private/newsDetails/${param1}`),
  inbox_ta: () => router.navigate('/private/inbox'),
  inbox_request_ta: (param1, param2) =>
    router.navigate({
      pathname: `/private/inbox/detail`,
      params: {
        requestId: param1,
        serviceType: param2,
      },
    }),
  inbox_dhub: () =>
    router.navigate({
      pathname: '/private/inbox',
      params: {
        activeTab: '2',
      },
    }),
  inbox_request_dhub: (param1, param2) =>
    router.navigate({
      pathname: `/private/inbox/dmt-detail/${param1}`,
      params: { hearingId: param2 },
    }),
  hearing_voting_inbox: () =>
    router.navigate({
      pathname: '/private/inbox',
      params: {
        activeTab: '3',
      },
    }),
  services: () => router.navigate('/private/services'),
  general: () => router.navigate('/private/home'),
  reminder: () => router.navigate('/private/home'),
  chairman_office: param1 =>
    router.navigate({
      pathname: `/private/chairmanTasks`,
      params: {
        requestTypeId: param1,
      },
    }),
  chairman_office_request: (param1, param2) =>
    router.navigate(`/private/chairmanTasks/requestDetail/${param2}`),
  todays_activities: () => router.navigate('/private/Chatbot'),
};

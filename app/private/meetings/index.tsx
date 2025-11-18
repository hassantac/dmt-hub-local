import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { router } from 'expo-router';
import { get, times } from 'lodash';
import moment from 'moment';
import { useState } from 'react';
import {
  ExpandableCalendar,
  AgendaList,
  CalendarProvider,
  DateData,
} from 'react-native-calendars';
import { RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { XStack, YStack } from 'tamagui';
import { ICalenderListItemType } from 'types & schemas/calendar.types';
import { AxiosApiResponse } from 'types & schemas/common.types';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import DashedLine from 'ui/general/DashedLine';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import Typography from 'ui/typography';
import dMoment from 'utils/dMoment.utils';
import { useTranslation } from 'react-i18next';
import EmptyListItem from 'ui/general/EmptyListItem';

const TodayMeeting = () => {
  const { top } = useSafeAreaInsets();
  const { t } = useTranslation();

  const [currentRange, setCurrentRange] = useState({
    start: moment().format('YYYY-MM-DD'),
    end: moment().endOf('month').format('YYYY-MM-DD'),
  });
  const today = moment().format('YYYY-MM-DD');
  const [selectedDate, setSelectedDate] = useState(today);

  const formatMeetingsForAgenda = (
    meetingsResult: ICalenderListItemType[],
    startDate: string,
    endDate: string
  ) => {
    // Create an object first for easier manipulation
    const groupedMeetingsObj = {};

    // Create an array of all dates in the range
    const datesInRange: string[] = [];
    let currentDate = moment(startDate);
    const lastDate = moment(endDate);

    while (currentDate.isSameOrBefore(lastDate)) {
      const dateStr = currentDate.format('YYYY-MM-DD');
      datesInRange.push(dateStr);
      groupedMeetingsObj[dateStr] = [];
      currentDate.add(1, 'days');
    }

    // Group meetings by date
    meetingsResult.forEach(meeting => {
      const dateKey = moment(get(meeting, 'startDateTime')).format(
        'YYYY-MM-DD'
      );

      if (groupedMeetingsObj[dateKey]) {
        groupedMeetingsObj[dateKey].push({
          ...meeting,
          type: 'item',
          date: dateKey,
        });
      }
    });

    // Add empty items for dates without meetings
    Object.keys(groupedMeetingsObj).forEach(date => {
      if (groupedMeetingsObj[date].length === 0) {
        groupedMeetingsObj[date].push({
          id: `empty-item-${date}`,
          type: 'empty-item',
          date: date,
        });
      }
    });

    // Convert to array format required by AgendaList
    return Object.keys(groupedMeetingsObj).map(date => ({
      title: date,
      data: groupedMeetingsObj[date],
    }));
  };

  const formatSectionDate = (date: string) => {
    const inputDate = moment(date, 'YYYY-MM-DD');
    const today = moment();
    const yesterday = moment().subtract(1, 'day');
    const tomorrow = moment().add(1, 'day');

    if (inputDate.isSame(today, 'day')) {
      return `${dMoment(inputDate).format('DD MMM')} ${t('meeting.today')}`;
    } else if (inputDate.isSame(yesterday, 'day')) {
      return `${dMoment(inputDate).format('DD MMM')} ${t('meeting.yesterday')}`;
    } else if (dMoment(inputDate).isSame(tomorrow, 'day')) {
      return `${inputDate.format('DD MMM')} ${t('meeting.tomorrow')}`;
    } else {
      return `${dMoment(inputDate).format('DD MMM dddd')}`;
    }
  };

  const {
    data: meetingsList = [],
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['calendar/list', currentRange?.start, currentRange?.end],
    queryFn: async () =>
      axios.get(
        `/v1/calendar/list?startDateTime=${currentRange?.start}T00:00:00&endDateTime=${currentRange?.end}T23:59:59`
      ),
    select: (res: AxiosApiResponse<ICalenderListItemType[]>) => {
      const list = res?.data?.result;
      return formatMeetingsForAgenda(
        list,
        currentRange?.start,
        currentRange?.end
      );
    },
    enabled: Boolean(!!currentRange?.start && !!currentRange?.end),
  });

  const getFormattedTimeDifference = (date1: string, date2: string) => {
    const diffInSeconds = moment(date1).diff(moment(date2), 'seconds');

    if (Math.abs(diffInSeconds) >= 3600) {
      return `${moment(date1).diff(moment(date2), 'hours')}h`;
    } else if (Math.abs(diffInSeconds) >= 60) {
      return `${moment(date1).diff(moment(date2), 'minutes')}min`;
    } else {
      return `${diffInSeconds}sec`;
    }
  };

  const onVisibleMonthsChange = (month: DateData) => {
    if (!!month) {
      const monthStart = moment(month?.dateString).startOf('month');
      const monthEnd = moment(month?.dateString).endOf('month');
      const today = moment();

      // If the selected month is entirely in the past, don't fetch any data
      if (monthEnd.isBefore(today, 'day')) {
        setCurrentRange({
          start: '',
          end: '',
        });
        return;
      }

      // Ensure start date is never before today
      const startDate = moment.max(monthStart, today).format('YYYY-MM-DD');

      setCurrentRange({
        start: startDate,
        end: monthEnd.format('YYYY-MM-DD'),
      });
    }
  };

  const getMarkedDates = () => {
    const markedDates = {};

    meetingsList.forEach(section => {
      if (section.data.some(item => item.type === 'item')) {
        markedDates[section.title] = {
          marked: true,
          dotColor: '#50cebb',
        };
      }
    });

    return markedDates;
  };

  const isDateInCurrentWeek = (date: string): boolean => {
    if (!date) return false;
    const today = moment();
    const start = today.clone().startOf('isoWeek').format('YYYY-MM-DD');
    const end = today.clone().endOf('isoWeek').format('YYYY-MM-DD');
    return moment(date).isBetween(start, end, undefined, '[]');
  };

  return (
    <YStack f={1} pt={top} flexGrow={1} bg='white'>
      <PrimaryHeader hasBackBtn title={t('meeting.yourMeetings')} />
      <YStack flexGrow={1}>
        <CalendarProvider
          date={selectedDate || today}
          onMonthChange={onVisibleMonthsChange}
          onDateChanged={date => {
            if (isDateInCurrentWeek(date)) {
              setSelectedDate(today);
            } else {
              setSelectedDate(date);
            }
          }}
        >
          <ExpandableCalendar
            firstDay={1}
            scrollEnabled
            disableArrowLeft={isDateInCurrentWeek(selectedDate)}
            disableWeekScroll
            allowShadow={false}
            markedDates={getMarkedDates()}
            minDate={today}
            theme={{
              arrowColor: '#00A2A0',
              selectedDayBackgroundColor: '#00A2A0',
              selectedDayTextColor: 'white',
              agendaTodayColor: '#00A2A0',
              todayTextColor: '#00A2A0',
              todayButtonTextColor: "#00A2A0'",
            }}
            renderHeader={date => {
              const newDate = new Date(date);
              return (
                <Typography size='$16' medium>
                  {dMoment(newDate).format('MMMM YYYY')}
                </Typography>
              );
            }}
          />
          {isLoading || isRefetching ? (
            <YStack w='100%' f={1}>
              {times(10).map(val => (
                <CustomSkeleton
                  key={val}
                  height={46}
                  width='100%'
                  borderRadius={12}
                />
              ))}
            </YStack>
          ) : !currentRange?.start ? (
            <EmptyListItem title={t('meeting.noMeetingAvailable')} />
          ) : (
            <AgendaList
              sections={meetingsList}
              refreshControl={
                <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
              }
              renderSectionHeader={(section: any) => {
                return (
                  <XStack f={1} px='$16' h='$46' ai='center' bg='white'>
                    <Typography
                      size='$16'
                      medium
                      col={today === section ? '$primary' : '#2F2F2F'}
                    >
                      {formatSectionDate(section)}
                    </Typography>
                  </XStack>
                );
              }}
              renderItem={({ item }) => {
                if (item?.type === 'empty-item') {
                  return (
                    <XStack f={1} px='$16' h='$46' ai='center' mb='$10'>
                      <XStack ai={'center'} gap='$20'>
                        <YStack>
                          <Typography col='#6C6C6C' medium size='$14'>
                            -- -- --
                          </Typography>
                        </YStack>
                        <YStack h='100%'>
                          <DashedLine
                            horizontal={false}
                            size={4}
                            dashWidth={14}
                            color='#BAD6D6'
                            LineProps={{ br: '$2' }}
                          />
                        </YStack>
                        <YStack f={1}>
                          <Typography size='$13' medium col='#000'>
                            {t('meeting.noMeetingAvailable')}
                          </Typography>
                        </YStack>
                      </XStack>
                    </XStack>
                  );
                }
                return (
                  <YStack
                    f={1}
                    h='$46'
                    px='$16'
                    ai='center'
                    mb='$22'
                    onPress={() =>
                      router.navigate(
                        `/private/meetings/meeting-detail/${item?.id}`
                      )
                    }
                  >
                    <XStack ai={'center'} gap='$20'>
                      <YStack>
                        <Typography col='#6C6C6C' medium size='$14'>
                          {moment(item?.startDateTime).format('hh:mmA')}
                        </Typography>
                        <Typography col='#6C6C6C' size='$14'>
                          {getFormattedTimeDifference(
                            item?.endDateTime as string,
                            item?.startDateTime as string
                          )}
                        </Typography>
                      </YStack>
                      <YStack h='100%'>
                        <DashedLine
                          horizontal={false}
                          size={4}
                          dashWidth={8}
                          color='#BAD6D6'
                          LineProps={{ br: '$2' }}
                        />
                      </YStack>
                      <YStack f={1}>
                        <Typography
                          col='#000000'
                          size='$14'
                          numberOfLines={2}
                          opacity={item?.isCancelled ? 0.7 : 'unset'}
                          textDecorationLine={
                            item?.isCancelled ? 'line-through' : 'unset'
                          }
                        >
                          {item?.subject}
                        </Typography>
                      </YStack>
                    </XStack>
                  </YStack>
                );
              }}
            />
          )}
        </CalendarProvider>
      </YStack>
    </YStack>
  );
};

export default TodayMeeting;

import { useQuery } from '@tanstack/react-query';
import { ShowLessIconSvg, ShowMoreIconSvg } from 'assets/icons';
import axios from 'axios';
import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView } from 'react-native';
import { XStack, YStack, Circle, YStackProps, Stack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { IFusionHistoryType } from 'types & schemas/fusion/fusion.types';
import Typography from 'ui/typography';
import { disableAutoTranslatorHeaders } from 'utils/axiosInterceptor.utils';
import dMoment from 'utils/dMoment.utils';
import { getDmtStatusColor } from 'utils/getDmtInboxStatusColor';
import { getNameColorSync } from 'utils/getNameInitials';
import i18n from 'utils/i18n';

interface IPropsType {
  ContainerProps?: YStackProps;
  id: string;
}

const FusionHistory: FC<IPropsType> = ({ id, ContainerProps = {} }) => {
  const { t } = useTranslation();

  const [open, setOpen] = useState(false);

  const { data: history = [] } = useQuery({
    queryKey: ['oracle-fusion/task/fetchHistory', id],
    queryFn: async () =>
      axios.get(
        `/v1/oracle-fusion/task/fetchHistory?taskNumber=${id}&lang=${
          i18n.language ?? 'en'
        }`,
        disableAutoTranslatorHeaders
      ),
    select: (res: AxiosApiResponse<IFusionHistoryType[]>) => res?.data?.result,
    enabled: Boolean(id),
  });

  const newFields = open ? history : history?.slice(0, 3);

  if (!history?.length) {
    return null;
  }

  return (
    <YStack
      f={1}
      bg='#F8F8F8'
      br='$3'
      py='$24'
      px='$16'
      mb='$16'
      {...ContainerProps}
    >
      <XStack w='100%' ai='center' jc='space-between' mb='$18'>
        <Typography size={'$14'} medium col='#000'>
          {t('inbox.requestHistory')}
        </Typography>
      </XStack>
      <YStack f={1}>
        {newFields?.map((val, idx) => {
          const { initials, color } = getNameColorSync(val?.displayName);
          const { color: stateColor } = getDmtStatusColor(val?.state);
          return (
            <XStack key={val.userId + idx} gap='$6'>
              <Circle size='$32' bg={color} ai='center' jc='center'>
                <Typography size='$12' semiBold col='white' tt='uppercase'>
                  {initials}
                </Typography>
              </Circle>
              <XStack w='$8' jc='center' pos='relative'>
                <Circle size='$8' bg='#00A2A0' pos='absolute' t='$4' l='$0' />
                {idx !== newFields?.length - 1 ? (
                  <Stack
                    w='$2'
                    bg='#00A2A0'
                    mb='$-4'
                    mt={idx === 0 ? '$4' : 'unset'}
                  />
                ) : (
                  <></>
                )}
              </XStack>
              <YStack f={1} pb='$25' ai='flex-start'>
                {val.updatedDate ? (
                  <Typography size='$12' mb='$3' col='#00A2A0'>
                    {dMoment(val.updatedDate).format('DD/MM/YY - HH:mm')}
                  </Typography>
                ) : null}
                <Typography size='$14' medium color='#292929' mb='$3'>
                  {val?.displayName}
                </Typography>
                {val?.actionName ? (
                  <Typography size='$14' color='#1F1F1F' mb='$3'>
                    {val?.actionName}
                  </Typography>
                ) : null}
                {val?.state ? (
                  <XStack px='$6' py='$3' br={6} bg={stateColor} mb='$3'>
                    <Typography size='$10' medium col='#fff'>
                      {val.state}
                    </Typography>
                  </XStack>
                ) : null}
                {val?.infoRequestedFrom ? (
                  <Typography size='$12' color='#1F1F1F' mb='$3'>
                    {val?.infoRequestedFrom}
                  </Typography>
                ) : null}
                {val?.infoSubmittedTo ? (
                  <Typography size='$12' color='#1F1F1F' mb='$3'>
                    {val?.infoSubmittedTo}
                  </Typography>
                ) : null}
                {val.reason ? (
                  <YStack f={1} pt='$10'>
                    <Typography size='$12' color='#7B7B7B' mb='$10'>
                      {t('common.remarks')}
                    </Typography>
                    <XStack
                      px='$12'
                      py='$16'
                      bg='white'
                      bw='$1'
                      boc='#E8E8E8'
                      br='$3'
                      maxHeight='$170'
                    >
                      <ScrollView nestedScrollEnabled>
                        <Typography size='$12' col='#000'>
                          {val?.reason}
                        </Typography>
                      </ScrollView>
                    </XStack>
                  </YStack>
                ) : null}
              </YStack>
            </XStack>
          );
        })}
        {history?.length > 3 && (
          <XStack
            w='100%'
            py='$20'
            ai='center'
            jc='center'
            gap='$7'
            onPress={() => {
              setOpen(!open);
            }}
          >
            <Typography size='$16' medium col='#5C5C5C'>
              {open ? t('inbox.showLess') : t('inbox.showMore')}
            </Typography>
            {open ? <ShowLessIconSvg /> : <ShowMoreIconSvg />}
          </XStack>
        )}
      </YStack>
    </YStack>
  );
};

export default FusionHistory;

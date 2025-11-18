import { useQuery } from '@tanstack/react-query';
import { AttachmentIcon, InfoIcon, ViewIcon } from 'assets/icons';
import axios from 'axios';
import { Dispatch, FC, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import useGlobalState from 'states/global.state';
import { Circle, XStack, YStack, YStackProps } from 'tamagui';
import {
  ICmsAttachmentType,
  ICmsInboxType,
} from 'types & schemas/cms/cms.types';
import { AxiosApiResponse } from 'types & schemas/common.types';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import Typography, { TypographyText } from 'ui/typography';
import dMoment from 'utils/dMoment.utils';
import { getNameColorSync } from 'utils/getNameInitials';
import i18n from 'utils/i18n';

interface IPropsType {
  item: ICmsInboxType;
  ContainerProps?: YStackProps;
  onPressInfo: VoidFunction;
  onPressAttachment: VoidFunction;
  onPressView: VoidFunction;
  selectedInbox: ICmsInboxType | null;
  setSelectedInbox: Dispatch<SetStateAction<ICmsInboxType | null>>;
}

const CmsInboxItem: FC<IPropsType> = ({
  item,
  ContainerProps = {},
  onPressAttachment,
  onPressInfo,
  onPressView,
  selectedInbox,
  setSelectedInbox,
}) => {
  const { t } = useTranslation();

  const { cmsToken } = useGlobalState();

  const { initials, color } = getNameColorSync(item?.fromUser);

  const { data: ctsAttachments = [], isLoading } = useQuery({
    queryKey: ['cms/attachments/fetchById', item?.documentId],
    queryFn: async () =>
      axios.get(`/v1/cms/attachments/fetchById`, {
        params: {
          cms_token: cmsToken,
          documentId: item?.documentId,
          language: i18n.language === 'en' ? 'EN' : 'AR',
        },
      }),
    select: (res: AxiosApiResponse<ICmsAttachmentType[]>) => {
      return res.data.result ?? [];
    },
    enabled: Boolean(
      item?.documentId &&
        cmsToken &&
        item?.hasAttachment &&
        selectedInbox?.id === item?.id
    ),
  });

  return (
    <YStack
      py='$10'
      mb='$8'
      br='$2'
      bg={item?.ownerUserId ? '#fff' : '#F4FBFF'}
      {...ContainerProps}
    >
      <XStack
        f={1}
        ai='flex-start'
        jc='space-between'
        onPress={() => {
          if (selectedInbox?.id === item?.id) {
            setSelectedInbox(null);
          } else {
            setSelectedInbox(item);
          }
        }}
      >
        <XStack f={1} gap={'$12'} px='$16' py='$10'>
          <Circle size='$45' bg={color}>
            <Typography size='$16' semiBold col='white'>
              {initials}
            </Typography>
          </Circle>
          <YStack gap={'$2'}>
            <Typography size='$14' color={'black'} medium>
              {item?.fromUser}
            </Typography>
            <Typography size='$12' color={'#808080'}>
              {item?.referenceNumber}
            </Typography>
            <TypographyText
              fontSize={'$14'}
              numberOfLines={1}
              color={'#1F1F1F'}
            >
              {item?.subject}
            </TypographyText>
            <Typography size='$12' color={'#808080'}>
              {item?.dueDate
                ? dMoment(item?.dueDate, 'YYYY-MM-DD').format('DD MMM YYYY')
                : '-- -- --'}
            </Typography>
          </YStack>
        </XStack>
        {!!item?.purpose && (
          <YStack
            my='$10'
            mx='$16'
            px='$10'
            py='$3'
            bw='$1'
            br={6}
            borderColor='#CB7A00'
            bg={'#FFFBF0'}
          >
            <Typography size='$10' col='#CB7A00' semiBold>
              {item?.purpose}
            </Typography>
          </YStack>
        )}
      </XStack>
      {!!selectedInbox && selectedInbox?.id === item?.id ? (
        <XStack px='$16' py='$10' gap={'$20'}>
          <YStack ai={'center'} gap={'$5'} onPress={onPressInfo}>
            <InfoIcon />
            <Typography size='$12' color='#4A4A4A'>
              {t('home.info')}
            </Typography>
          </YStack>
          <YStack
            ai={'center'}
            gap={'$5'}
            onPress={onPressAttachment}
            disabled={!ctsAttachments?.length}
          >
            <XStack pos='relative'>
              <Circle
                size='$16'
                ai='center'
                jc='center'
                bg='#FF9457'
                pos='absolute'
                t='$0'
                r='$0'
                zi='$2'
              >
                {isLoading ? (
                  <DefaultSpinner size={10} color='#fff' />
                ) : (
                  <Typography size='$10' col='white'>
                    {ctsAttachments?.length}
                  </Typography>
                )}
              </Circle>
              <AttachmentIcon />
            </XStack>
            <Typography size='$12' color='#4A4A4A'>
              {t('home.attachments')}
            </Typography>
          </YStack>
          <YStack ai={'center'} gap={'$5'} onPress={onPressView}>
            <ViewIcon />
            <Typography size='$12' color='#4A4A4A'>
              {t('home.view')}
            </Typography>
          </YStack>
        </XStack>
      ) : null}
    </YStack>
  );
};

export default CmsInboxItem;

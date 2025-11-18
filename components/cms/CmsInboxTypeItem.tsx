import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { FC } from 'react';
import useGlobalState from 'states/global.state';
import { XStack, XStackProps } from 'tamagui';
import { IInboxType } from 'types & schemas/cms/cms.types';
import { AxiosApiResponse } from 'types & schemas/common.types';
import Typography from 'ui/typography';
import i18n from 'utils/i18n';

interface IPropsType {
  item?: IInboxType;
  active?: number;
  ContainerProps?: XStackProps;
  onPress?: VoidFunction;
}

const CmsInboxTypeItem: FC<IPropsType> = ({
  item,
  active,
  ContainerProps = {},
  onPress = () => {},
}) => {
  const { cmsToken } = useGlobalState();

  const { data: count } = useQuery({
    queryKey: ['cms/documentInbox/count', item?.code],
    queryFn: async () =>
      axios.get(`/v1/cms/documentInbox/count`, {
        params: {
          cms_token: cmsToken,
          inboxType: item?.code,
          language: i18n.language === 'en' ? 'EN' : 'AR',
        },
      }),
    select: (res: AxiosApiResponse<number>) => res?.data?.result || 0,
    enabled: !!cmsToken && !!item?.code,
  });

  return (
    <XStack
      alignSelf='flex-start'
      px='$14'
      py='$8'
      bg={item?.code === active ? '$primary' : '#fff'}
      br='$3'
      marginEnd='$6'
      gap='$6'
      onPress={onPress}
      {...ContainerProps}
    >
      <Typography
        size='$14'
        medium={item?.code === active}
        col={item?.code === active ? 'white' : '#5B5B5B'}
      >
        {item?.valueEn}
      </Typography>
      <Typography
        size='$14'
        medium
        col={item?.code === active ? 'white' : '#5B5B5B'}
      >
        {count}
      </Typography>
    </XStack>
  );
};

export default CmsInboxTypeItem;

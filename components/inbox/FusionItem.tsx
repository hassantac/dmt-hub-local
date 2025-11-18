import { router } from 'expo-router';
import { FC } from 'react';
import { Circle, XStack, XStackProps, YStack } from 'tamagui';
import { IFusionTaskType } from 'types & schemas/fusion/fusion.types';
import LanguageContentSwitcher from 'ui/general/LanguageContentSwitcher';
import Typography, { TypographyText } from 'ui/typography';
import dMoment from 'utils/dMoment.utils';
import { getDmtStatusColor } from 'utils/getDmtInboxStatusColor';
import { EntityColorPicker } from 'utils/getEntitiesColors';
import { getNameColorSync } from 'utils/getNameInitials';

interface IPropsType {
  ContainerProps?: XStackProps;
  data: IFusionTaskType;
}

const FusionItem: FC<IPropsType> = ({ ContainerProps = {}, data }) => {
  const { initials, color } = getNameColorSync(data?.fromUserDisplayName!);

  const { color: statusColor } = getDmtStatusColor(
    data?.taskDefinationName as string
  );

  return (
    <XStack
      gap='$13'
      pt='$17'
      pb='$13'
      bbw='$1'
      boc='#EBEBEB'
      ai='center'
      onPress={() => {
        router.navigate(`/private/inbox/fusion-detail/${data?.number}`);
      }}
      {...ContainerProps}
    >
      <Circle size='$46' bg={color}>
        <Typography size='$16' semiBold col='white'>
          {initials}
        </Typography>
      </Circle>
      <YStack f={1}>
        <XStack w='100%' jc='space-between' ai='center' gap='$6' mb='$5'>
          <TypographyText f={1} fontSize='$14' semiBold numberOfLines={1}>
            <LanguageContentSwitcher
              titleEn={data?.fromUserDisplayName}
              titleAr={data?.fromUserDisplayName}
            />
          </TypographyText>
          <Typography size='$12' semiBold col='#888888'>
            {dMoment(data?.createdDate).format('DD MMM YY')}
          </Typography>
        </XStack>
        <XStack ai='flex-start' f={1} mb='$5'>
          <Typography
            size='$12'
            semiBold
            color='$primary'
            wordWrap='break-word'
            flexShrink={0}
          >
            {data?.number}
          </Typography>
          <XStack f={1}>
            <Typography
              size='$12'
              semiBold
              color={'#808080'}
              w='100%'
              wordWrap='break-word'
              px='10'
              f={1}
              numberOfLines={1}
            >
              {` - ${data?.title}`}
            </Typography>
          </XStack>
          {!!data?.entity && (
            <XStack
              px='$6'
              py='$2'
              br={6}
              ai='center'
              jc='center'
              bg={EntityColorPicker[data?.entity] ?? '#287DB3'}
              marginStart='$10'
              flexShrink={0}
            >
              <Typography size='$10' medium color='#fff' flexShrink={0}>
                {data?.entity}
              </Typography>
            </XStack>
          )}
        </XStack>
        <Typography
          size='$12'
          semiBold
          color={statusColor ?? '#808080'}
          w='100%'
          wordWrap='break-word'
          px='10'
        >
          {data?.taskDefinationName}
        </Typography>
      </YStack>
    </XStack>
  );
};

export default FusionItem;

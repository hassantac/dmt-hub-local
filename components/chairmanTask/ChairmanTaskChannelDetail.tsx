import {
  AssignIcon,
  CalenderIcon,
  ChairmanTaskLocationIconSvg,
  ChannelReceivedIconSvg,
  ContactIconSvg,
  InputChannelIconSvg,
} from 'assets/icons';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { XStack, YStack } from 'tamagui';
import { IChairmanTaskDetail } from 'types & schemas/chairmanTasks/chairmanTasks.types';
import Typography from 'ui/typography';

interface IPropsType {
  taskDetail?: IChairmanTaskDetail | null;
}

const ChairmanTaskChannelDetail: FC<IPropsType> = ({ taskDetail }) => {
  const { t } = useTranslation();

  if (taskDetail?.requestType !== 2) {
    return <></>;
  }

  if (
    !taskDetail?.channelFrom &&
    !taskDetail?.contact &&
    !taskDetail?.receivedChannelEn &&
    !taskDetail?.receivedChannelAr
  ) {
    return <></>;
  }

  return (
    <YStack boc='#F8F8F8' br='$3' bg='#F8F8F8' py='$25' px='$18' mb='$21'>
      <Typography size='$16' medium col='#000' mb='$17'>
        {t('task.requestDetails')}
      </Typography>
      {/* <XStack w='100%' ai='center' gap='$10' mb='$16'>
        <InputChannelIconSvg />
        <YStack f={1}>
          <Typography size='$12' color='#899B9B'>
            {t('task.inputChannel')}
          </Typography>
          <Typography size='$14' medium>
            {taskDetail?.inputChannel ?? '-- --'}
          </Typography>
        </YStack>
      </XStack> */}
      <XStack w='100%' ai='center' gap='$10' mb='$16'>
        <ChannelReceivedIconSvg />
        <YStack f={1}>
          <Typography size='$12' color='#899B9B'>
            {t('task.channelReceived')}
          </Typography>
          <Typography size='$14' medium>
            {taskDetail?.receivedChannelEn ?? '-- --'}
          </Typography>
        </YStack>
      </XStack>
      <XStack w='100%' ai='center' gap='$10' mb='$16'>
        <AssignIcon />
        <YStack f={1}>
          <Typography size='$12' color='#899B9B'>
            {t('task.beneficiary')}
          </Typography>
          <Typography size='$14' medium>
            {taskDetail?.channelFrom ?? '-- --'}
          </Typography>
        </YStack>
      </XStack>
      <XStack w='100%' ai='center' gap='$10' mb='$16'>
        <ContactIconSvg />
        <YStack f={1}>
          <Typography size='$12' color='#899B9B'>
            {t('task.contact')}
          </Typography>
          <Typography size='$14' medium>
            {taskDetail?.contact ?? '-- --'}
          </Typography>
        </YStack>
      </XStack>
    </YStack>
  );
};

export default ChairmanTaskChannelDetail;

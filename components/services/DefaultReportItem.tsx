import {
  OutlineNoteCheck,
  OutlineNoteChecked,
  OutlineNoteDelete,
} from 'assets/icons';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { XStack, XStackProps, YStack } from 'tamagui';
import { ITaReportType } from 'types & schemas/report/report.types';
import LanguageContentSwitcher from 'ui/general/LanguageContentSwitcher';
import Typography from 'ui/typography';
import dMoment from 'utils/dMoment.utils';
import i18n from 'utils/i18n';

interface IPropsType {
  ContainerProps?: XStackProps;
  reportItem: ITaReportType;
}

const DefaultReportItem: FC<IPropsType> = ({
  ContainerProps = {},
  reportItem,
}) => {
  const [t] = useTranslation();
  const getTagStatus = (status?: ITaReportType['status']) => {
    return status === 'A' ? (
      t('services.absent')
    ) : status === 'L' ? (
      <LanguageContentSwitcher
        titleEn={reportItem?.leaveName}
        titleAr={reportItem?.leaveArabicName}
      />
    ) : status === 'P' ? (
      <LanguageContentSwitcher
        titleEn={reportItem?.permName}
        titleAr={reportItem?.permArabicName}
      />
    ) : status === 'O' ||
      status === 'I' ||
      status === 'E' ||
      status === 'T' ||
      status === 'D' ? (
      <LanguageContentSwitcher
        titleEn={reportItem?.statusName}
        titleAr={reportItem?.statusNameArb}
      />
    ) : status === 'H' ? (
      t('services.holiday')
    ) : status === 'R' ? (
      t('services.restDay')
    ) : (
      t('services.regular')
    );
  };

  const getTagBg = (status?: ITaReportType['status']): string => {
    return status === 'A'
      ? '#FFFBF0'
      : status === 'L'
      ? '#e7f1f9'
      : status === 'P' || status === 'I'
      ? '#F5FFF8'
      : status === 'O' || status === 'E' || status === 'T' || status === 'D'
      ? '#FFF3EF'
      : '#FFFFFF';
  };

  const getTagBTC = (status?: ITaReportType['status']): string => {
    return status === 'A'
      ? '#CB7A00'
      : status === 'L'
      ? '#3f9ee2'
      : status === 'P' || status === 'I'
      ? '#0BB645'
      : status === 'O' || status === 'E' || status === 'T' || status === 'D'
      ? '#D51414'
      : '#00A2A0';
  };

  if (reportItem?.status === 'H' || reportItem?.status === 'R') {
    return (
      <XStack gap='$29' py='$12' ai='center' px='$7' {...ContainerProps}>
        <Typography
          size='$12'
          $lgMobiles={{ fontSize: 14 }}
          semiBold
          col='#F03030'
        >
          {dMoment(reportItem?.violationDate).format('MMM DD ddd')}
        </Typography>
        <XStack ai='center' gap='$4'>
          <Typography size='$12' semiBold color='#3F3F3F'>
            {reportItem?.status === 'H'
              ? t('services.holiday')
              : t('services.restDay')}
          </Typography>
          <Typography size='$12' color='#3F3F3F'>
            -
          </Typography>
          <Typography size='$12' color='#3F3F3F'>
            {reportItem?.status === 'H'
              ? i18n.language === 'ar'
                ? reportItem?.holidayArabicName
                : reportItem?.holidayName
              : t('services.officialDay')}
          </Typography>
        </XStack>
      </XStack>
    );
  }

  return (
    <XStack
      gap='$10'
      py='$20'
      ai='center'
      px='$7'
      jc='space-between'
      {...ContainerProps}
    >
      <YStack bg='white' px='$16' py='$13' br='$2' gap='$4' ai='center'>
        <Typography size='$12' medium col={'#6B6B6B'}>
          {dMoment(reportItem?.violationDate).format('MMM')}
        </Typography>
        <Typography size='$16' semiBold col='#121212'>
          {dMoment(reportItem?.violationDate).format('DD')}
        </Typography>
        <Typography size='$12' medium col={'#6B6B6B'}>
          {dMoment(reportItem?.violationDate).format('ddd')}
        </Typography>
      </YStack>
      <XStack ai='center' f={1}>
        <YStack f={1} ai='center' gap='$4' $lgMobiles={{ gap: '$5' }}>
          <OutlineNoteCheck />
          <Typography size='$12' $lgMobiles={{ fontSize: '$14' }} medium>
            {reportItem?.inTime
              ? dMoment(reportItem?.inTime).format('HH:mm')
              : '--:--'}
          </Typography>
          <Typography
            size='$10'
            $lgMobiles={{ fontSize: '$12' }}
            fontWeight={400}
            col={'#6B6B6B'}
          >
            {t('services.firstIn')}
          </Typography>
        </YStack>
        <YStack f={1} ai='center' gap='$4' $lgMobiles={{ gap: '$5' }}>
          <OutlineNoteDelete />
          <Typography size='$10' $lgMobiles={{ fontSize: '$12' }} medium>
            {reportItem?.outTime
              ? dMoment(reportItem?.outTime).format('HH:mm')
              : '--:--'}
          </Typography>
          <Typography
            size='$10'
            $lgMobiles={{ fontSize: '$12' }}
            fontWeight={400}
            col={'#6B6B6B'}
          >
            {t('services.lastOut')}
          </Typography>
        </YStack>
        <YStack f={1} ai='center' gap='$4' $lgMobiles={{ gap: '$5' }}>
          <OutlineNoteChecked />
          <Typography size='$10' $lgMobiles={{ fontSize: '$12' }} medium>
            {reportItem?.duration
              ? dMoment(reportItem?.duration).format('HH:mm')
              : '--:--'}
          </Typography>
          <Typography
            size='$10'
            $lgMobiles={{ fontSize: '$12' }}
            fontWeight={400}
            col={'#6B6B6B'}
          >
            {t('services.duration')}
          </Typography>
        </YStack>
      </XStack>
      <YStack minWidth='$70' ai='center' gap='$4' $lgMobiles={{ gap: '$5' }}>
        <YStack
          maxWidth='$70'
          ai='center'
          bg={getTagBg(reportItem?.status)}
          borderColor={getTagBTC(reportItem?.status)}
          br='$2'
          bw='$1'
          px='$9'
          py='$5'
          gap='$6'
        >
          <Typography
            size='$9'
            medium
            color={getTagBTC(reportItem?.status)}
            numberOfLines={6}
          >
            {getTagStatus(reportItem?.status)}
          </Typography>
        </YStack>
      </YStack>
    </XStack>
  );
};

export default DefaultReportItem;

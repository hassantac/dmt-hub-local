import { router } from 'expo-router';
import moment from 'moment';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { XStack, XStackProps, YStack } from 'tamagui';
import { IAddManualFormType } from 'types & schemas/addManual/addManual.types';
import { ITaAttendanceViolationType } from 'types & schemas/attendance.types';
import { IRequestPermissionFormType } from 'types & schemas/requestPermission/requestPermission.types';
import Button from 'ui/button';
import LanguageContentSwitcher from 'ui/general/LanguageContentSwitcher';
import Typography, { TypographyText } from 'ui/typography';
import dMoment from 'utils/dMoment.utils';

interface IPropsType {
  ContainerProps?: XStackProps;
  violationItem: ITaAttendanceViolationType;
}

const DefaultAttendanceViolationItem: FC<IPropsType> = ({
  ContainerProps = {},
  violationItem,
}) => {
  const [t] = useTranslation();
  const getTagStatus = (
    status?: ITaAttendanceViolationType['type']
  ): string => {
    if (!status) {
      return '';
    }

    return status === 'A'
      ? t('services.absent')
      : status === 'L'
      ? t('services.leaveApplied')
      : status === 'P'
      ? t('services.permission')
      : status === 'D'
      ? t('services.delay')
      : status === 'E'
      ? t('services.earlyOut')
      : status === 'T'
      ? t('services.lostTime')
      : t('services.violation');
  };

  const getTagBg = (status?: ITaAttendanceViolationType['type']): string => {
    if (!status) {
      return '';
    }

    return status === 'A'
      ? '#FFFBF0'
      : status === 'L'
      ? '#F6FFFF'
      : status === 'P'
      ? '#F5FFF8'
      : '#FFF3EF';
  };

  const getTagBTC = (status?: ITaAttendanceViolationType['type']): string => {
    if (!status) {
      return '';
    }

    return status === 'A'
      ? '#CB7A00'
      : status === 'L'
      ? '#C6F8F8'
      : status === 'P'
      ? '#0BB645'
      : '#D51414';
  };

  return (
    <XStack
      gap='$13'
      pt='$22'
      pb='$20'
      ai='center'
      bg='#F8F8F8'
      br='$2'
      mb='$16'
      px='$16'
      {...ContainerProps}
    >
      <YStack gap='$3' f={1}>
        <XStack w='100%' jc='space-between' ai='center'>
          <Typography size='$14' medium>
            {dMoment(violationItem?.violationDate, 'DD/MM/YYYY').format(
              'dddd MMM DD,YYYY'
            )}
          </Typography>
          <XStack
            ai='center'
            jc='center'
            bg={getTagBg(violationItem?.type)}
            borderColor={getTagBTC(violationItem?.type)}
            br='$2'
            bw='$1'
            px='$10'
            py='$5'
          >
            <Typography size='$12' medium col={getTagBTC(violationItem?.type)}>
              {getTagStatus(violationItem?.type)}
            </Typography>
          </XStack>
        </XStack>
        <XStack ai='center' w='100%'>
          {violationItem?.permStart ? (
            <YStack gap='$5' f={1} px='$10' py='$11' ai='center' jc='center'>
              <TypographyText
                $lgMobiles={{ fontSize: '$11' }}
                fontSize='$10'
                medium
                col='#8C8C8C'
                mb='$7'
                numberOfLines={1}
              >
                {t('services.startTime')}
              </TypographyText>
              <TypographyText
                $lgMobiles={{ fontSize: '$16' }}
                fontSize='$13'
                semiBold
                numberOfLines={1}
              >
                {violationItem?.permStart
                  ? dMoment(violationItem?.permStart).format('HH:mm')
                  : '-- --'}
              </TypographyText>
            </YStack>
          ) : null}
          {violationItem?.permEnd ? (
            <YStack gap='$5' f={1} px='$10' py='$11' ai='center' jc='center'>
              <TypographyText
                $lgMobiles={{ fontSize: '$11' }}
                fontSize='$10'
                medium
                col='#8C8C8C'
                mb='$7'
                numberOfLines={1}
              >
                {t('services.endTime')}
              </TypographyText>
              <TypographyText
                $lgMobiles={{ fontSize: '$16' }}
                fontSize='$13'
                semiBold
                numberOfLines={1}
              >
                {violationItem?.permEnd
                  ? dMoment(violationItem?.permEnd).format('HH:mm')
                  : '-- --'}
              </TypographyText>
            </YStack>
          ) : null}
          {violationItem?.duration ? (
            <YStack gap='$5' f={1} px='$10' py='$11' ai='center' jc='center'>
              <TypographyText
                $lgMobiles={{ fontSize: '$11' }}
                fontSize='$10'
                medium
                col='#8C8C8C'
                mb='$7'
                numberOfLines={1}
              >
                {t('inbox.duration')}
              </TypographyText>
              <TypographyText
                $lgMobiles={{ fontSize: '$16' }}
                fontSize='$13'
                semiBold
                numberOfLines={1}
              >
                {violationItem?.duration ?? '-- --'}
              </TypographyText>
            </YStack>
          ) : null}
        </XStack>
        {violationItem?.permissionId === 0 ? (
          <XStack mt='$24' gap='$11'>
            <XStack f={1}>
              <Button
                opacity={violationItem?.manualApplicable ? 1 : 0}
                disabled={!violationItem?.manualApplicable}
                size='small'
                fullWidth
                onPress={() => {
                  const data: Partial<IAddManualFormType> = {
                    entryDate: moment(
                      violationItem?.violationDate,
                      'DD/MM/YYYY'
                    ).format('YYYY-MM-DDTHH:mm:ss.SSSZ'),
                    entryTime: violationItem?.permStart
                      ? moment(violationItem?.permStart).format(
                          'YYYY-MM-DDTHH:mm:ss.SSSZ'
                        )
                      : '',
                    remarks: violationItem?.remark || '',
                  };
                  router.navigate({
                    pathname: '/private/services/manualRequest',
                    params: { data: JSON.stringify(data) },
                  });
                }}
              >
                {t('services.addManual')}
              </Button>
            </XStack>
            <XStack f={1}>
              <Button
                opacity={violationItem?.permissionApplicable ? 1 : 0}
                disabled={!violationItem?.permissionApplicable}
                size='small'
                fullWidth
                variant='success'
                onPress={() => {
                  const data: Partial<IRequestPermissionFormType> = {
                    permDate: moment(
                      violationItem?.violationDate,
                      'DD/MM/YYYY'
                    ).format('YYYY-MM-DDTHH:mm:ss.SSSZ'),
                    fromTime: violationItem?.permStart
                      ? moment(violationItem?.permStart).format(
                          'YYYY-MM-DDTHH:mm:ss.SSSZ'
                        )
                      : '',
                    toTime: violationItem?.permEnd
                      ? moment(violationItem?.permEnd).format(
                          'YYYY-MM-DDTHH:mm:ss.SSSZ'
                        )
                      : '',
                    remark: violationItem?.remark || '',
                  };
                  router.navigate({
                    pathname: '/private/services/requestPermission',
                    params: { data: JSON.stringify(data) },
                  });
                }}
              >
                {t('services.applyPermission')}
              </Button>
            </XStack>
          </XStack>
        ) : (
          <YStack mt='$8'>
            <Typography size='$12' semiBold mb='$4'>
              <LanguageContentSwitcher
                titleAr={violationItem?.permTypeAr}
                titleEn={violationItem?.permTypeEn}
              />
            </Typography>
            <Typography size='$11' col='#6B6B6B'>
              <LanguageContentSwitcher
                titleAr={violationItem?.descriptionAr}
                titleEn={violationItem?.descriptionEn}
              />
            </Typography>
          </YStack>
        )}
      </YStack>
    </XStack>
  );
};

export default DefaultAttendanceViolationItem;

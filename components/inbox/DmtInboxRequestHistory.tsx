import { ShowLessIconSvg, ShowMoreIconSvg } from 'assets/icons';
import { find } from 'lodash';
import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView } from 'react-native';
import { XStack, YStack, Circle, YStackProps, Stack } from 'tamagui';
import { IDmtInboxDetailType } from 'types & schemas/inbox/inbox.types';
import LanguageContentSwitcher from 'ui/general/LanguageContentSwitcher';
import Typography from 'ui/typography';
import dMoment from 'utils/dMoment.utils';
import { getNameColorSync } from 'utils/getNameInitials';

interface IPropsType {
  ContainerProps?: YStackProps;
  history: IDmtInboxDetailType['historyLogs'];
}

const DmtInboxRequestHistory: FC<IPropsType> = ({
  history = [],
  ContainerProps = {},
}) => {
  const { t } = useTranslation();

  const [open, setOpen] = useState(false);

  const newFields = open ? history : history?.slice(0, 3);

  const renderTag = (
    actionType: string,
    actionNameEn: string,
    actionNameAr?: string
  ) => {
    return (
      <XStack
        ai='center'
        jc='center'
        py='$3'
        px='$10'
        bw='$1'
        br='$2'
        boc={
          find(dmtInboxActionArrayWithColor, { action: actionType })
            ?.mainColor ?? 'transparent'
        }
        bg={
          find(dmtInboxActionArrayWithColor, { action: actionType })
            ?.tagBgColor ?? 'transparent'
        }
      >
        <Typography
          size='$12'
          lh='$12'
          p='$0'
          medium
          color={
            find(dmtInboxActionArrayWithColor, { action: actionType })
              ?.mainColor ?? 'white'
          }
        >
          <LanguageContentSwitcher
            titleEn={actionNameEn}
            titleAr={actionNameAr}
          />
        </Typography>
      </XStack>
    );
  };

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
          const { initials, color } = getNameColorSync(val?.user?.userNameEn);
          return (
            <XStack key={val.logId} gap='$6'>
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
              <YStack f={1} pb='$25'>
                <Typography size='$12' mb='$3' col='#00A2A0'>
                  {val.actionDate
                    ? dMoment(val.actionDate).format('DD/MM/YY - HH:mm')
                    : '-- -- --'}
                </Typography>
                <Typography size='$14' medium color='#292929' mb='$3'>
                  <LanguageContentSwitcher
                    titleEn={val.user?.userNameEn}
                    titleAr={val.user?.userNameAr}
                  />
                </Typography>
                <Typography size='$14' color='#1F1F1F' mb='$9'>
                  <LanguageContentSwitcher
                    titleEn={val.step?.stepNameEn}
                    titleAr={val.step?.stepNameAr}
                  />
                </Typography>
                <XStack ai='center' jc='flex-start'>
                  {renderTag(
                    val.action?.actionType,
                    val.action?.actionNameEn,
                    val.action?.actionNameAr
                  )}
                </XStack>
                {val.remarksEn || val.remarksAr ? (
                  <YStack f={1} pt='$14'>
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
                          <LanguageContentSwitcher
                            titleEn={val.remarksEn}
                            titleAr={val.remarksAr}
                          />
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

export default DmtInboxRequestHistory;

export const dmtInboxActionArrayWithColor = [
  {
    action: 'Reject',
    mainColor: '#E52323',
    tagBgColor: '#FFF0F0',
    btnTextColor: '#fff',
  },
  {
    action: 'Submit',
    mainColor: '#005DD2',
    tagBgColor: '#EBF4FF',
    btnTextColor: '#fff',
  },
  {
    action: 'Close',
    mainColor: '#E7E7E7',
    tagBgColor: '#F7F7F7',
    btnTextColor: '#1F1F1F',
  },
  {
    action: 'Save',
    mainColor: '#00B655',
    tagBgColor: '#EDFFF5',
    btnTextColor: '#fff',
  },
  {
    action: 'Print',
    mainColor: '#007EDF',
    tagBgColor: '#EBF6FF',
    btnTextColor: '#fff',
  },
  {
    action: 'Assign',
    mainColor: '#002EA2',
    tagBgColor: '#F2F5FF',
    btnTextColor: '#fff',
  },
  {
    action: 'Return',
    mainColor: '#CD9300',
    tagBgColor: '#FFF9EA',
    btnTextColor: '#fff',
  },
  {
    action: 'Hold',
    mainColor: '#A20023',
    tagBgColor: '#FFF6F8',
    btnTextColor: '#fff',
  },
  {
    action: 'Transfer',
    mainColor: '#A20092',
    tagBgColor: '#FFF3FE',
    btnTextColor: '#fff',
  },
  {
    action: 'Execute',
    mainColor: '#008080',
    tagBgColor: '#E3FFFF',
    btnTextColor: '#fff',
  },
  {
    action: 'Approve',
    mainColor: '#00A24C',
    tagBgColor: '#EDFFF5',
    btnTextColor: '#fff',
  },
];

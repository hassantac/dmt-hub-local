import {
  ChevronDownIconSvg,
  FeCheckIconSvg,
  UPChevronIconSVG,
} from 'assets/icons';
import { orderBy } from 'lodash';
import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { XStack, YStack, Circle, YStackProps, Square, Stack } from 'tamagui';
import { IDmtInboxDetailType } from 'types & schemas/inbox/inbox.types';
import LanguageContentSwitcher from 'ui/general/LanguageContentSwitcher';
import Typography from 'ui/typography';

interface IPropsType {
  ContainerProps?: YStackProps;
  workflows: IDmtInboxDetailType['workflowSteps'];
}

const DmtInboxWorkflow: FC<IPropsType> = ({
  workflows,
  ContainerProps = {},
}) => {
  const { t } = useTranslation();

  const [open, setOpen] = useState(false);

  return (
    <YStack
      f={1}
      bg='#F8F8F8'
      br='$3'
      py='$24'
      px='$16'
      mb='$16'
      onPress={() => {
        setOpen(!open);
      }}
      {...ContainerProps}
    >
      <XStack w='100%' ai='center' jc='space-between' mb='$16'>
        <Typography size={'$14'} medium col='#000'>
          {t('inbox.workFlow')}
        </Typography>
        {open ? (
          <Square size='$24'>
            <UPChevronIconSVG />
          </Square>
        ) : (
          <Square size='$24'>
            <ChevronDownIconSvg />
          </Square>
        )}
      </XStack>
      <YStack f={1}>
        {orderBy(workflows, ['stepOrder'], ['asc'])?.map((val, idx) => (
          <YStack
            key={val.stepId}
            display={
              val.isCurrentStep && !open ? 'flex' : open ? 'flex' : 'none'
            }
          >
            {idx !== 0 && open ? (
              <Stack h='$20' px='$9'>
                <Stack
                  w='$1'
                  bg={
                    val.isCurrentStep
                      ? '#D8D8D8'
                      : val.isCompleted
                      ? '#00A24C'
                      : '#D8D8D8'
                  }
                  h='100%'
                />
              </Stack>
            ) : null}
            <XStack h='$20' ai='center' gap='$10'>
              <Circle
                size='$18'
                bw='$1'
                boc={
                  val.isCurrentStep
                    ? '#D59500'
                    : val.isCompleted
                    ? '#00A24C'
                    : '#D8D8D8'
                }
                ai='center'
                jc='center'
                bg={
                  val.isCurrentStep
                    ? 'transparent'
                    : val.isCompleted
                    ? '#00A24C'
                    : 'transparent'
                }
              >
                {val.isCurrentStep ? (
                  <></>
                ) : val.isCompleted ? (
                  <FeCheckIconSvg />
                ) : (
                  <></>
                )}
              </Circle>
              <Typography
                size='$14'
                medium
                col={
                  val.isCurrentStep
                    ? '#D59500'
                    : val.isCompleted
                    ? '#00A24C'
                    : '#6B6B6B'
                }
                numberOfLines={1}
              >
                <LanguageContentSwitcher
                  titleEn={val.stepNameEn}
                  titleAr={val.stepNameAr}
                />
              </Typography>
            </XStack>
          </YStack>
        ))}
      </YStack>
    </YStack>
  );
};

export default DmtInboxWorkflow;

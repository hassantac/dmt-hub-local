import { ArrowRightIconSvg, DiscountIconSvg, LinkIconSvg } from 'assets/icons';
import { router } from 'expo-router';
import { FC } from 'react';
import { Image, XStack, YStack, YStackProps } from 'tamagui';
import Button from 'ui/button';
import Typography from 'ui/typography';
import i18n from 'utils/i18n';
import { useTranslation } from 'react-i18next';
import { IApplicableHomeWidgetType } from 'types & schemas/common.types';
import { includes } from 'lodash';
import { useTodoListCounts } from 'hooks/useTodoListCounts';

type IPropsType = {
  ContainerProps?: YStackProps;
  availableWidgets?: IApplicableHomeWidgetType['widgetCode'][];
};

const MyWidgets: FC<IPropsType> = ({
  ContainerProps = {},
  availableWidgets = [],
}) => {
  const [t] = useTranslation();
  const { totalCounts } = useTodoListCounts();

  if (
    !includes(availableWidgets, 'TODO_LIST') &&
    !includes(availableWidgets, 'DISCOUNTS') &&
    !includes(availableWidgets, 'LINKS')
  ) {
    return <></>;
  }

  return (
    <YStack {...ContainerProps}>
      <YStack ai={'flex-start'}>
        <Typography size='$18' semiBold mb='$16'>
          {t('home.myWidgets')}
        </Typography>
      </YStack>
      {includes(availableWidgets, 'TODO_LIST') && (
        <YStack f={1} h='$166' pos='relative' br='$4' mb='$17'>
          <Image
            br='$4'
            source={require('assets/images/todo-list.png')}
            pos='absolute'
            top='$0'
            b='$0'
            l='$0'
            r='$0'
            w='100%'
            h='100%'
            scaleX={i18n.language === 'ar' ? -1 : 1}
          />
          <YStack h='100%' w='100%' p='$24' ai={'flex-start'}>
            <XStack ai={'center'} gap='$5' mb='$3'>
              <Typography size='$22' semiBold col='white'>
                {t('home.toDoList')}
              </Typography>
              <XStack
                minWidth='$20'
                minHeight='$20'
                p='$4'
                br='$13'
                ai='center'
                jc='center'
                aspectRatio={1}
                zi='$1'
                bg='#FF0A0A'
              >
                <Typography size='$11' semiBold color='#fff'>
                  {totalCounts || 0}
                </Typography>
              </XStack>
            </XStack>
            <Typography
              size='$14'
              medium
              col='#DCE7FF'
              mb='$14'
              maxWidth='$213'
            >
              {t('home.todoDescription')}
            </Typography>

            <Button
              w='$98'
              size='small'
              onPress={() => router.navigate('/private/todo')}
            >
              {t('home.writeHere')}
            </Button>
          </YStack>
        </YStack>
      )}

      <XStack
        ai='center'
        gap='$17'
        mb={
          includes(availableWidgets, 'DISCOUNTS') ||
          includes(availableWidgets, 'LINKS')
            ? '$17'
            : '$0'
        }
      >
        {includes(availableWidgets, 'DISCOUNTS') && (
          <YStack
            f={1}
            h='$131'
            br='$3'
            p='$16'
            pos='relative'
            ai={'flex-start'}
            onPress={() => router.navigate('/private/discount')}
          >
            <XStack pos='absolute' top='$0' b='$0' l='$0' r='$0'>
              <Image
                br='$3'
                source={require('assets/images/discount-widget.png')}
                w='100%'
                h='100%'
                scaleX={i18n.language === 'ar' ? -1 : 1}
              />
            </XStack>

            <DiscountIconSvg />
            <Typography size='$20' semiBold col='white' mt='$8' mb='$4'>
              {t('home.offers')}
            </Typography>
            <XStack ai='center' gap='$2'>
              <Typography size='$14' medium col='white'>
                {t('home.clickHere')}
              </Typography>
              <ArrowRightIconSvg />
            </XStack>
          </YStack>
        )}
        {includes(availableWidgets, 'LINKS') && (
          <YStack
            f={1}
            h='$131'
            br='$3'
            p='$16'
            pos='relative'
            ai={'flex-start'}
            onPress={() => router.navigate('/private/links')}
          >
            <XStack pos='absolute' top='$0' b='$0' l='$0' r='$0'>
              <Image
                br='$3'
                source={require('assets/images/links-widget.png')}
                w='100%'
                h='100%'
                scaleX={i18n.language === 'ar' ? -1 : 1}
              />
            </XStack>
            <LinkIconSvg />
            <Typography size='$20' semiBold col='white' mt='$8' mb='$4'>
              {t('home.links')}
            </Typography>
            <XStack ai='center' gap='$2'>
              <Typography size='$14' medium col='white'>
                {t('home.clickHere')}
              </Typography>
              <ArrowRightIconSvg />
            </XStack>
          </YStack>
        )}
      </XStack>
    </YStack>
  );
};

export default MyWidgets;

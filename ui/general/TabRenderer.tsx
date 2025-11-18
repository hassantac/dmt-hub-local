import { TabSelectIconSvg } from 'assets/icons';
import { FC } from 'react';
import { XStack, XStackProps, YStack, YStackProps } from 'tamagui';
import Typography, { TypographyProps } from 'ui/typography';

export type ITab = {
  id: number | string;
  name: string;
};

interface IPropsType {
  activeTab?: string | number;
  onChangeTab?: (tabId: string | number) => void;
  tabs: ITab[];
  tabsContainerProps?: YStackProps;
  tabsPillContainerProps?: XStackProps;
  titleProps?: TypographyProps;
  variant?: 'simple' | 'button';
}

const TabRenderer: FC<IPropsType> = ({
  activeTab = '',
  onChangeTab = () => {},
  tabs = [],
  tabsContainerProps = {},
  tabsPillContainerProps = {},
  titleProps = {},
  variant = 'simple',
}) => {
  return (
    <>
      <YStack w='100%' pt='$6' px='$16' bg='#fff' {...tabsContainerProps}>
        <XStack
          w='100%'
          br='$13'
          gap='$32'
          jc='center'
          {...tabsPillContainerProps}
        >
          <>
            {variant === 'button' ? (
              <XStack f={1} ai='center' bg='#F7F7F7' br='$2'>
                {tabs.map(val => (
                  <XStack
                    f={1}
                    key={val.id}
                    br='$2'
                    ai='center'
                    jc='center'
                    gap='$6'
                    p='$12'
                    bg={val.id === activeTab ? '#00A2A0' : '#F7F7F7'}
                    onPress={() => onChangeTab(val.id)}
                  >
                    {val.id === activeTab && <TabSelectIconSvg />}
                    <Typography
                      size='$14'
                      medium={val.id === activeTab}
                      col={val.id === activeTab ? '#fff' : '#636363'}
                      {...titleProps}
                    >
                      {val.name}
                    </Typography>
                  </XStack>
                ))}
              </XStack>
            ) : (
              <>
                {tabs.map(val => (
                  <YStack
                    key={val.id}
                    br='$13'
                    ai='center'
                    jc='center'
                    gap='$8'
                    onPress={() => onChangeTab(val.id)}
                  >
                    <Typography
                      size='$14'
                      medium={val.id === activeTab}
                      col={val.id === activeTab ? '$primary' : '#636363'}
                      {...titleProps}
                    >
                      {val.name}
                    </Typography>
                    <XStack
                      h='$4'
                      w='$60'
                      br='$4'
                      bg={val.id === activeTab ? '$primary' : 'transparent'}
                    />
                  </YStack>
                ))}
              </>
            )}
          </>
        </XStack>
      </YStack>
    </>
  );
};

export default TabRenderer;

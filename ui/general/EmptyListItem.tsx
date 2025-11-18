import { EmptyListIconSvg } from 'assets/icons';
import { FC, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { XStack, YStack, YStackProps } from 'tamagui';
import DefaultSpinner, { ISpinnerPropsType } from 'ui/spinner/DefaultSpinner';
import Typography from 'ui/typography';

interface IPropsType {
  LoadingSkeletons?: ReactNode;
  title?: string;
  isLoading?: boolean;
  ContainerProps?: YStackProps;
  SpinnerProps?: ISpinnerPropsType;
}

const EmptyListItem: FC<IPropsType> = ({
  LoadingSkeletons,
  ContainerProps = {},
  SpinnerProps = {},
  title = 'No Data',
  isLoading = false,
}) => {
  const [t] = useTranslation();
  return (
    <YStack f={1} w='100%' h='100%' ai='center' jc='center' {...ContainerProps}>
      {isLoading ? (
        <>
          {!!LoadingSkeletons ? (
            LoadingSkeletons
          ) : (
            <DefaultSpinner {...SpinnerProps} />
          )}
        </>
      ) : (
        <>
          <XStack ai='center' jc='center' mb='$16'>
            <EmptyListIconSvg />
          </XStack>
          <Typography size='$16' medium col='$gray/600'>
            {t(title)}
          </Typography>
        </>
      )}
    </YStack>
  );
};

export default EmptyListItem;

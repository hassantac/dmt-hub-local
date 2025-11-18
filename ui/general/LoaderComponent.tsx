import { EmptyListIconSvg } from 'assets/icons';
import { FC, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { XStack, YStack } from 'tamagui';
import DefaultSpinner, { ISpinnerPropsType } from 'ui/spinner/DefaultSpinner';
import Typography from 'ui/typography';

interface IPropsType {
  children: ReactNode;
  LoadingSkeletons?: ReactNode;
  errorMessage?: string;
  isLoading?: boolean;
  hasData?: boolean;
  SpinnerProps?: ISpinnerPropsType;
}

const LoaderComponent: FC<IPropsType> = ({
  SpinnerProps = {},
  errorMessage = 'login.somethingWentWrong',
  isLoading = false,
  hasData = false,
  children,
  LoadingSkeletons,
}) => {
  const [t] = useTranslation();
  if (isLoading) {
    return (
      <>
        {!!LoadingSkeletons ? (
          LoadingSkeletons
        ) : (
          <DefaultSpinner size={40} {...SpinnerProps} />
        )}
      </>
    );
  }

  if (!hasData) {
    return (
      <YStack f={1} flexGrow={1} w='100%' h='100%' ai='center' jc='center'>
        <XStack ai='center' jc='center' mb='$16'>
          <EmptyListIconSvg />
        </XStack>
        <Typography size='$16' medium col='$gray/600'>
          {t(errorMessage)}
        </Typography>
      </YStack>
    );
  }

  return children;
};

export default LoaderComponent;

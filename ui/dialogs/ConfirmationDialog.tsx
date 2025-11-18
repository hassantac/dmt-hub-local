import { NotificationIconSvg } from 'assets/icons';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog, YStack } from 'tamagui';
import Button from 'ui/button';
import Typography from 'ui/typography';

interface IPropsType {
  open: boolean;
  handleCancel: VoidFunction;
  handleSuccess: VoidFunction;
  isLoading?: boolean;
  title?: string;
  description?: string;
}

const ConfirmationDialog: FC<IPropsType> = ({
  open,
  handleCancel,
  handleSuccess,
  isLoading,
  title,
  description,
}) => {
  const [t] = useTranslation();
  const newTitle = title ?? t('common.areYouSure');
  return (
    <Dialog open={open}>
      <Dialog.Portal zi='$4'>
        <Dialog.Overlay backgroundColor={'rgba(0,0,0,0.5)'} />
        <Dialog.Content w='100%' p='$0' m='$0' px='$24'>
          <YStack p='$40' ai='center' jc='center' br='$5' bg='white'>
            <NotificationIconSvg />
            <Typography mt='$16' size='$20' semiBold>
              {newTitle}
            </Typography>
            <Typography maxWidth='$212' ta='center' mt='$8' size='$14'>
              {description ?? ''}
            </Typography>
            <Button
              isLoading={isLoading}
              mt='$16'
              h='$32'
              px='$24'
              variant='primary'
              onPress={handleSuccess}
            >
              {t('common.yes')}
            </Button>
            <Button
              disabled={isLoading}
              mt='$16'
              h='$32'
              px='$24'
              variant='outlinedPrimary'
              onPress={handleCancel}
            >
              {t('common.no')}
            </Button>
          </YStack>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog>
  );
};

export default ConfirmationDialog;

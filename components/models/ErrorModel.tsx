import { useQueryClient } from '@tanstack/react-query';
import { NotificationIconSvg } from 'assets/icons';
import { useTranslation } from 'react-i18next';
import useDialogState from 'states/dialog.state';
import useGlobalState from 'states/global.state';
import { Dialog, YStack } from 'tamagui';
import Button from 'ui/button';
import Typography from 'ui/typography';
import { removeSession } from 'utils/session';

const ErrorModel = () => {
  const queryClient = useQueryClient();
  const { clearUserData } = useGlobalState();
  const { errorDialog, setErrorDialog } = useDialogState();

  const logoutUser = () => {
    queryClient.clear();
    clearUserData();
    removeSession();
  };
  const [t] = useTranslation();

  return (
    <Dialog open={errorDialog.open}>
      <Dialog.Portal zi='$5'>
        <Dialog.Overlay backgroundColor={'rgba(0,0,0,0.5)'} />
        <Dialog.Content w='100%' p='$0' m='$0' px='$24'>
          <YStack p='$40' ai='center' jc='center' br='$5' bg='white'>
            <NotificationIconSvg />
            <Typography mt='$16' size='$20' semiBold>
              {errorDialog.title ?? t('services.error')}
            </Typography>
            <Typography maxWidth='$212' ta='center' mt='$8' size='$14'>
              {errorDialog.message}
            </Typography>
            <Button
              onPress={() => {
                if (errorDialog?.authError) {
                  logoutUser();
                }
                if (!!errorDialog?.retryFunc) {
                  errorDialog.retryFunc();
                  setTimeout(() => {
                    setErrorDialog({ open: false, message: '' });
                  }, 100);
                } else {
                  setErrorDialog({ open: false, message: '' });
                }
              }}
              mt='$16'
              h='$32'
              px='$24'
              bg='#DC3545'
            >
              {errorDialog?.authError
                ? t('services.loginAgain')
                : errorDialog?.btnText || t('services.tryAgain')}
            </Button>
          </YStack>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog>
  );
};

export default ErrorModel;

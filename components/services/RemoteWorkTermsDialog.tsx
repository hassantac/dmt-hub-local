import { Adapt, Dialog, ScrollView, Sheet, YStack } from 'tamagui';
import Typography from 'ui/typography';
import Button from 'ui/button';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { screenHeight } from 'utils/screenDimensions';

interface IPropsType {
  open: boolean;
  handleClose: VoidFunction;
}

const RemoteWorkTermsDialog: FC<IPropsType> = ({
  open,
  handleClose = () => {},
}) => {
  const [t] = useTranslation();

  const terms = [
    'term1',
    'term2',
    'term3',
    'term4',
    'term5',
    'term6',
    'term7',
    'term8',
    'term9',
    'term10',
    'term11',
    'term12',
    'term13',
    'term14',
    'term15',
    'term16',
  ];

  return (
    <Dialog open={open} modal>
      <Adapt when='tablet' platform='web'>
        <Sheet zIndex={1000} modal dismissOnSnapToBottom>
          <Sheet.Frame padding='$4'>
            <Adapt.Contents />
          </Sheet.Frame>
          <Sheet.Overlay />
        </Sheet>
      </Adapt>
      <Dialog.Portal>
        <Dialog.Overlay
          key='overlay'
          backgroundColor='black'
          animation='quick'
          o={0.5}
          enterStyle={{ o: 0 }}
          exitStyle={{ o: 0 }}
        />

        <Dialog.Content bg='white' w='90%' py='$17' px='$20' key='content'>
          <YStack px='$4' pt='$8'>
            <Typography size='$16' semiBold mb='$17' col='black'>
              {t('services.termAndConditions')}
            </Typography>
          </YStack>
          <ScrollView
            maxHeight={screenHeight - 300}
            contentContainerStyle={{ px: '$4' }}
            showsVerticalScrollIndicator={false}
          >
            {terms.map(val => (
              <Typography key={val} size='$14' py='$8'>
                {t(`services.${val}`)}
              </Typography>
            ))}
          </ScrollView>
          <Button fullWidth onPress={handleClose}>
            {t('inbox.accept')}
          </Button>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog>
  );
};

export default RemoteWorkTermsDialog;

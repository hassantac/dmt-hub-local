import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { YStack } from 'tamagui';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { IGptTranslateFormType } from 'types & schemas/gpt/gpt.types';
import { gptTranslateSchema } from 'types & schemas/gpt/gpt.schemas';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import RHFTextArea from 'components/hook-form/RHFTextArea';
import RHFSelectField from 'components/hook-form/RHFSelectField';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import Button from 'ui/button';
import { router } from 'expo-router';
import AnimatedVisibilityStack from 'ui/general/AnimatedVisibilityStack';

const ChatbotTranslate = () => {
  const { top, bottom } = useSafeAreaInsets();
  const [t] = useTranslation();

  const methods = useForm<IGptTranslateFormType>({
    resolver: zodResolver(gptTranslateSchema),
    defaultValues: {
      message: '',
      language: 'English',
    },
  });

  const { handleSubmit } = methods;

  const onSubmit = async (data: IGptTranslateFormType) => {
    router.navigate({
      pathname: '/private/Chatbot/aiResponse',
      params: {
        message: data?.message,
        language: data?.language,
        screenFrom: 'translate',
      },
    });
  };

  return (
    <YStack f={1} pos='relative' pt={top} flexGrow={1} bg='white'>
      {/* <Image
        w={screenWidth}
        h={screenHeight}
        resizeMethod='auto'
        pos='absolute'
        t='$0'
        l='$0'
        b='$0'
        r='$0'
        src={require('assets/images/loginBg.png')}
      /> */}
      <PrimaryHeader
        hasBackBtn
        title={t('chatbot.translate')}
        bg='transparent'
        roundedBackBtn
      />
      <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
        <KeyboardAwareScrollView
          enableOnAndroid
          extraScrollHeight={20}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 16,
            paddingTop: 24,
          }}
          alwaysBounceVertical={false}
          keyboardShouldPersistTaps='handled'
        >
          <RHFTextArea
            name='message'
            label={t('chatbot.addYourText')}
            minHeight='$250'
            LabelProps={{ size: '$14', medium: false, color: '#7B7B7B' }}
            ContainerProps={{ mb: '$16' }}
          />
          <RHFSelectField
            name='language'
            label={t('chatbot.translateTo')}
            LabelProps={{ size: '$14', medium: false }}
            options={[
              {
                value: 'English',
                label: t('chatbot.english'),
              },
              {
                value: 'Arabic',
                label: t('chatbot.arabic'),
              },
            ]}
            optionWindowTitle={t('chatbot.translateTo')}
            ContainerProps={{ mb: '$16' }}
          />
          <AnimatedVisibilityStack
            visibleWith='keyboardVisible'
            ContainerProps={{
              pb: bottom,
            }}
          >
            <FormSubmitter>
              <Button fullWidth>{t('chatbot.generateNow')}</Button>
            </FormSubmitter>
          </AnimatedVisibilityStack>
        </KeyboardAwareScrollView>
        <AnimatedVisibilityStack
          visibleWith='keyboardHide'
          ContainerProps={{
            px: '$16',
            pb: bottom + 10,
          }}
        >
          <FormSubmitter>
            <Button fullWidth>{t('chatbot.generateNow')}</Button>
          </FormSubmitter>
        </AnimatedVisibilityStack>
      </FormProvider>
    </YStack>
  );
};

export default ChatbotTranslate;

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { YStack } from 'tamagui';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { IGptWithWithMeFormType } from 'types & schemas/gpt/gpt.types';
import { gptWriteWithMeSchema } from 'types & schemas/gpt/gpt.schemas';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import RHFTextArea from 'components/hook-form/RHFTextArea';
import useGptLookupValues from 'hooks/useGptLookupValues';
import RHFSelectField from 'components/hook-form/RHFSelectField';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import Button from 'ui/button';
import RHFTextfield from 'components/hook-form/RHFTextfield';
import { router } from 'expo-router';
import useDeepCompareEffect from 'hooks/useDeepCompareEffect';
import AnimatedVisibilityStack from 'ui/general/AnimatedVisibilityStack';
import { Keyboard } from 'react-native';

const ChatbotWrite = () => {
  const { top, bottom } = useSafeAreaInsets();
  const [t] = useTranslation();

  const { lookupValues: tonesList, isLoading: toneLoading } =
    useGptLookupValues({ lookupType: 'AI_TONE' });

  const methods = useForm<IGptWithWithMeFormType>({
    resolver: zodResolver(gptWriteWithMeSchema),
    defaultValues: {
      title: '',
      message: '',
      tone: '',
    },
  });

  const { handleSubmit, setValue } = methods;

  useDeepCompareEffect(() => {
    if (tonesList && tonesList?.length > 0) {
      setValue('tone', tonesList[0]?.value as string, { shouldDirty: true });
    }
  }, [tonesList]);

  const onSubmit = async (data: IGptWithWithMeFormType) => {
    router.navigate({
      pathname: '/private/Chatbot/aiResponse',
      params: {
        title: data?.title,
        message: data?.message,
        tone: data?.tone,
        screenFrom: 'write',
      },
    });
    Keyboard.dismiss();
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
        title={t('chatbot.withWithMe')}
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
          <RHFTextfield
            name='title'
            label={t('chatbot.writingTopic')}
            LabelProps={{ size: '$14', medium: false, color: '#7B7B7B' }}
            ContainerProps={{ mb: '$16' }}
          />
          <RHFTextArea
            name='message'
            label={t('chatbot.writingMoreDetail')}
            minHeight='$250'
            LabelProps={{ size: '$14', medium: false, color: '#7B7B7B' }}
            ContainerProps={{ mb: '$16' }}
          />
          <RHFSelectField
            name='tone'
            label={t('chatbot.toneLabel')}
            LabelProps={{ size: '$14', medium: false }}
            options={tonesList}
            optionWindowTitle={t('chatbot.toneLabel')}
            isLoading={toneLoading}
            ContainerProps={{ mb: '$16' }}
          />

          <AnimatedVisibilityStack
            visibleWith='keyboardVisible'
            ContainerProps={{
              mb: bottom,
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
            mb: bottom + 10,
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

export default ChatbotWrite;

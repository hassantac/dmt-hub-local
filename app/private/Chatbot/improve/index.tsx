import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { XStack, YStack } from 'tamagui';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { IGptImproveWritingFormType } from 'types & schemas/gpt/gpt.types';
import { gptImproveWritingSchema } from 'types & schemas/gpt/gpt.schemas';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import RHFTextArea from 'components/hook-form/RHFTextArea';
import useGptLookupValues from 'hooks/useGptLookupValues';
import RHFSelectField from 'components/hook-form/RHFSelectField';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import Button from 'ui/button';
import { router } from 'expo-router';
import useDeepCompareEffect from 'hooks/useDeepCompareEffect';
import { Keyboard } from 'react-native';
import AnimatedVisibilityStack from 'ui/general/AnimatedVisibilityStack';

const ChatbotImprove = () => {
  const { top, bottom } = useSafeAreaInsets();
  const [t] = useTranslation();

  const { lookupValues: improveTypesList, isLoading: improveTypeLoading } =
    useGptLookupValues({ lookupType: 'AI_IMPROVEMENT_TYPE' });
  const { lookupValues: tonesList, isLoading: toneLoading } =
    useGptLookupValues({ lookupType: 'AI_TONE' });

  const methods = useForm<IGptImproveWritingFormType>({
    resolver: zodResolver(gptImproveWritingSchema),
    defaultValues: {
      improve_type: '',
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

  useDeepCompareEffect(() => {
    if (improveTypesList && improveTypesList?.length > 0) {
      setValue('improve_type', improveTypesList[0]?.value as string, {
        shouldDirty: true,
      });
    }
  }, [improveTypesList]);

  const onSubmit = async (data: IGptImproveWritingFormType) => {
    router.navigate({
      pathname: '/private/Chatbot/aiResponse',
      params: {
        improve_type: data?.improve_type,
        message: data?.message,
        tone: data?.tone,
        screenFrom: 'improve',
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
        title={t('chatbot.improveWriting')}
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
            label={t('chatbot.writingMessageLabel')}
            minHeight='$250'
            LabelProps={{ size: '$14', medium: false, color: '#7B7B7B' }}
            ContainerProps={{ mb: '$16' }}
          />
          <RHFSelectField
            name='improve_type'
            label={t('chatbot.improveTypeLabel')}
            optionWindowTitle={t('chatbot.selectType')}
            LabelProps={{ size: '$14', medium: false }}
            options={improveTypesList}
            isLoading={improveTypeLoading}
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

export default ChatbotImprove;

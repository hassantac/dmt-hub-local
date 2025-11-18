import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image, ScrollView, XStack, YStack } from 'tamagui';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import { screenHeight, screenWidth } from 'utils/screenDimensions';
import { useTranslation } from 'react-i18next';
import { router, useLocalSearchParams } from 'expo-router';
import Typography from 'ui/typography';
import { I18nManager } from 'react-native';
import Markdown from 'react-native-markdown-display';
import useGptWebSocket from 'hooks/useGptWebSocket';
import { useEffect, useRef, useState } from 'react';
import * as Clipboard from 'expo-clipboard';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import { CopyIconSvg, EditIconSvg } from 'assets/icons';
import { Toast } from 'react-native-toast-notifications';

type IParamsType = {
  message: string;
  language?: string;
  title?: string;
  tone?: string;
  improve_type?: string;
  screenFrom?: 'write' | 'improve' | 'translate';
};

const AiResponse = () => {
  const { top, bottom } = useSafeAreaInsets();
  const [t] = useTranslation();
  const scrollRef = useRef(null);
  const timeRef = useRef(new Date().getTime());

  const [finalMessage, setFinalMessage] = useState('');

  const {
    message,
    language,
    title,
    tone,
    improve_type,
    screenFrom = 'write',
  } = useLocalSearchParams<IParamsType>();

  const {
    isConnected,
    message: aiMessage,
    isDone,
    isLoading,
    sendMessage,
    clearPrevState,
  } = useGptWebSocket({
    extendedUrl:
      screenFrom === 'translate'
        ? encodeURI(
            `/translate?language=${language}&user_id=${timeRef.current}`
          )
        : screenFrom === 'improve'
        ? encodeURI(
            `/improve?improve_type=${improve_type}&tone=${tone}&user_id=${timeRef.current}`
          )
        : encodeURI(
            `/write?tone=${tone}&title=${title}&user_id=${timeRef.current}`
          ),
  });

  useEffect(() => {
    if (isConnected && !!message) {
      sendMessage(message?.trim());
    }
  }, [isConnected, message]);

  useEffect(() => {
    if (isDone && aiMessage?.length > 0 && !isLoading) {
      setFinalMessage(aiMessage);
      clearPrevState();
    }
  }, [aiMessage, isDone, isLoading]);

  const markdownStyles = {
    view: {
      writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
    },
    body: {
      fontSize: 16,
      color: '#242424',
      writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
    },
    heading1: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#242424',
      writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
    },
    heading2: {
      fontSize: 20,
      fontWeight: 'bold',
      color: '#242424',
      writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
    },
  } as any;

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
        title={
          screenFrom === 'translate'
            ? t('chatbot.translate')
            : screenFrom === 'improve'
            ? t('chatbot.improveWriting')
            : t('chatbot.withWithMe')
        }
        bg='transparent'
        roundedBackBtn
      />
      <ScrollView
        ref={scrollRef}
        onContentSizeChange={() => {
          if (scrollRef.current) {
            (scrollRef.current as any).scrollToEnd({ animated: true });
          }
        }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          px: 16,
          pt: 24,
        }}
      >
        <YStack w='100%' mb='$23'>
          <XStack f={1} ai='center' jc='space-between' mb='$8'>
            <XStack f={1}>
              <Typography size='$14' color='#7B7B7B'>
                {t('chatbot.yourInstruction')}
              </Typography>
            </XStack>
            <XStack ai='center' gap='$10' onPress={() => router.back()}>
              <EditIconSvg />
              <Typography size='$14' color='$primary'>
                {t('chatbot.edit')}
              </Typography>
            </XStack>
          </XStack>
          <XStack py='$16' px='$12' br='$3' bw='$1' boc='#E8E8E8' bg='white'>
            <Typography size='$14' medium col='#000'>
              {title ?? improve_type ?? language ?? ''}
            </Typography>
          </XStack>
        </YStack>
        <YStack w='100%' mb={bottom}>
          <XStack f={1} ai='center' gap='$10' mb='$8'>
            <Typography size='$14' color='#7B7B7B'>
              {t('chatbot.aiResponse')}
            </Typography>
            {isLoading && <DefaultSpinner size={20} />}
          </XStack>
          <YStack
            py='$16'
            pb={!!finalMessage ? '$30' : '$16'}
            px='$12'
            br='$3'
            bw='$1'
            boc='#E8E8E8'
            bg='white'
            minHeight='$350'
            pos='relative'
          >
            {!!aiMessage ? (
              <Markdown mergeStyle={true} style={markdownStyles}>
                {aiMessage}
              </Markdown>
            ) : !!finalMessage ? (
              <Markdown mergeStyle={true} style={markdownStyles}>
                {finalMessage}
              </Markdown>
            ) : null}
            {!!finalMessage && (
              <XStack
                zi='$5'
                pos='absolute'
                b='$5'
                r='$5'
                w='$30'
                h='$30'
                ai='center'
                jc='center'
                onPress={async () => {
                  await Clipboard.setStringAsync(finalMessage);
                  Toast.show(t('chatbot.textCopied'), { type: 'success' });
                }}
              >
                <CopyIconSvg />
              </XStack>
            )}
          </YStack>
        </YStack>
      </ScrollView>
    </YStack>
  );
};

export default AiResponse;

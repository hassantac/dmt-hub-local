import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Circle, ScrollView, Square, XStack, YStack } from 'tamagui';
import Typography from 'ui/typography';
import Markdown from 'react-native-markdown-display';
import TextField from 'ui/forms/TextField';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import {
  DeleteTodoIconSvg,
  MicroPhoneIcon,
  MicToggleLanguageIcon,
  SendSvgIcon,
} from 'assets/icons';
import useGptWebSocket from 'hooks/useGptWebSocket';
import { Fragment, useEffect, useRef, useState } from 'react';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';
import { Toast } from 'react-native-toast-notifications';
import useTimer from 'hooks/useTimer';
import IconButton from 'ui/general/IconButton';
import { useAnimatedKeyboard, useAnimatedStyle } from 'react-native-reanimated';
import { AnimatedYStack } from 'components/AnimatedUIElements';
import { I18nManager, Keyboard, Vibration } from 'react-native';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'tamagui/linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SpinningImage from 'ui/general/SpinningImage';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import i18n from 'utils/i18n';
import { useLocalSearchParams } from 'expo-router';

type IHistoryType = {
  id: string;
  message: string;
  sentByMe: boolean;
};

const ChatbotChat = () => {
  const timeRef = useRef(new Date().getTime());
  const keyboard = useAnimatedKeyboard();
  const scrollRef = useRef(null);
  const { top, bottom } = useSafeAreaInsets();
  const { formatTime, startTimer, resetTimer } = useTimer();
  const [t] = useTranslation();
  const { chatText = '' } = useLocalSearchParams<{ chatText: string }>();

  const {
    isConnected,
    message,
    requestMessage,
    isDone,
    isLoading,
    serviceLoading,
    sendMessage,
    clearPrevState,
    reconnectGpt,
  } = useGptWebSocket({
    extendedUrl: encodeURI(`/ws_dmthub?user_id=${timeRef.current}`),
  });

  const [inputText, setInputText] = useState<string>('');
  const [history, setHistory] = useState<IHistoryType[]>([]);
  const [recognizing, setRecognizing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [micLanguage, setMicLanguage] = useState(
    i18n.language === 'ar' ? 'ar' : 'en'
  );

  const animatedStyles = useAnimatedStyle(() => {
    return {
      paddingBottom: Boolean(keyboard.height.value > bottom)
        ? keyboard.height.value
        : bottom,
    };
  }, []);

  useEffect(() => {
    (async function () {
      const savedMicLang = await AsyncStorage.getItem('micLanguage');
      if (!!savedMicLang) {
        setMicLanguage(savedMicLang);
      }
    })();
  }, []);

  useEffect(() => {
    if (isConnected && chatText.length > 0 && history.length === 0) {
      setHistory(prevState => [
        ...prevState,
        {
          id: `${prevState?.length + 1}`,
          message: chatText,
          sentByMe: true,
        },
      ]);
      sendMessage(chatText);
      setInputText('');
    }
  }, [isConnected, chatText, history]);

  const toggleMicLanguage = async () => {
    if (micLanguage === 'ar') {
      setMicLanguage('en');
      await AsyncStorage.setItem('micLanguage', 'en');
    } else if (micLanguage === 'en') {
      setMicLanguage('ar');
      await AsyncStorage.setItem('micLanguage', 'ar');
    }
  };

  useSpeechRecognitionEvent('start', () => {
    setRecognizing(true);
    startTimer();
  });
  useSpeechRecognitionEvent('end', () => {
    setRecognizing(false);
    resetTimer();
    setTranscript('');
  });
  useSpeechRecognitionEvent('result', event => {
    const newTranscript = event.results[0]?.transcript as string;
    setTranscript(newTranscript);
  });
  useSpeechRecognitionEvent('error', event => {
    Toast.show(event.message ?? '', { type: 'error' });
    console.log('error code:', event.error, 'error messsage:', event.message);
  });

  const handleSpeechStart = async () => {
    const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!result.granted) {
      console.warn('Permissions not granted', result);
      return;
    }
    const language =
      micLanguage === 'en'
        ? 'en-US'
        : micLanguage === 'ar'
        ? 'ar-SA'
        : i18n.language === 'ar'
        ? 'ar-SA'
        : 'en-US';

    ExpoSpeechRecognitionModule.start({
      lang: language,
      interimResults: true,
      maxAlternatives: 1,
      continuous: true,
      requiresOnDeviceRecognition: false,
      addsPunctuation: true,
      contextualStrings: ['Carlsen', 'Nepomniachtchi', 'Praggnanandhaa'],
    });
  };

  const handleDeleteSpeech = () => {
    ExpoSpeechRecognitionModule.stop();
  };

  const handleSendSpeech = () => {
    const newTranscript = transcript;
    ExpoSpeechRecognitionModule.stop();
    setTimeout(() => {
      onSendMessage(newTranscript);
    }, 300);
  };

  const onSendMessage = (text: string) => {
    const finalText = text.trim();
    if (!isConnected) {
      reconnectGpt();
      return;
    } else if (finalText.length === 0 || isLoading) {
      return;
    }
    setHistory(prevState => [
      ...prevState,
      {
        id: `${prevState?.length + 1}`,
        message: finalText,
        sentByMe: true,
      },
    ]);
    sendMessage(finalText);
    setInputText('');
    Keyboard.dismiss();
  };

  useEffect(() => {
    if (isDone && message?.length > 0 && !isLoading) {
      setHistory(prevState => [
        ...prevState,
        {
          id: `${prevState?.length + 1}`,
          message: message,
          sentByMe: false,
        },
      ]);
      clearPrevState();
    }
  }, [message, isDone, isLoading]);

  useEffect(() => {
    if (requestMessage?.length > 0) {
      setHistory(prevState => [
        ...prevState,
        {
          id: `${prevState?.length + 1}`,
          message: requestMessage,
          sentByMe: false,
        },
      ]);
    }
  }, [requestMessage]);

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
    <AnimatedYStack
      style={animatedStyles}
      f={1}
      pos='relative'
      pt={top}
      flexGrow={1}
      bg='white'
    >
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
        title={t('chatbot.dmtGPTChatbot')}
        bg='transparent'
        hasRightAction
        roundedBackBtn
        rightAction={
          <Circle
            size='$40'
            bg={micLanguage === 'en' ? '#00A2A0' : '#fff'}
            p='$2'
            onPress={toggleMicLanguage}
            disabled={recognizing}
          >
            <MicToggleLanguageIcon isForAr={micLanguage !== 'en'} />
          </Circle>
        }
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
        }}
        style={{ flex: 1, position: 'relative' }}
      >
        <YStack px='$16'>
          {/* <YStack
            ai={'center'}
            $lgMobiles={{ mt: '$32', mb: '$32' }}
            mt='$16'
            mb='$16'
          >
            <AvatarImage
              size='$128'
              $lgMobiles={{
                size: '$128',
              }}
              uri={require('assets/images/gpt-avatar.png')}
            />
          </YStack> */}
          <YStack ai='flex-start' my='$16' $lgMobiles={{ my: '$32' }}>
            {history?.map(val => (
              <Fragment key={val.id}>
                {val.sentByMe ? (
                  <XStack
                    f={1}
                    px='$14'
                    py='$16'
                    br='$6'
                    bbrr='$0'
                    mb='$20'
                    maxWidth='80%'
                    ml='auto'
                    overflow='hidden'
                  >
                    <LinearGradient
                      colors={['#00A2A0', '#017977']}
                      start={{ x: 0.5, y: 0 }}
                      end={{ x: 0.5, y: 1 }}
                      style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        top: 0,
                        bottom: 0,
                        borderRadius: 6,
                      }}
                    />
                    <Typography
                      size='$14'
                      color='#fff'
                      $lgMobiles={{
                        fontSize: 16,
                      }}
                    >
                      {val.message}
                    </Typography>
                  </XStack>
                ) : (
                  <YStack
                    px='$31'
                    py='$13'
                    br='$6'
                    maxWidth='80%'
                    bg='#fff'
                    mb='$20'
                    bblr='$0'
                    bw='$1'
                    boc='#DBDBDB59'
                  >
                    <Markdown mergeStyle={true} style={markdownStyles}>
                      {val.message}
                    </Markdown>
                  </YStack>
                )}
              </Fragment>
            ))}
            {message && (
              <YStack
                px='$31'
                py='$13'
                br='$6'
                maxWidth='80%'
                bg='#fff'
                mb='$20'
                bblr='$0'
                bw='$1'
                boc='#DBDBDB59'
              >
                <Markdown mergeStyle={true} style={markdownStyles}>
                  {message}
                </Markdown>
              </YStack>
            )}
            {transcript && (
              <XStack
                f={1}
                px='$14'
                py='$16'
                br='$6'
                bbrr='$0'
                mb='$20'
                maxWidth='80%'
                ml='auto'
                overflow='hidden'
              >
                <LinearGradient
                  colors={['#00A2A0', '#017977']}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: 0,
                    bottom: 0,
                    borderRadius: 6,
                  }}
                />
                <Typography
                  size='$14'
                  color='#fff'
                  $lgMobiles={{
                    fontSize: 16,
                  }}
                >
                  {transcript}
                </Typography>
              </XStack>
            )}
          </YStack>
        </YStack>
        {isLoading && (
          <XStack ai='center' jc='center' w='100%'>
            <XStack
              gap='$12'
              pos='relative'
              borderRadius={16}
              overflow='hidden'
              width='auto'
              height='auto'
            >
              <LinearGradient
                colors={['#00A2A0', '#DE4E06']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                width='100%'
                height='100%'
                borderRadius={16}
                position='absolute'
                zIndex={-1}
                top={0}
                left={0}
              />
              <XStack
                py='$11'
                px='$16'
                pos='relative'
                zIndex={1}
                bg='#ffffff'
                width='auto'
                borderRadius={14}
                m={2}
                gap='$10'
                ai='center'
              >
                <Typography
                  size='$12'
                  $lgMobiles={{
                    fontSize: 14,
                  }}
                >
                  {serviceLoading
                    ? t('chatbot.serviceSubmitting')
                    : t('chatbot.generating')}
                </Typography>
                <DefaultSpinner />
              </XStack>
            </XStack>
          </XStack>
        )}
      </ScrollView>
      {recognizing ? (
        <YStack px='$16' py='$20' ai='center' jc='center' bg='#fff'>
          <XStack ai='center' gap='$6' mb='$16'>
            <Circle size='$6' bg='#FF0000' />
            <Typography size='$14' color='#636363'>
              {`${t('chatbot.recording')} (${formatTime()})`}
            </Typography>
          </XStack>
          <XStack ai='center' gap='$32'>
            <IconButton
              size='xLarge'
              rounded
              icon={() => <DeleteTodoIconSvg color='#28303F' />}
              onPress={handleDeleteSpeech}
            />
            <Circle size='$100' bg='transparent'>
              <SpinningImage />
            </Circle>
            <IconButton
              size='xLarge'
              bg='$primary'
              rounded
              icon={SendSvgIcon}
              onPress={handleSendSpeech}
            />
          </XStack>
        </YStack>
      ) : (
        <XStack px='$16' py='$10' ai='center' jc='space-between'>
          <XStack br='$13' px='$4' py='$4' f={1}>
            <TextField
              background='#fff'
              placeholder={t('chatbot.askMeAnything')}
              bg='#fff'
              endIcon={<MicroPhoneIcon />}
              multiline
              height='unset'
              minHeight='$56'
              py='$15'
              borderBlockColor='#EDEDED'
              value={inputText}
              onChangeText={setInputText}
              EndIconContainerProps={{
                onPress: () => {
                  Vibration.vibrate(1000);
                  Toast.show(t('toast.longPressToRecord'), {
                    type: 'error',
                    duration: 400,
                  });
                },
                onLongPress: () => {
                  handleSpeechStart();
                },
              }}
            />
          </XStack>
          <Circle
            size='$52'
            px='$2'
            ai='center'
            jc='center'
            bg='#00A2A0'
            disabled={!inputText || isLoading}
            onPress={() => onSendMessage(inputText)}
          >
            {isLoading || !isConnected ? (
              <DefaultSpinner color='#fff' />
            ) : (
              <SendSvgIcon />
            )}
          </Circle>
        </XStack>
      )}
    </AnimatedYStack>
  );
};

export default ChatbotChat;

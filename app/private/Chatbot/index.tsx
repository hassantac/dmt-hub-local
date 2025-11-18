import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Circle, Image, ScrollView, XStack, YStack } from 'tamagui';
import Typography from 'ui/typography';
import TextField from 'ui/forms/TextField';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import {
  ActivitiesIconSvg,
  BrainIconSvg,
  ChatIconSvg,
  DeleteTodoIconSvg,
  DMTAIIcon,
  MicroPhoneIcon,
  MicToggleLanguageIcon,
  SendSvgIcon,
  TranslateIconSvg,
  WriteIconSvg,
} from 'assets/icons';
import { screenHeight, screenWidth } from 'utils/screenDimensions';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';
import { Toast } from 'react-native-toast-notifications';
import useTimer from 'hooks/useTimer';
import IconButton from 'ui/general/IconButton';
import { useAnimatedKeyboard, useAnimatedStyle } from 'react-native-reanimated';
import { AnimatedXStack } from 'components/AnimatedUIElements';
import { Keyboard, Vibration } from 'react-native';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SpinningImage from 'ui/general/SpinningImage';
import i18n from 'utils/i18n';
import useGlobalState from 'states/global.state';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import useGetTaUser from 'hooks/useGetTAUser';
import { router } from 'expo-router';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import { useCMSInboxCounts } from 'hooks/useCMSInboxCounts';

type ICountsType = {
  taskCount: number;
  inboxCount: number;
  meetingsCount: number;
};

const Chatbot = () => {
  const keyboard = useAnimatedKeyboard();
  const scrollRef = useRef(null);
  const { top, bottom } = useSafeAreaInsets();
  const { formatTime, startTimer, resetTimer } = useTimer();
  const [t] = useTranslation();
  const { user } = useGlobalState();
  const { taUser } = useGetTaUser();

  const [inputText, setInputText] = useState<string>('');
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
    if (finalText.length === 0) {
      return;
    }
    setInputText('');
    Keyboard.dismiss();
    router.navigate({
      pathname: '/private/Chatbot/chat',
      params: {
        chatText: finalText,
      },
    });
  };
  const { totalCounts: cmsInboxCount } = useCMSInboxCounts();

  const { data, isLoading } = useQuery({
    queryKey: ['ai-brain/fetchCounts', taUser?.taEmployeeId],
    queryFn: async () =>
      axios.get(
        `/v1/ai-brain/fetchCounts?taEmployeeId=${taUser?.taEmployeeId}`
      ),
    select: (res: AxiosApiResponse<ICountsType>) => res?.data?.result,
    enabled: !!taUser?.taEmployeeId,
  });

  const listItems = useMemo(
    () => [
      {
        id: 'inbox',
        count: data?.inboxCount || 0,
        label: t('chatbot.inbox'),
        onPress: () => {
          router.navigate('/private/inbox');
        },
      },
      {
        id: 'cms',
        count: cmsInboxCount || 0,
        label: t('chatbot.cms'),
        onPress: () => {
          router.navigate('/private/cms');
        },
      },
      {
        id: 'meetings',
        count: data?.meetingsCount || 0,
        label: t('chatbot.meetings'),
        onPress: () => {
          router.navigate('/private/meetings');
        },
      },
      {
        id: 'tasks',
        count: data?.taskCount || 0,
        label: t('home.tasks'),
        onPress: () => {
          router.navigate('/private/task?filter=2&widgetType=GeneralTask');
        },
      },
    ],
    [data]
  );

  return (
    <YStack f={1} pos='relative' pt={top} flexGrow={1} bg='white'>
      <Image
        w={screenWidth}
        h={screenHeight}
        resizeMethod='auto'
        pos='absolute'
        t='$0'
        l='$0'
        b='$0'
        r='$0'
        src={require('assets/images/chatWithAi.png')}
      />
      <PrimaryHeader
        hasBackBtn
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
      <XStack ai='center' px='$16' mt='$32' mb='$26' gap='$16'>
        <YStack f={1}>
          <Typography size='$16' medium color='#000' mb='$4'>
            {`${t('chatbot.hello')} 👋 ${user?.nameEn}`}
          </Typography>
          <Typography size='$14' color='#2B2B2B'>
            {t('chatbot.howCanIHelpYou')}
          </Typography>
        </YStack>
        <DMTAIIcon />
      </XStack>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
        }}
        style={{
          flex: 1,
          position: 'relative',
          backgroundColor: 'white',
          borderTopEndRadius: 24,
          borderTopStartRadius: 24,
        }}
      >
        <YStack px='$16' py='$24'>
          <XStack ai='center' mb='$12' gap='$12'>
            <ActivitiesIconSvg />
            <Typography size='$14' medium col='#000'>
              {t('chatbot.todayActivities')}
            </Typography>
          </XStack>
          <XStack w='100%' ai='center' gap='$6' flexWrap='wrap' mb='$12'>
            {listItems.map(item => (
              <YStack
                key={item.id}
                f={1}
                h='$83'
                minWidth='$83'
                mb='$12'
                ai='center'
                jc='center'
                br='$3'
                bw='$1'
                boc='rgba(0, 162, 160, 0.15)'
                bg='#fff'
                px='$4'
                py='$17'
                onPress={item.onPress}
              >
                {isLoading ? (
                  <XStack mb='$6'>
                    <DefaultSpinner size={18} />
                  </XStack>
                ) : (
                  <Typography size='$20' medium color='#000' mb='$6'>
                    {item.count}
                  </Typography>
                )}
                <Typography size='$13' color='#737373'>
                  {item.label}
                </Typography>
              </YStack>
            ))}
          </XStack>
          <XStack gap={5} ai='center'>
            <WriteIconSvg size={20} color='#000000' />
            <Typography size='$14' medium col='#000'>
              {t('chatbot.writeWithAI')}
            </Typography>
          </XStack>
          <YStack mt='$12' ai='center'>
            <XStack
              borderRadius='$4'
              position='relative'
              overflow='hidden'
              width='100%'
              height='auto'
              mb={8}
              bw='$1'
              boc='#DBDBDB59'
              onPress={() => {
                router.navigate('/private/Chatbot/write');
              }}
            >
              <XStack
                flexDirection='row'
                ai='center'
                jc='space-between'
                backgroundColor='#fff'
                borderRadius='$4'
                px='$15'
                py='$20'
                f={1}
                m={1}
              >
                <YStack alignSelf='flex-start' pt={2}>
                  <ChatIconSvg />
                </YStack>
                <YStack f={1} px='$12'>
                  <Typography size='$16' medium mb='$4'>
                    {t('chatbot.withWithMe')}
                  </Typography>
                  <Typography size='$14' color='#626262'>
                    {t('chatbot.writeDetail')}
                  </Typography>
                </YStack>
              </XStack>
            </XStack>
            <XStack
              borderRadius='$4'
              position='relative'
              overflow='hidden'
              width='100%'
              height='auto'
              mb={8}
              bw='$1'
              boc='#DBDBDB59'
              onPress={() => {
                router.navigate('/private/Chatbot/improve');
              }}
            >
              <XStack
                flexDirection='row'
                ai='center'
                jc='space-between'
                backgroundColor='#fff'
                borderRadius='$4'
                px='$15'
                py='$20'
                f={1}
                m={1}
              >
                <YStack alignSelf='flex-start' pt={2}>
                  <BrainIconSvg />
                </YStack>
                <YStack f={1} px='$12'>
                  <Typography size='$16' medium mb='$4'>
                    {t('chatbot.improveWriting')}
                  </Typography>
                  <Typography size='$14' color='#626262'>
                    {t('chatbot.writeDetail')}
                  </Typography>
                </YStack>
              </XStack>
            </XStack>
            <XStack
              borderRadius='$4'
              position='relative'
              overflow='hidden'
              width='100%'
              height='auto'
              mb={8}
              bw='$1'
              boc='#DBDBDB59'
              onPress={() => {
                router.navigate('/private/Chatbot/translate');
              }}
            >
              <XStack
                flexDirection='row'
                ai='center'
                jc='space-between'
                backgroundColor='#fff'
                borderRadius='$4'
                px='$15'
                py='$20'
                f={1}
                m={1}
              >
                <YStack alignSelf='flex-start' pt={2}>
                  <TranslateIconSvg />
                </YStack>
                <YStack f={1} px='$12'>
                  <Typography size='$16' medium mb='$4'>
                    {t('chatbot.translate')}
                  </Typography>
                  <Typography size='$14' color='#626262'>
                    {t('chatbot.writeDetail')}
                  </Typography>
                </YStack>
              </XStack>
            </XStack>
          </YStack>
        </YStack>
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
        <AnimatedXStack
          style={animatedStyles}
          px='$16'
          py='$10'
          ai='center'
          jc='space-between'
          bg='#fff'
        >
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
            disabled={!inputText}
            onPress={() => onSendMessage(inputText)}
          >
            <SendSvgIcon />
          </Circle>
        </AnimatedXStack>
      )}
    </YStack>
  );
};

export default Chatbot;

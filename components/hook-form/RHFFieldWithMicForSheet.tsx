import { MicroPhoneIconSvg, MicStopIconSvg } from 'assets/icons';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';
import { FC, useRef, useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Circle, XStack } from 'tamagui';
import i18n from 'utils/i18n';
import BottomSheetTextArea, {
  BottomSheetTextfieldPropTypes,
} from 'ui/forms/BottomSheetTextArea';
import BottomSheetTextField from 'ui/forms/BottomSheetTextField';

interface PropTypes
  extends Omit<BottomSheetTextfieldPropTypes, 'errorMessage' | 'hasError'> {
  isListening?: boolean;
  micLanguage?: string;
  isMultiline?: boolean;
  name: string;
  defaultValue?: any;
  onMicActive?: VoidFunction;
  onMicDeActive?: VoidFunction;
}

const RHFFieldWithMicWithSheet: FC<PropTypes> = ({
  name,
  defaultValue,
  isMultiline,
  micLanguage,
  onMicActive,
  onMicDeActive,
  isListening,
  ...props
}) => {
  const { control, setValue, watch } = useFormContext();
  const fieldName = useRef<string>();
  const oldFieldValue = useRef<string>();
  const [recognizing, setRecognizing] = useState('');

  const oldText = watch(name);

  useSpeechRecognitionEvent('end', () => {
    setRecognizing('');
    fieldName.current = undefined;
    oldFieldValue.current = undefined;
    if (!!onMicDeActive) {
      onMicDeActive();
    }
  });

  useSpeechRecognitionEvent('result', event => {
    const newTranscript = event.results[0]?.transcript as string;
    if (fieldName?.current) {
      setValue(
        fieldName.current as any,
        `${
          oldFieldValue.current ? `${oldFieldValue?.current} ` : ''
        }${newTranscript?.trim()}`,
        {
          shouldDirty: true,
          shouldValidate: true,
        }
      );
    }
  });

  useSpeechRecognitionEvent('error', event => {
    if (!!onMicDeActive) {
      onMicDeActive();
    }
    console.log('error code:', event.error, 'error messsage:', event.message);
  });

  const handleSpeechStart = async (newName: string) => {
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

    setRecognizing(newName);
    fieldName.current = newName;
    oldFieldValue.current = oldText;
    if (!!onMicActive) {
      onMicActive();
    }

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

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultValue ?? ''}
      render={({
        field: { onChange, onBlur, value },
        fieldState: { error },
      }) => {
        if (isMultiline) {
          return (
            <BottomSheetTextArea
              {...props}
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              hasError={!!error}
              editable={!(!!recognizing && recognizing === name)}
              errorMessage={error?.message ?? ''}
              endIcon={
                <XStack
                  w='100%'
                  h='100%'
                  ai='center'
                  jc='center'
                  disabled={isListening && !recognizing}
                  onPress={() => {
                    if (recognizing) {
                      ExpoSpeechRecognitionModule.stop();
                    } else {
                      handleSpeechStart(name);
                    }
                  }}
                >
                  {recognizing && recognizing === name ? (
                    <Circle size='$38' bg='#E52323' ai='center' jc='center'>
                      <MicStopIconSvg />
                    </Circle>
                  ) : (
                    <Circle size='$38' bg='#f7f7f7' ai='center' jc='center'>
                      <MicroPhoneIconSvg />
                    </Circle>
                  )}
                </XStack>
              }
            />
          );
        }
        return (
          <BottomSheetTextField
            {...props}
            value={value}
            onBlur={onBlur}
            onChangeText={onChange}
            hasError={!!error}
            editable={!(!!recognizing && recognizing === name)}
            errorMessage={error?.message ?? ''}
            endIcon={
              <XStack
                w='100%'
                h='100%'
                ai='center'
                jc='center'
                disabled={isListening && !recognizing}
                onPress={() => {
                  if (recognizing) {
                    ExpoSpeechRecognitionModule.stop();
                  } else {
                    handleSpeechStart(name);
                  }
                }}
              >
                {recognizing && recognizing === name ? (
                  <Circle size='$38' bg='#E52323' ai='center' jc='center'>
                    <MicStopIconSvg />
                  </Circle>
                ) : (
                  <Circle size='$38' bg='#f7f7f7' ai='center' jc='center'>
                    <MicroPhoneIconSvg />
                  </Circle>
                )}
              </XStack>
            }
          />
        );
      }}
    />
  );
};

export default RHFFieldWithMicWithSheet;

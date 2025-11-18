import RenderHashSuggestions from 'components/hive/RenderHashSuggestions';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { MentionInput } from 'react-native-controlled-mentions';
import { MentionInputProps } from 'react-native-controlled-mentions/dist/types';
import { XStack, YStackProps, YStack, Circle } from 'tamagui';
import Typography, { TypographyProps } from 'ui/typography';
import i18n from 'utils/i18n';

export interface MentionTextfieldPropTypes extends MentionInputProps {
  label?: string;
  isRequired?: boolean;
  hasError?: boolean;
  errorMessage?: string;
  LabelProps?: TypographyProps;
  ContainerProps?: YStackProps;
}

const MentionTextField: FC<MentionTextfieldPropTypes> = ({
  label,
  errorMessage,
  hasError,
  isRequired,
  LabelProps = {},
  ContainerProps = {},
  ...props
}) => {
  const [t] = useTranslation();

  return (
    <YStack width='100%' {...ContainerProps}>
      {label && (
        <XStack ai='flex-start'>
          <Typography size='$16' medium mb='$8' {...LabelProps}>
            {label}
          </Typography>
          {isRequired && <Circle h='$4' w='$4' bg='red' ml='$2' />}
        </XStack>
      )}
      <XStack width='100%' position='relative'>
        <MentionInput
          containerStyle={{
            borderWidth: 1,
            borderRadius: 12,
            borderColor: hasError ? 'red' : '#D9D9D9',
            flex: 1,
            paddingVertical: 6,
            paddingHorizontal: 14,
            minHeight: 126,
          }}
          multiline
          placeholderTextColor='#595959'
          style={{
            fontSize: 14,
            lineHeight: 21,
            fontFamily: 'Inter-Regular',
            color: '#00A2A0',
            minHeight: 124,
            textAlignVertical: 'top',
            textAlign: i18n.language === 'ar' ? 'right' : 'left',
          }}
          partTypes={[
            {
              trigger: '#',
              renderSuggestions: RenderHashSuggestions,
              textStyle: { fontFamily: 'Inter-Bold' },
              isInsertSpaceAfterMention: true,
              isBottomMentionSuggestionsRender: true,
            },
          ]}
          {...props}
        />
      </XStack>
      {hasError && !!errorMessage && (
        <Typography col='red' fontSize='$12' ml='$10'>
          {t(errorMessage)}
        </Typography>
      )}
    </YStack>
  );
};

export default MentionTextField;

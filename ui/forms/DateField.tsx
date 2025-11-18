import { FC, ReactNode, useMemo } from 'react';
import {
  GetProps,
  XStack,
  styled,
  YStackProps,
  YStack,
  Circle,
  CheckedState,
} from 'tamagui';
import Typography, { TypographyProps } from 'ui/typography';
import { OutlineDateCalendar } from 'assets/icons';
import { useTranslation } from 'react-i18next';
import dMoment from 'utils/dMoment.utils';
import Checkbox from 'ui/forms/Checkbox';
import moment from 'moment';

export const StyledInput = styled(XStack, {
  width: '100%',
  borderWidth: '$1',
  borderStyle: 'solid',
  borderRadius: '$3',
  paddingRight: '$20',
  backgroundColor: '#fff',
  borderColor: '#D9D9D9',
  ai: 'center',

  variants: {
    variant: {
      large: {
        height: '$52',
        paddingVertical: '$6',
        paddingLeft: '$12',
      },
      medium: {
        height: '$40',
        paddingVertical: '$6',
        paddingLeft: '$12',
      },
    },

    isDisabled: {
      true: {
        borderColor: '$gray/200',
        color: '$gray/200',
      },
    },

    hasError: {
      true: {
        borderColor: 'red',
      },
    },
  } as const,
});

type InputProps = GetProps<typeof StyledInput>;

export interface DateFieldPropTypes extends InputProps {
  endIcon?: ReactNode;
  placeholder?: string;
  value: string;
  label?: string;
  isRequired?: boolean;
  errorMessage?: string;
  LabelProps?: TypographyProps;
  ContainerProps?: YStackProps;
  mode?: 'date' | 'time' | 'datetime';
  showTodayTomorrowCheckBoxes?: boolean;
  onPressTodayTomorrow?: (
    type: 'today' | 'tomorrow',
    value: CheckedState
  ) => void;
}

const DateField: FC<DateFieldPropTypes> = ({
  variant = 'large',
  label,
  value,
  errorMessage,
  isDisabled,
  hasError,
  endIcon,
  placeholder,
  isRequired,
  LabelProps = {},
  ContainerProps = {},
  mode = 'date',
  showTodayTomorrowCheckBoxes = false,
  onPressTodayTomorrow = () => null,
  ...props
}) => {
  const [t] = useTranslation();

  const { todayChecked, tomorrowChecked } = useMemo(() => {
    const todayChecked = !!moment().isSame(value, 'day');
    const tomorrowChecked = !!moment().add(1, 'day').isSame(value, 'day');
    return {
      todayChecked,
      tomorrowChecked,
    };
  }, [value]);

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
      {showTodayTomorrowCheckBoxes && (
        <XStack gap='$16' mb='$8'>
          <XStack ai='center' gap='$8'>
            <Checkbox
              w='$24'
              h='$24'
              checked={todayChecked}
              onPress={() => {
                onPressTodayTomorrow('today', !todayChecked);
              }}
            />
            <Typography size='$12'>{t('task.today')}</Typography>
          </XStack>

          <XStack ai='center' gap='$8'>
            <Checkbox
              w='$24'
              h='$24'
              checked={tomorrowChecked}
              onPress={() => {
                onPressTodayTomorrow('tomorrow', !tomorrowChecked);
              }}
            />
            <Typography size='$12'>{t('task.tomorrow')}</Typography>
          </XStack>
        </XStack>
      )}
      <XStack width='100%'>
        <StyledInput
          variant={variant}
          isDisabled={isDisabled}
          hasError={hasError}
          {...props}
        >
          {value ? (
            <Typography
              size={variant === 'large' ? '$16' : '$14'}
              lineHeight={variant === 'large' ? '$20' : '$18'}
              color='$primary'
              flex={1}
              mb='$0'
              numberOfLines={1}
            >
              {mode === 'date'
                ? dMoment(value).format('DD/MM/YYYY')
                : mode === 'datetime'
                ? dMoment(value).format('DD/MM/YYYY hh:mm A')
                : dMoment(value).format('HH:mm')}
            </Typography>
          ) : (
            <Typography
              fontSize={variant === 'large' ? '$16' : '$14'}
              lineHeight={variant === 'large' ? '$20' : '$18'}
              color='#595959'
              flex={1}
              mb='$0'
            >
              {placeholder ?? ''}
            </Typography>
          )}

          {!!endIcon ? (
            <XStack
              position='absolute'
              top='$0'
              bottom='$0'
              right='$0'
              alignItems='center'
              justifyContent='center'
              zi={2}
              width={52}
            >
              {endIcon}
            </XStack>
          ) : (
            <XStack
              position='absolute'
              top='$0'
              bottom='$0'
              right='$0'
              alignItems='center'
              justifyContent='center'
              zi={2}
              width={40}
            >
              <OutlineDateCalendar />
            </XStack>
          )}
        </StyledInput>
      </XStack>
      {hasError && !!errorMessage && (
        <Typography col='red' fontSize='$12' ml='$10'>
          {t(errorMessage)}
        </Typography>
      )}
    </YStack>
  );
};

export default DateField;

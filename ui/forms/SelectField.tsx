import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import { filter, find, includes, isArray, reject, times } from 'lodash';
import { FC, useRef, useState } from 'react';
import { Keyboard, useWindowDimensions } from 'react-native';
import {
  GetProps,
  styled,
  YStackProps,
  YStack,
  XStack,
  Circle,
  Portal,
  Stack,
  ScrollView,
} from 'tamagui';
import Typography, { TypographyProps, TypographyText } from 'ui/typography';
import { calcBottomSheetHeight } from 'utils/calcBottomSheetHeight';
import { ChevronDownIconSvg, SearchIconSVG } from 'assets/icons';
import { ISelectOption } from 'types & schemas/common.types';
import useDeepCompareEffect from 'hooks/useDeepCompareEffect';
import useDebounce from 'react-use/lib/useDebounce';
import { useTranslation } from 'react-i18next';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import i18n from 'utils/i18n';

export const StyledSelectInput = styled(XStack, {
  width: '100%',
  borderWidth: '$1',
  borderStyle: 'solid',
  borderRadius: '$3',
  paddingRight: '$10',
  alignItems: 'center',
  backgroundColor: '#fff',
  borderColor: '#D9D9D9',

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

type InputProps = GetProps<typeof StyledSelectInput>;

export interface SelectFieldPropTypes extends InputProps {
  options?: ISelectOption[] | readonly ISelectOption[];
  isMultiSelect?: boolean;
  placeholder?: string;
  value: string | string[] | number | number[];
  onChange?: (
    val: string | string[] | number | number[] | (string | number)[]
  ) => void;
  label?: string;
  optionWindowTitle?: string;
  isRequired?: boolean;
  errorMessage?: string;
  LabelProps?: TypographyProps;
  ValueTextProps?: TypographyProps;
  PlaceholderTextProps?: TypographyProps;
  ContainerProps?: YStackProps;
  isLoading?: boolean;
  hasSearch?: boolean;
}

const spareSpace = 120;
const itemHeight = 40;

const SelectField: FC<SelectFieldPropTypes> = ({
  variant = 'large',
  optionWindowTitle = '',
  isDisabled,
  hasError,
  onChange,
  label,
  value,
  placeholder,
  errorMessage,
  isRequired,
  LabelProps = {},
  ValueTextProps = {},
  PlaceholderTextProps = {},
  ContainerProps = {},
  options = [],
  isMultiSelect = false,
  isLoading = false,
  hasSearch = false,
  ...props
}) => {
  const [t] = useTranslation();
  const { height } = useWindowDimensions();
  const bottomSheetRef = useRef<BottomSheet>(null);

  const [searchText, setSearchText] = useState('');
  const [optionsList, setOptionsList] = useState(options);

  useDeepCompareEffect(() => {
    if (hasSearch) {
      setOptionsList(options);
    }
  }, [options, hasSearch]);

  useDebounce(
    () => {
      if (hasSearch) {
        if (searchText?.trim()?.length > 0) {
          const searched = filter(options, val =>
            includes(
              val.label?.toLowerCase(),
              searchText?.toLowerCase()?.trim()
            )
          );
          setOptionsList(searched);
        } else if (options?.length !== optionsList?.length) {
          setOptionsList(options);
        }
      }
    },
    600,
    [searchText, hasSearch, options]
  );

  const optionsToMap = hasSearch ? optionsList : options;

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
      <XStack width='100%'>
        <StyledSelectInput
          onPress={() => {
            if (!isDisabled) {
              Keyboard.dismiss();
              bottomSheetRef.current?.expand();
            }
          }}
          variant={variant}
          isDisabled={isDisabled}
          hasError={hasError}
          {...props}
        >
          {value && (typeof value === 'string' || typeof value === 'number') ? (
            <TypographyText
              numberOfLines={1}
              fontSize={variant === 'large' ? '$16' : '$14'}
              lineHeight={variant === 'large' ? '$20' : '$18'}
              color='$primary'
              flex={1}
              {...ValueTextProps}
            >
              {find(options, { value })?.label ?? ''}
            </TypographyText>
          ) : isArray(value) && value?.length > 0 ? (
            <>
              <XStack
                f={1}
                alignItems='center'
                justifyContent='flex-start'
                gap='$2'
              >
                {value.map(val => (
                  <Stack
                    key={val}
                    alignItems='flex-start'
                    bg='$gray/200'
                    p='$2'
                    br='$1'
                  >
                    <Typography
                      size={variant === 'large' ? '$16' : '$14'}
                      lineHeight={variant === 'large' ? '$20' : '$18'}
                      color='$primary'
                    >
                      {find(options, { value: val })?.label ?? ''}
                    </Typography>
                  </Stack>
                ))}
              </XStack>
            </>
          ) : (
            <Typography
              f={1}
              fontSize={variant === 'large' ? '$16' : '$14'}
              lineHeight={variant === 'large' ? '$20' : '$18'}
              color='#595959'
              {...PlaceholderTextProps}
            >
              {placeholder ?? ''}
            </Typography>
          )}
          <XStack alignItems='center' justifyContent='center' width={20}>
            {isLoading ? <DefaultSpinner /> : <ChevronDownIconSvg />}
          </XStack>
        </StyledSelectInput>
      </XStack>
      {hasError && !!errorMessage && (
        <Typography col='red' fontSize='$12' ml='$10'>
          {t(errorMessage)}
        </Typography>
      )}
      <Portal zIndex='$5'>
        <BottomSheet
          keyboardBlurBehavior='restore'
          enableContentPanningGesture={false}
          handleIndicatorStyle={{
            backgroundColor: '#E3E3E3',
            width: 118,
            height: 4,
          }}
          backdropComponent={dropProps => (
            <BottomSheetBackdrop
              {...dropProps}
              appearsOnIndex={0}
              disappearsOnIndex={-1}
            />
          )}
          index={-1}
          containerStyle={{
            margin: 8,
            marginBottom: 8,
            borderRadius: 16,
          }}
          ref={bottomSheetRef}
          snapPoints={calcBottomSheetHeight(
            height,
            spareSpace,
            itemHeight,
            options?.length || 0
          )}
          enablePanDownToClose
        >
          <YStack f={1} p='$24'>
            <Typography size='$20' semiBold mb='$12' px='$8'>
              {optionWindowTitle}
            </Typography>
            {hasSearch && (
              <XStack
                mb='$12'
                ai={'center'}
                gap='$8'
                bw='$1'
                bg='#F7F7F7'
                boc={'#E8E8E8'}
                height='$40'
                px='$10'
                br='$3'
              >
                <SearchIconSVG />
                <BottomSheetTextInput
                  textAlign={i18n.language === 'ar' ? 'right' : 'left'}
                  style={{
                    flex: 1,
                    height: '100%',
                    width: '100%',
                  }}
                  value={searchText}
                  onChangeText={val => setSearchText(val)}
                  placeholder={t('common.search')}
                />
              </XStack>
            )}
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ flexGrow: 1 }}
            >
              {isLoading ? (
                <>
                  {times(4).map(val => (
                    <CustomSkeleton height={20} key={val} />
                  ))}
                </>
              ) : null}
              {optionsToMap.map(option => {
                const isActive =
                  isMultiSelect && isArray(value)
                    ? includes(value, option.value)
                    : option.value === value;
                return (
                  <XStack
                    key={option.value}
                    onPress={() => {
                      if (isMultiSelect && isArray(value)) {
                        if (includes(value, option.value)) {
                          if (!!onChange) {
                            onChange(
                              reject(
                                value,
                                o => o === option.value
                              ) as Parameters<typeof onChange>[0]
                            );
                          }
                        } else {
                          if (!!onChange) {
                            onChange([...value, option.value]);
                          }
                        }
                      } else {
                        if (!!onChange) {
                          onChange(option.value);
                        }
                        bottomSheetRef.current?.close();
                      }
                    }}
                  >
                    <Typography
                      medium
                      fontSize='$14'
                      py='$10'
                      px='$8'
                      br='$1'
                      textTransform='capitalize'
                      key={option.value}
                      col={isActive ? '$primary' : '#000'}
                      bg={isActive ? '$gray/300' : 'transparent'}
                    >
                      {option.label}
                    </Typography>
                  </XStack>
                );
              })}
            </ScrollView>
          </YStack>
        </BottomSheet>
      </Portal>
    </YStack>
  );
};

export default SelectField;

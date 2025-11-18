import BottomSheet from '@gorhom/bottom-sheet';
import { CirclePlusIconSvg, CrossPrimaryIconSvg } from 'assets/icons';
import { FC, useRef } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { XStack, XStackProps, YStack } from 'tamagui';
import Typography from 'ui/typography';
import { useTranslation } from 'react-i18next';
import { reject } from 'lodash';
import CmsUserSelectorSheet from './cmsUserSelectorSheet';

interface PropTypes {
  name: string;
  defaultValue?: any;
  label?: string;
  ContainerProps?: XStackProps;
  optionWindowTitle?: string;
  disabled?: boolean;
  isMultiSelect?: boolean;
}

const RHFCmsComposeUserField: FC<PropTypes> = ({
  name,
  defaultValue,
  label,
  ContainerProps = {},
  optionWindowTitle,
  disabled = false,
  isMultiSelect = true,
}) => {
  const { t } = useTranslation();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultValue ?? ''}
      render={({ field, fieldState: { error } }) => (
        <>
          <YStack w='100%' disabled={disabled} {...ContainerProps}>
            <XStack
              w='100%'
              ai='center'
              jc='space-between'
              gap='$8'
              py='$10'
              bbw='$1'
              bbc={!!error ? 'red' : '#E8E8E8'}
              disabled={disabled}
              onPress={() => {
                bottomSheetRef.current?.expand();
              }}
            >
              <Typography size='$14' col='#595959'>
                {label}:
              </Typography>
              <XStack f={1} flexWrap='wrap'>
                {field?.value?.map((val: { value: string; label: string }) => {
                  return (
                    <XStack
                      key={val.value}
                      px='$8'
                      py='$3'
                      gap='$8'
                      bg='#E3FFFF'
                      br='$1'
                      ai='center'
                      mb='$4'
                    >
                      <Typography size='$12' col='$primary'>
                        {val?.label}
                      </Typography>
                      {!disabled ? (
                        <XStack
                          paddingStart='$10'
                          onPress={ev => {
                            ev.stopPropagation();
                            field?.onChange(
                              reject(
                                field?.value ?? [],
                                v => v?.value === val?.value
                              )
                            );
                          }}
                        >
                          <CrossPrimaryIconSvg />
                        </XStack>
                      ) : null}
                    </XStack>
                  );
                })}
              </XStack>
              {!disabled && <CirclePlusIconSvg />}
            </XStack>
            {!!error && !!error?.message && (
              <Typography col='red' fontSize='$12' ml='$10'>
                {t(error?.message)}
              </Typography>
            )}
          </YStack>
          <CmsUserSelectorSheet
            bottomSheetRef={bottomSheetRef}
            optionWindowTitle={optionWindowTitle}
            defaultSelected={field?.value ?? []}
            onSelect={val => {
              field?.onChange(val);
              bottomSheetRef.current?.close();
            }}
            isMultiSelect={isMultiSelect}
          />
        </>
      )}
    />
  );
};

export default RHFCmsComposeUserField;

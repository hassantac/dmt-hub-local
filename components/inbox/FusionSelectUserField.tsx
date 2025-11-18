import BottomSheet from '@gorhom/bottom-sheet';
import { CrossPrimaryIconSvg, SearchIconSVG } from 'assets/icons';
import { FC, useRef } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { XStack, XStackProps, YStack } from 'tamagui';
import Typography from 'ui/typography';
import FusionSelectUserSheet from './FusionSelectUserSheet';
import { reject } from 'lodash';

interface PropTypes {
  name: string;
  defaultValue?: any;
  label?: string;
  ContainerProps?: XStackProps;
  optionWindowTitle?: string;
  disabled?: boolean;
}

const FusionSelectUserField: FC<PropTypes> = ({
  name,
  defaultValue,
  label,
  ContainerProps = {},
  optionWindowTitle,
  disabled = false,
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
              px='$5'
              bw='$1'
              borderRadius={'$2'}
              borderColor={!!error ? 'red' : '#E8E8E8'}
              disabled={disabled}
              onPress={() => {
                bottomSheetRef.current?.expand();
              }}
            >
              <SearchIconSVG />
              {label && (
                <Typography size='$14' col='#595959'>
                  {label}:
                </Typography>
              )}
              <XStack f={1} flexWrap='wrap'>
                {(Array.isArray(field?.value) ? field.value : []).map(
                  (val: { email: string; id: string }) => {
                    return (
                      <XStack
                        key={val.id}
                        px='$8'
                        py='$3'
                        gap='$8'
                        bg='#E3FFFF'
                        br='$1'
                        ai='center'
                      >
                        <Typography size='$12' col='$primary'>
                          {val?.email}
                        </Typography>
                        {!disabled ? (
                          <XStack
                            paddingStart='$10'
                            onPress={ev => {
                              ev.stopPropagation();
                              field?.onChange(
                                reject(field.value, v => v?.id === val.id)
                              );
                            }}
                          >
                            <CrossPrimaryIconSvg />
                          </XStack>
                        ) : null}
                      </XStack>
                    );
                  }
                )}
              </XStack>
            </XStack>
            {!!error && !!error?.message && (
              <Typography col='red' fontSize='$12' ml='$10'>
                {t(error?.message)}
              </Typography>
            )}
          </YStack>
          <FusionSelectUserSheet
            bottomSheetRef={bottomSheetRef}
            optionWindowTitle={optionWindowTitle}
            defaultSelected={field?.value}
            onSelect={val => {
              field?.onChange(val);
              bottomSheetRef.current?.close();
            }}
          />
        </>
      )}
    />
  );
};

export default FusionSelectUserField;

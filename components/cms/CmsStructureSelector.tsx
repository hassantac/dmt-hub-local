import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronDownIconSvg, OutlinedUserIcon } from 'assets/icons';
import axios from 'axios';
import { find } from 'lodash';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useGlobalState from 'states/global.state';
import { Circle, Portal, ScrollView, Stack, XStack, YStack } from 'tamagui';
import {
  IStructureType,
  ISwitchStructureBodyType,
} from 'types & schemas/cms/cms.types';
import { AxiosApiResponse } from 'types & schemas/common.types';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import Typography from 'ui/typography';
import { getNameColorSync } from 'utils/getNameInitials';
import i18n from 'utils/i18n';

const CmsStructureSelector = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const [itemToUpdate, setItemToUpdate] = useState<number | null>(null);
  const [selectedStructure, setSelectedStructure] = useState<
    | ({
        initials: string;
        color: string;
      } & IStructureType)
    | null
  >(null);

  const { cmsToken, cmsStructure, updateCmsStructure } = useGlobalState();

  const { data: structureList = [], refetch } = useQuery({
    queryKey: ['cms/structure/list'],
    queryFn: async () =>
      axios.get(`/v1/cms/structure/list`, {
        params: {
          cms_token: cmsToken,
          language: i18n.language === 'en' ? 'EN' : 'AR',
        },
      }),
    select: (res: AxiosApiResponse<IStructureType[]>) => {
      return res?.data?.result ?? [];
    },
    enabled: !!cmsToken,
  });

  const { mutate: switchStructure, isPending: isLoading } = useMutation({
    mutationKey: ['cms/structure/switch'],
    mutationFn: (body: ISwitchStructureBodyType) =>
      axios.post(`/v1/cms/structure/switch`, body),
    onSuccess: async (res: AxiosApiResponse<unknown>, ctx) => {
      if (res.data.status) {
        updateCmsStructure(ctx?.structureId);
        refetch();
        queryClient.invalidateQueries({
          queryKey: ['cms/documentInbox/list'],
        });
        queryClient.invalidateQueries({
          queryKey: ['cms/inboxTypes'],
        });
        queryClient.invalidateQueries({
          queryKey: ['cms/documentInbox/count'],
        });
        bottomSheetRef?.current?.close();
      }
    },
    onSettled: () => {
      setItemToUpdate(null);
    },
  });

  useEffect(() => {
    if (structureList?.length > 0) {
      const defaultStructure = find(structureList, { defaultStructure: true });
      if (
        !!defaultStructure &&
        defaultStructure?.structureId !== cmsStructure
      ) {
        updateCmsStructure(defaultStructure?.structureId);
      }
    }
  }, [structureList, cmsStructure]);

  useEffect(() => {
    const defaultStructure = find(structureList ?? [], {
      structureId: cmsStructure as number,
    });
    if (!!defaultStructure) {
      const { initials, color } = getNameColorSync(
        defaultStructure?.structureName as string
      );
      setSelectedStructure({
        ...defaultStructure,
        initials,
        color,
      });
    }
  }, [structureList, cmsStructure]);

  return (
    <>
      <Stack px='$16' pt='$16'>
        <XStack
          h='$50'
          w='100%'
          py='$9'
          px='$12'
          ai='center'
          jc='space-between'
          gap='$10'
          bw='$1'
          boc='#E8E8E8'
          br='$3'
          bg='#fff'
          onPress={() => {
            bottomSheetRef?.current?.expand();
          }}
        >
          <XStack f={1} gap='$10' ai='center'>
            <Circle size='$32' bg={selectedStructure?.color ?? '#4F555F'}>
              <Typography size='$12' semiBold col='white'>
                {selectedStructure?.initials}
              </Typography>
            </Circle>
            <XStack f={1}>
              <Typography size='$14' medium col='#000' numberOfLines={1}>
                {selectedStructure?.structureName}
              </Typography>
            </XStack>
          </XStack>
          <ChevronDownIconSvg />
        </XStack>
      </Stack>

      <Portal zi='$4'>
        <BottomSheet
          handleIndicatorStyle={{ width: 100, backgroundColor: '#E3E3E3' }}
          backdropComponent={dropProps => (
            <BottomSheetBackdrop
              {...dropProps}
              appearsOnIndex={0}
              disappearsOnIndex={-1}
            />
          )}
          index={-1}
          containerStyle={{
            borderRadius: 0,
          }}
          ref={bottomSheetRef}
          snapPoints={[306]}
          enablePanDownToClose
        >
          <YStack f={1} py='$20' w='100%'>
            <XStack px='$16' mb='$12' ai='center' gap='$8'>
              <OutlinedUserIcon color='#000' />
              <Typography size='$14' medium col='#000'>
                {t('common.switchAccount')}
              </Typography>
            </XStack>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ flexGrow: 1 }}
            >
              <YStack w='100%'>
                {structureList?.map((val, idx) => {
                  const { initials, color } = getNameColorSync(
                    val?.structureName
                  );
                  return (
                    <XStack
                      key={val.structureId + idx}
                      onPress={() => {
                        setItemToUpdate(val.structureId);
                        switchStructure({
                          cmsToken: cmsToken as string,
                          language: i18n.language === 'en' ? 'EN' : 'AR',
                          structureId: val.structureId,
                        });
                      }}
                      disabled={isLoading}
                      px='$16'
                      py='$12'
                      w='100%'
                      bg={
                        val.structureId === cmsStructure ? '#EEFFFF' : 'white'
                      }
                      ai='center'
                      jc='space-between'
                      gap='$12'
                      bbw='$1'
                      bbc='#EAEAEA'
                    >
                      <XStack f={1} gap='$12' ai='center'>
                        <Circle size='$40' bg={color}>
                          <Typography
                            size='$16'
                            semiBold
                            col='white'
                            tt='uppercase'
                          >
                            {initials}
                          </Typography>
                        </Circle>
                        <XStack f={1} ai='center'>
                          <Typography size='$14' col='black' medium>
                            {val.structureName}
                          </Typography>
                        </XStack>
                      </XStack>
                      {/* Right side radio or spinner */}
                      {isLoading && val.structureId === itemToUpdate ? (
                        <DefaultSpinner size={20} />
                      ) : (
                        <Circle
                          size={20}
                          bw='$1'
                          borderColor={
                            val.structureId === cmsStructure
                              ? '#00A2A0'
                              : '#E7E7E7'
                          }
                          bg='transparent'
                          ai='center'
                          jc='center'
                        >
                          {val.structureId === cmsStructure && (
                            <Circle size='$14' bg='#00A2A0' />
                          )}
                        </Circle>
                      )}
                    </XStack>
                  );
                })}
              </YStack>
            </ScrollView>
          </YStack>
        </BottomSheet>
      </Portal>
    </>
  );
};

export default CmsStructureSelector;

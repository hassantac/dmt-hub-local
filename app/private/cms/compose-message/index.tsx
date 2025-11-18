import { XStack, YStack } from 'tamagui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import { ScrollView } from 'react-native-gesture-handler';
import Button from 'ui/button';
import { useEffect } from 'react';
import {
  FORWARD_CONST,
  ICmsPurposeType,
  ICmsTransferLetterBodyType,
  IComposeMessageFormType,
  RETURN_CONST,
  SEND_CONST,
} from 'types & schemas/cms/cms.types';
import { router, useLocalSearchParams } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ComposeMessageSchema } from 'types & schemas/cms/cms.schema';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import { useTranslation } from 'react-i18next';
import RHFSelectField from 'components/hook-form/RHFSelectField';
import RHFTextArea from 'components/hook-form/RHFTextArea';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import useGlobalState from 'states/global.state';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import i18n from 'utils/i18n';
import RHFCmsComposeUserField from 'components/cms/RHFCmsComposeUserField';
import RHFDateField from 'components/hook-form/RHFDateField';
import moment from 'moment';
import { OutlineDateCalendar } from 'assets/icons';
import { map } from 'lodash';
import { Toast } from 'react-native-toast-notifications';

type IParamsType = {
  docId: string;
  tsfId: string;
  tsfFromName?: string;
  tsfFrom?: string;
  tsfFromStructure?: string;
  requestType?: string;
};

const today = moment();

const defaultValues: IComposeMessageFormType = {
  cc: [],
  purposeCode: '',
  to: [],
  comments: '',
  dueDate: today.add(7, 'days').format('YYYY-MM-DDTHH:mm:ss.SSSZ'),
};

const ComposeMessage = () => {
  const { top, bottom } = useSafeAreaInsets();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const { tsfId, tsfFromName, tsfFrom, tsfFromStructure, requestType } =
    useLocalSearchParams<IParamsType>();
  const { cmsToken, cmsStructure } = useGlobalState();

  const methods = useForm<IComposeMessageFormType>({
    resolver: zodResolver(ComposeMessageSchema),
    defaultValues,
  });

  const { handleSubmit, reset, setValue } = methods;

  const { data: purposeList, isLoading } = useQuery({
    queryKey: ['cms/purposes/list'],
    queryFn: async () =>
      axios.get(`/v1/cms/purposes/list`, {
        params: {
          cms_token: cmsToken,
          language: i18n.language === 'en' ? 'EN' : 'AR',
        },
      }),
    select: (res: AxiosApiResponse<ICmsPurposeType[]>) =>
      res?.data?.result?.map(val => ({
        value: `${val.id}`,
        label: i18n.language === 'en' ? val.name : val.nameAr,
      })),
    enabled: !!cmsToken,
  });

  useEffect(() => {
    if (requestType === RETURN_CONST) {
      setValue(
        'to',
        [
          {
            value: `${tsfFrom}-${tsfFromStructure}`,
            label: tsfFromName ?? ('' as string),
          },
        ],
        {
          shouldDirty: true,
          shouldValidate: true,
        }
      );
    }
  }, [requestType, tsfFrom, tsfFromStructure]);

  useEffect(() => {
    if (
      requestType === RETURN_CONST &&
      !!purposeList &&
      purposeList?.length > 0
    ) {
      const returnedValue = purposeList?.find(
        val =>
          val?.label === 'تم الإرجاع' ||
          val?.label?.toLowerCase() === 'returned'
      );

      if (!!returnedValue) {
        setValue('purposeCode', returnedValue?.value, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
    }
  }, [requestType, purposeList]);

  const { mutate: transferLetter, isPending: letterLoading } = useMutation({
    mutationKey: ['cms/transferLetter'],
    mutationFn: (body: ICmsTransferLetterBodyType) =>
      axios.post(`/v1/cms/transferLetter`, body),
    onSuccess: async (res: AxiosApiResponse<unknown>, ctx) => {
      if (res.data.status) {
        reset(defaultValues);
        queryClient.invalidateQueries({ queryKey: ['cms/documentInbox/list'] });
        queryClient.invalidateQueries({
          queryKey: ['cms/documentInbox/count'],
        });
        router.back();
        router.back();
      } else {
        Toast.show(res?.data?.error?.message_En ?? '', { type: 'error' });
      }
    },
  });

  const onSubmit = async (data: IComposeMessageFormType) => {
    transferLetter({
      cc: map(data?.cc, 'value'),
      cmsToken: cmsToken as string,
      dueDate: moment(data?.dueDate).format('YYYY-MM-DD'),
      language: i18n.language === 'en' ? 'EN' : 'AR',
      purposeCode: +data?.purposeCode,
      to: map(data?.to, 'value'),
      transferId: +tsfId,
      comments: data?.comments,
      structureId: cmsStructure as number,
    });
  };

  return (
    <>
      <YStack paddingTop={top} f={1} backgroundColor={'white'}>
        <PrimaryHeader
          hasBackBtn
          title={
            requestType === SEND_CONST
              ? t('cms.send')
              : requestType === FORWARD_CONST
              ? t('cms.forward')
              : t('cms.return')
          }
        />
        <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
          <YStack f={1} pt='$25' px='$20'>
            <ScrollView
              contentContainerStyle={{ flexGrow: 1 }}
              showsVerticalScrollIndicator={false}
            >
              <YStack f={1}>
                <RHFCmsComposeUserField
                  disabled={requestType === RETURN_CONST}
                  name='to'
                  label={t('cms.to')}
                  optionWindowTitle={t('cms.selectTo')}
                  ContainerProps={{ mb: '$13' }}
                  isMultiSelect={false}
                />
                <RHFCmsComposeUserField
                  name='cc'
                  label={t('cms.cc')}
                  optionWindowTitle={t('cms.selectCC')}
                  ContainerProps={{ mb: '$13' }}
                  isMultiSelect
                />
                <RHFDateField
                  name='dueDate'
                  placeholder={t('home.dueDate')}
                  btw='$0'
                  px='$0'
                  borderRadius='unset'
                  brw='$0'
                  blw='$0'
                  variant='medium'
                  borderColor='#E8E8E8'
                  pickerProps={{
                    minimumDate: new Date(),
                  }}
                  endIcon={
                    <XStack mr='$-25'>
                      <OutlineDateCalendar />
                    </XStack>
                  }
                  ContainerProps={{ mb: '$13' }}
                />
                <RHFSelectField
                  name='purposeCode'
                  placeholder={t('cms.selectPurpose')}
                  optionWindowTitle={t('cms.selectPurpose')}
                  btw='$0'
                  px='$0'
                  borderRadius='unset'
                  brw='$0'
                  blw='$0'
                  variant='medium'
                  borderColor='#E8E8E8'
                  options={purposeList}
                  isLoading={isLoading}
                  ContainerProps={{ mb: '$8' }}
                />

                <RHFTextArea
                  name='comments'
                  label={t('home.comments')}
                  LabelProps={{
                    color: '#595959',
                    fontSize: '$15',
                    medium: false,
                  }}
                  numberOfLines={6}
                  placeholder={t('cms.writeNotes')}
                  ContainerProps={{ mt: '$10' }}
                />
              </YStack>
            </ScrollView>
            <FormSubmitter>
              <Button mb={bottom + 10} size='large' isLoading={letterLoading}>
                {t('cms.send')}
              </Button>
            </FormSubmitter>
          </YStack>
        </FormProvider>
      </YStack>
    </>
  );
};

export default ComposeMessage;

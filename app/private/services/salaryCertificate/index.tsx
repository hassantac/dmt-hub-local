import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { YStack } from 'tamagui';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import { useForm } from 'react-hook-form';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import Button from 'ui/button';
import RHFSelectField from 'components/hook-form/RHFSelectField';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { ISalaryCertificateFormType } from 'types & schemas/salaryCertificate/salaryCertificate.types';
import { SalaryCertificateSchema } from 'types & schemas/salaryCertificate/salaryCertificate.schemas';
import useFusionEmployeeInfo from 'hooks/useFusionEmployeeInfo';
import useSalaryLetterTypes from 'hooks/useSalaryLetterTypes';
import useLetterSubmitTo from 'hooks/useLetterSubmitTo';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import { Toast } from 'react-native-toast-notifications';
import i18n from 'utils/i18n';
import { EyeOpenOutlinedIconSvg } from 'assets/icons';
import { router } from 'expo-router';
import useFusionSelfDetail from 'hooks/useFusionSelfDetail';

type IBodyType = {
  documentTypeId: number;
  personId: number;
  submittalTo: string;
  lang: string;
};

const SalaryCertificate = () => {
  const { top, bottom } = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [t] = useTranslation();

  const { fusionSelfDetail } = useFusionSelfDetail();
  const { fusionUser } = useFusionEmployeeInfo(
    fusionSelfDetail?.personNumber as number
  );
  const { letterTypes, isLoading: letterTypeLoading } = useSalaryLetterTypes(
    fusionUser?.personId
  );
  const { submitToList, isLoading: submitToLoading } = useLetterSubmitTo();

  // const [docId, setDocId] = useState<number | null>(null);

  const methods = useForm<ISalaryCertificateFormType>({
    resolver: zodResolver(SalaryCertificateSchema),
    defaultValues: {
      documentTypeId: '',
      submittalTo: '',
    },
  });

  const { handleSubmit, reset } = methods;

  const { mutate: submitSalaryCertificate, isPending: isLoading } = useMutation(
    {
      mutationKey: ['oracle-fusion/salary/letters'],
      mutationFn: (body: IBodyType) =>
        axios.post(`/v1/oracle-fusion/salary/letters`, body),
      onSuccess: (res: AxiosApiResponse<number>) => {
        if (res.data.status) {
          reset({
            documentTypeId: '',
            submittalTo: '',
          });
          queryClient.invalidateQueries({
            queryKey: ['oracle-fusion/salary/letters/attachment'],
          });
          // setDocId(res?.data?.result);
          router.navigate(
            `/private/services/salaryCertificate/preview/${res?.data?.result}`
          );
          // bottomSheetRef?.current?.expand();
        } else {
          Toast.show(res?.data?.error?.message_En ?? '', {
            type: 'error',
          });
        }
      },
      onError: (err: AxiosErrorResponse) => {
        console.log('error-->', err?.response?.data?.error.message_Ar);
      },
    }
  );

  const onSubmit = async (data: ISalaryCertificateFormType) => {
    submitSalaryCertificate({
      documentTypeId: +data?.documentTypeId,
      personId: fusionUser?.personId as number,
      submittalTo: data?.submittalTo,
      lang: i18n.language ?? 'en',
    });
  };

  return (
    <YStack f={1} pt={top} bg='white'>
      <PrimaryHeader
        hasBackBtn
        title={t('services.salaryCertificate')}
        hasRightBtn
        rightBtnIcon={EyeOpenOutlinedIconSvg}
        onPressRightBtn={() =>
          router.navigate('/private/services/salaryCertificate/myRequests')
        }
      />
      <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
        <YStack px='$16' pt='$20' f={1}>
          <KeyboardAwareScrollView
            contentContainerStyle={{ flexGrow: 1, marginVertical: 3 }}
            showsVerticalScrollIndicator={false}
          >
            <RHFSelectField
              isLoading={letterTypeLoading}
              name='documentTypeId'
              variant='medium'
              label={t('services.type')}
              placeholder={t('services.selectLetterType')}
              optionWindowTitle={t('services.selectLetterType')}
              options={letterTypes}
              LabelProps={{ color: '#7B7B7B' }}
              ContainerProps={{ mb: '$16' }}
            />
            <RHFSelectField
              isLoading={submitToLoading}
              name='submittalTo'
              variant='medium'
              label={t('services.submitTo')}
              placeholder={t('services.selectOrganization')}
              optionWindowTitle={t('services.selectOrganization')}
              options={submitToList}
              LabelProps={{ color: '#7B7B7B' }}
              ContainerProps={{ mb: '$16' }}
            />
          </KeyboardAwareScrollView>
          <FormSubmitter>
            <Button mb={bottom + 20} size='large' isLoading={isLoading}>
              {t('common.submit')}
            </Button>
          </FormSubmitter>
        </YStack>
      </FormProvider>
      {/* <SalaryCertificateDownloadSheet
        bottomSheetRef={bottomSheetRef}
        docId={docId}
        closeSheet={() => {
          setDocId(null);
        }}
      /> */}
    </YStack>
  );
};

export default SalaryCertificate;

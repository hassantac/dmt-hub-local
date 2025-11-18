import { useQuery } from '@tanstack/react-query';
import {
  AttachedIconSvg,
  BankIconSvg,
  CodeIconSvg,
  FileClipIconSvg,
  GlobeIconSvg,
  TimeCalendarIcon,
} from 'assets/icons';
import axios from 'axios';
import { router, useLocalSearchParams } from 'expo-router';
import useFusionLetterDownload from 'hooks/useFusionLetterDownload';
import moment from 'moment';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScrollView, Square, XStack, YStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import {
  ISalaryCertificateItemType,
  ISalaryLetterAttachmentType,
} from 'types & schemas/salaryCertificate/salaryCertificate.types';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import Typography from 'ui/typography';
type IParamsType = {
  id: string;
  letterData: string;
};

const MyRequestDetail = () => {
  const { top } = useSafeAreaInsets();
  const { id, letterData: letterDataStr } = useLocalSearchParams<IParamsType>();
  const [t] = useTranslation();

  const { mutate, isPending } = useFusionLetterDownload();

  const { data: attachment, isLoading } = useQuery({
    queryKey: ['oracle-fusion/salary/letters/attachment', id],
    queryFn: async () =>
      axios.get(
        `/v1/oracle-fusion/salary/letters/attachment?documentRecordId=${id}`
      ),
    select: (res: AxiosApiResponse<ISalaryLetterAttachmentType[]>) => {
      return res.data.result?.length ? res.data.result[0] : null;
    },
    enabled: !!id,
  });

  const letterData = JSON.parse(
    letterDataStr as unknown as string
  ) as ISalaryCertificateItemType;

  return (
    <YStack f={1} pt={top + 5} bg='white'>
      <PrimaryHeader hasBackBtn title={t('services.requestDetails')} />

      <ScrollView
        nestedScrollEnabled
        contentContainerStyle={{ flexGrow: 1, px: '$16' }}
        showsVerticalScrollIndicator={false}
      >
        <YStack
          pt='$10'
          $lgMobiles={{
            pt: '$30',
          }}
          pb='$10'
        >
          <Typography size='$16' medium col='#000'>
            {letterData?.documentType}
          </Typography>
          <YStack
            f={1}
            bg='#F8F8F8'
            br='$3'
            py='$14'
            px='$16'
            mt='$14'
            gap='$20'
          >
            <XStack ai='flex-start' gap='$10'>
              <XStack f={1} flexShrink={0} gap='$10'>
                <Square size='$36' br='$2' bg='white' ai='center' jc='center'>
                  <FileClipIconSvg />
                </Square>
                <YStack f={1}>
                  <Typography size='$12' col='#7D7D7D' mb='$2'>
                    {t('services.category')}
                  </Typography>
                  <Typography size='$12' medium col='#000'>
                    {letterData?.category}
                  </Typography>
                </YStack>
              </XStack>
              <XStack f={1} flexShrink={0} gap='$10'>
                <Square size='$36' br='$2' bg='white' ai='center' jc='center'>
                  <TimeCalendarIcon />
                </Square>
                <YStack f={1}>
                  <Typography size='$12' col='#7D7D7D' mb='$2'>
                    {t('services.lastUpdate')}
                  </Typography>
                  <Typography size='$12' medium col='#000'>
                    {letterData?.lastUpdateDate
                      ? moment(letterData?.lastUpdateDate).format('DD/MM/YYYY')
                      : ''}
                  </Typography>
                </YStack>
              </XStack>
            </XStack>
          </YStack>
          <YStack
            f={1}
            bg='#F8F8F8'
            br='$3'
            px='$16'
            mt='$15'
            gap='$20'
            py='$14'
          >
            <YStack ai='center' gap='$10'>
              <XStack f={1} flexShrink={0} gap='$10'>
                <Square size='$36' br='$2' bg='white' ai='center' jc='center'>
                  <BankIconSvg />
                </Square>
                <YStack f={1}>
                  <Typography size='$12' col='#7D7D7D' mb='$2'>
                    {t('services.submittalTo')}
                  </Typography>
                  <Typography size='$12' medium col='#000'>
                    {letterData?.submittalToDisplayValue}
                  </Typography>
                </YStack>
              </XStack>
              <XStack f={1} flexShrink={0} gap='$10'>
                <Square size='$36' br='$2' bg='white' ai='center' jc='center'>
                  <CodeIconSvg />
                </Square>
                <YStack f={1}>
                  <Typography size='$12' col='#7D7D7D' mb='$2'>
                    {t('services.code')}
                  </Typography>
                  <Typography size='$12' medium col='#000'>
                    {letterData?.documentCode}
                  </Typography>
                </YStack>
              </XStack>
              <XStack f={1} flexShrink={0} gap='$10'>
                <Square size='$36' br='$2' bg='white' ai='center' jc='center'>
                  <GlobeIconSvg />
                </Square>
                <YStack f={1}>
                  <Typography size='$12' col='#7D7D7D' mb='$2'>
                    {t('services.country')}
                  </Typography>
                  <Typography size='$12' medium col='#000'>
                    {letterData?.country}
                  </Typography>
                </YStack>
              </XStack>
            </YStack>
          </YStack>
          {!!attachment && (
            <YStack
              f={1}
              bg='#F8F8F8'
              br='$3'
              px='$16'
              mt='$10'
              gap='$20'
              py='$14'
            >
              <XStack ai='center' gap='$10'>
                <XStack f={1} flexShrink={0} gap='$10'>
                  <Square size='$36' br='$2' bg='white' ai='center' jc='center'>
                    <AttachedIconSvg />
                  </Square>
                  <YStack f={1}>
                    <Typography size='$12' col='#7D7D7D' mb='$2'>
                      {attachment?.name}
                    </Typography>
                    <XStack ai='center' gap='$10'>
                      <XStack
                        ai='center'
                        gap='$5'
                        disabled={isLoading || isPending}
                        onPress={() => {
                          mutate({
                            attachmentId: attachment?.attachmentId as number,
                            documentRecordId: +id,
                            docType: attachment?.contentType as string,
                          });
                        }}
                      >
                        <Typography
                          size='$14'
                          medium
                          col='#0085FF'
                          textDecorationLine='underline'
                        >
                          {t('inbox.download')}
                        </Typography>
                        {isPending && <DefaultSpinner size={20} />}
                      </XStack>
                      <XStack
                        ai='center'
                        gap='$5'
                        disabled={isLoading || isPending}
                        onPress={() => {
                          router.navigate(
                            `/private/services/salaryCertificate/preview/${id}`
                          );
                        }}
                      >
                        <Typography
                          size='$14'
                          medium
                          col='#0085FF'
                          textDecorationLine='underline'
                        >
                          {t('task.previewFile')}
                        </Typography>
                      </XStack>
                    </XStack>
                  </YStack>
                </XStack>
              </XStack>
            </YStack>
          )}
        </YStack>
      </ScrollView>
    </YStack>
  );
};

export default MyRequestDetail;

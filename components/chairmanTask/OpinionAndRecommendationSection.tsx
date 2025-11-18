import { RecommendationIconSvg, TechnicalFeedbackIconSvg } from 'assets/icons';
import { truncate } from 'lodash';
import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { XStack, YStack } from 'tamagui';
import { IChairmanTaskDetail } from 'types & schemas/chairmanTasks/chairmanTasks.types';
import Typography from 'ui/typography';

interface IPropsType {
  taskDetail?: IChairmanTaskDetail | null;
}

const defaultShownWords = 200;

const OpinionAndRecommendationSection: FC<IPropsType> = ({ taskDetail }) => {
  const { t } = useTranslation();

  const [showOpinion, setShowOpinion] = useState(false);
  const [showRecommendation, setShowRecommendation] = useState(false);

  if (!taskDetail?.officeRecommendation && !taskDetail?.technicalOpinion) {
    return <></>;
  }

  return (
    <YStack mt='$25' boc='#F8F8F8' br='$3' bg='#F8F8F8' py='$20' px='$18'>
      <Typography size='$16' medium col='#000' mb='$17'>
        {taskDetail?.requestType === 2
          ? t('task.responseChairman')
          : t('task.technicalResponse')}
      </Typography>
      {taskDetail?.technicalOpinion ? (
        <XStack w='100%' gap='$10'>
          <TechnicalFeedbackIconSvg />
          <YStack f={1}>
            <Typography size='$12' color='#899B9B' mb='$3'>
              {taskDetail?.requestType === 1
                ? t('task.technicalOpinion')
                : t('task.technical_comments')}
            </Typography>
            <Typography
              size='$13'
              col='#000'
              onPress={() => {
                if (
                  taskDetail?.technicalOpinion &&
                  taskDetail?.technicalOpinion?.length > defaultShownWords
                ) {
                  setShowOpinion(!showOpinion);
                }
              }}
            >
              {truncate(taskDetail?.technicalOpinion, {
                length: showOpinion
                  ? taskDetail?.technicalOpinion?.length
                  : defaultShownWords,
                separator: '...',
              })}
              {taskDetail?.technicalOpinion?.length > defaultShownWords ? (
                <>
                  {showOpinion ? (
                    <Typography
                      paddingStart='$6'
                      size='$13'
                      medium
                      col='#0061E0'
                    >
                      {t('task.readLess')}
                    </Typography>
                  ) : (
                    <Typography
                      paddingStart='$6'
                      size='$13'
                      medium
                      col='#0061E0'
                    >
                      {t('task.readMore')}
                    </Typography>
                  )}
                </>
              ) : null}
            </Typography>
          </YStack>
        </XStack>
      ) : null}
      {taskDetail?.officeRecommendation ? (
        <XStack w='100%' gap='$10' mt='$18'>
          <RecommendationIconSvg />
          <YStack f={1}>
            <Typography size='$12' color='#899B9B' mb='$3'>
              {t('task.recommendation')}
            </Typography>
            <Typography
              size='$13'
              col='#000'
              onPress={() => {
                if (
                  taskDetail?.officeRecommendation &&
                  taskDetail?.officeRecommendation?.length > defaultShownWords
                ) {
                  setShowRecommendation(!showRecommendation);
                }
              }}
            >
              {truncate(taskDetail?.officeRecommendation, {
                length: showRecommendation
                  ? taskDetail?.officeRecommendation?.length
                  : defaultShownWords,
                separator: '',
              })}
              {taskDetail?.officeRecommendation?.length > defaultShownWords ? (
                <>
                  {showRecommendation ? (
                    <Typography
                      marginStart='$6'
                      size='$13'
                      medium
                      col='#0061E0'
                    >
                      {t('task.readLess')}
                    </Typography>
                  ) : (
                    <Typography
                      marginStart='$6'
                      size='$13'
                      medium
                      col='#0061E0'
                    >
                      {t('task.readMore')}
                    </Typography>
                  )}
                </>
              ) : null}
            </Typography>
          </YStack>
        </XStack>
      ) : null}
    </YStack>
  );
};

export default OpinionAndRecommendationSection;

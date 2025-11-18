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

const DivisionOpinionAndRecommendationSection: FC<IPropsType> = ({
  taskDetail,
}) => {
  const { t } = useTranslation();

  const [showOpinion, setShowOpinion] = useState(false);
  const [showRecommendation, setShowRecommendation] = useState(false);

  if (
    !taskDetail?.recommendationLevel1 &&
    !taskDetail?.technicalOpinionLevel1
  ) {
    return <></>;
  }

  return (
    <YStack mt='$25' boc='#F8F8F8' br='$3' bg='#F8F8F8' py='$20' px='$18'>
      <Typography size='$16' medium col='#000' mb='$17'>
        {t('task.technicalResponse')}
      </Typography>
      {taskDetail?.technicalOpinionLevel1 ? (
        <XStack w='100%' gap='$10'>
          <TechnicalFeedbackIconSvg />
          <YStack f={1}>
            <Typography size='$12' color='#899B9B' mb='$3'>
              {t('task.technicalOpinion')}
            </Typography>
            <Typography
              size='$13'
              col='#000'
              onPress={() => {
                if (
                  taskDetail?.technicalOpinionLevel1 &&
                  taskDetail?.technicalOpinionLevel1?.length > defaultShownWords
                ) {
                  setShowOpinion(!showOpinion);
                }
              }}
            >
              {truncate(taskDetail?.technicalOpinionLevel1, {
                length: showOpinion
                  ? taskDetail?.technicalOpinionLevel1?.length
                  : defaultShownWords,
                separator: '...',
              })}
              {taskDetail?.technicalOpinionLevel1?.length >
              defaultShownWords ? (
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
      {taskDetail?.recommendationLevel1 ? (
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
                  taskDetail?.recommendationLevel1 &&
                  taskDetail?.recommendationLevel1?.length > defaultShownWords
                ) {
                  setShowRecommendation(!showRecommendation);
                }
              }}
            >
              {truncate(taskDetail?.recommendationLevel1, {
                length: showRecommendation
                  ? taskDetail?.recommendationLevel1?.length
                  : defaultShownWords,
                separator: '',
              })}
              {taskDetail?.recommendationLevel1?.length > defaultShownWords ? (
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

export default DivisionOpinionAndRecommendationSection;

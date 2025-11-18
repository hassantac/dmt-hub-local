import ChairmanTaskManagement from 'components/chairmanTask/ChairmanTaskManagement';
import { useLocalSearchParams } from 'expo-router';
import useCDWidgetPrivilege from 'hooks/useCDWidgetPrivilege';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { YStack } from 'tamagui';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import TabRenderer, { ITab } from 'ui/general/TabRenderer';

type IParamsType = {
  requestTypeId: string;
};

const ChairmanTasks = () => {
  const { top } = useSafeAreaInsets();
  const [t] = useTranslation();
  const { requestTypeId } = useLocalSearchParams<IParamsType>();

  const { CDWidgetPrivilege } = useCDWidgetPrivilege();

  const [active, setActive] = useState(requestTypeId ? +requestTypeId : 1);

  const tabsList: ITab[] = useMemo(
    () => [
      ...(CDWidgetPrivilege?.taskManagement
        ? [
            {
              id: 1,
              name: t('task.taskManagement'),
            },
          ]
        : []),
      ...(CDWidgetPrivilege?.emiratiAffairs
        ? [
            {
              id: 2,
              name: t('task.emiratiAffairs'),
            },
          ]
        : []),
    ],
    [CDWidgetPrivilege]
  );

  return (
    <YStack f={1} pt={top} bg='#fff'>
      <PrimaryHeader hasBackBtn title={t('task.chairmanTasks')} />
      <TabRenderer
        activeTab={active}
        onChangeTab={val => setActive(val as number)}
        tabs={tabsList}
      />
      {CDWidgetPrivilege?.taskManagement ||
      CDWidgetPrivilege?.emiratiAffairs ? (
        <ChairmanTaskManagement requestType={active} />
      ) : null}
    </YStack>
  );
};

export default ChairmanTasks;

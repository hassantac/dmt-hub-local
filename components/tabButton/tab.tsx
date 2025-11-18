import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TouchableOpacity } from 'react-native';
import { YStack, XStack } from 'tamagui';
import Typography from 'ui/typography';

const TabButton = () => {
  const [activeTab, setActiveTab] = useState('inbox');
  const [t] = useTranslation();
  return (
    <YStack p='$16'>
      <XStack bg='#F5F5F5' br='$3'>
        <XStack f={1} ai='center' justifyContent='space-between'>
          <TouchableOpacity
            style={{
              backgroundColor:
                activeTab === 'inbox' ? '#00A2A0' : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 11,
              borderRadius: 10,
              width: '50%',
              flex: 1,
            }}
            onPress={() => setActiveTab('inbox')}
          >
            <Typography
              size='$14'
              semiBold
              col={activeTab === 'inbox' ? 'white' : 'black'}
            >
              {t('services.myInbox')}
            </Typography>
          </TouchableOpacity>
          <TouchableOpacity
            style={{
              backgroundColor:
                activeTab === 'request' ? '#00A2A0' : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 12,
              borderRadius: 10,
              width: '50%',
              flex: 1,
            }}
            onPress={() => setActiveTab('request')}
          >
            <Typography
              size='$14'
              semiBold
              col={activeTab === 'request' ? 'white' : 'black'}
            >
              {t('services.myRequest')}
            </Typography>
          </TouchableOpacity>
        </XStack>
      </XStack>
    </YStack>
  );
};

export default TabButton;

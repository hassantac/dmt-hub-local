import { FC } from 'react';
import { ActivityIndicator } from 'react-native';
import { MentionSuggestionsProps } from 'react-native-controlled-mentions';
import { ScrollView, XStack, YStack } from 'tamagui';
import Typography from 'ui/typography';

const RenderHashSuggestions: FC<MentionSuggestionsProps> = ({
  keyword,
  onSuggestionPress,
}) => {
  // const { data: hashTagsData = [], isLoading } = useQuery({
  //   queryKey: ["/get/hashtags", keyword],
  //   queryFn: () => axios.get(`/hashtags/${keyword}`),
  //   select: (res: AxiosApiResponse<IHashTagAPIResponse[]>) => {
  //     return res.data.data.map((item) => ({
  //       id: String(item.id),
  //       name: item.name,
  //       usage: `${item.value} ${item.value === 1 ? "post" : "posts"}`,
  //     }));
  //   },
  //   enabled: !!keyword,
  // });

  if (keyword == null) {
    return null;
  }

  return (
    <YStack
      // top={
      //   Dimensions.get("screen").height - Dimensions.get("screen").height / 1.1
      // }
      // left={Dimensions.get("screen").width / 4}
      bw='$1'
      boc='$gray/200'
      w='$180'
      h='$60'
      br='$3'
      // pos="absolute"
      p='$10'
    >
      <ScrollView keyboardShouldPersistTaps='always'>
        {false && (
          <XStack jc='center' ai='center'>
            <ActivityIndicator color='#172B4D' />
          </XStack>
        )}
        {/* {hashTagsData.map((item) => (
          <YStack
            mb="$10"
            gap="$5"
            key={item.id}
            onPress={() => onSuggestionPress({ id: item.id, name: item.name })}
          >
            <Typography size="$12" medium>
              {item.name}
            </Typography>
            <Typography size="$10" col="$gray/500">
              {item.usage}
            </Typography>
          </YStack>
        ))} */}
        <YStack
          mb='$10'
          gap='$5'
          key='new'
          onPress={() => onSuggestionPress({ id: 'new', name: keyword })}
        >
          <Typography size='$12' medium>
            {keyword}
          </Typography>
          <Typography size='$10' col='$gray/500'>
            press to create
          </Typography>
        </YStack>
      </ScrollView>
    </YStack>
  );
};

export default RenderHashSuggestions;

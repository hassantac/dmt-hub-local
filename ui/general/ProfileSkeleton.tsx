import { FC } from 'react';
import { YStack } from 'tamagui';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';
import { LinearGradient } from 'expo-linear-gradient';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

interface ProfileSkeletonProps {
  profileSize?: number;
  containerHeight?: number;
  containerWidth?: string | number;
  containerBorderRadius?: number;
  marginBottom?: number;
}

const ProfileSkeleton: FC<ProfileSkeletonProps> = ({
  profileSize = 60,
  containerHeight = 120,
  containerWidth = '100%',
  containerBorderRadius = 16,
}) => {
  return (
    <YStack
      height={containerHeight}
      width={containerWidth}
      backgroundColor='#F1F1F1'
      borderRadius={containerBorderRadius}
      position='relative'
      marginBottom={16}
      padding={16}
    >
      <ShimmerPlaceholder
        shimmerColors={['#E8E8E8', '#F8F8F8', '#E8E8E8']}
        width={profileSize + 20}
        location={[0.3, 0.5, 0.7]}
        shimmerWidthPercent={0.5}
        style={{
          position: 'absolute',
          top: profileSize / 3,
          left: 16,
          height: profileSize,
          width: profileSize,
          borderRadius: profileSize / 2,
        }}
      />
    </YStack>
  );
};

export default ProfileSkeleton;

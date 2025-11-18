import React, { FC } from 'react';
import { Dimensions, Text } from 'react-native';
import { YStack } from 'tamagui';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';
import { LinearGradient } from 'expo-linear-gradient';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

interface CustomSkeletonProps {
  height: number | string;
  width?: number | string;
  borderRadius?: number;
  marginBottom?: number | string; 
}

const CustomSkeleton: FC<CustomSkeletonProps> = ({
  height,
  width = '100%',
  borderRadius = 16,
  marginBottom = 16,
}) => {
  return (
    <YStack
      height={height}
      width={width}
      marginBottom={marginBottom}
      borderRadius={borderRadius}
      overflow="hidden"
      backgroundColor="#F8F8F8"
    >
      <ShimmerPlaceholder
      shimmerColors={['#E0E0E0', '#F8F8F8', '#E0E0E0']}
      width={300}
      location={[0.3, 0.5, 0.7]}
      shimmerWidthPercent={0.5}
        style={{
          height: '100%',
          width: '100%',
          borderRadius: borderRadius,
        }}
      />
    </YStack>
  );
};

export default CustomSkeleton;

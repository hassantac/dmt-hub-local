import React from 'react';
import { Dimensions } from 'react-native';
import Svg, { Path, G } from 'react-native-svg';
import { XStack, XStackProps, YStack, YStackProps, ZStack } from 'tamagui';
import Typography, { TypographyCoreProps } from 'ui/typography';

export interface ProgressSegment {
  percentage: number;
  color: string;
}

interface SemicircleProgressProps {
  segments: ProgressSegment[];
  size?: number;
  strokeWidth?: number;
  totalValue?: number;
  centerText?: string;
  centerSubtext?: string;
  gapSize?: number;
  ContainerProps?: XStackProps;
  CenterTextContainer?: YStackProps;
  CenterTextProps?: TypographyCoreProps;
  CenterSubTextProps?: TypographyCoreProps;
}

const SemicircleProgress: React.FC<SemicircleProgressProps> = ({
  segments,
  size = Dimensions.get('window').width * 0.8,
  strokeWidth = 24,
  centerText,
  centerSubtext,
  gapSize = 2,
  ContainerProps = {},
  CenterTextContainer = {},
  CenterTextProps = {},
  CenterSubTextProps = {},
}) => {
  const width = size;
  const height = size / 2;
  const radius = width / 2 - strokeWidth;
  const center = { x: width / 2, y: height };

  // Minimum segment angle to prevent visual issues
  const MIN_SEGMENT_ANGLE = 0.05; // Approximately 3 degrees
  const gapInRadians = (gapSize * Math.PI) / 180;

  // Filter out zero-value segments and calculate total
  const validSegments = segments.filter(segment => segment.percentage > 0);
  const total = validSegments.reduce(
    (sum, segment) => sum + segment.percentage,
    0
  );

  // If no valid segments, return null or a default state
  if (validSegments.length === 0) {
    return (
      <XStack ai='center' {...ContainerProps}>
        <ZStack pos='relative' style={{ width, height }}>
          <Svg width={width} height={height}>
            <Path
              d={`
                M ${center.x - radius} ${center.y}
                A ${radius} ${radius} 0 0 1 ${center.x + radius} ${center.y}
              `}
              stroke='#E0E0E0'
              strokeWidth={strokeWidth}
              fill='none'
            />
          </Svg>
          <YStack
            pos='absolute'
            l='$0'
            r='$0'
            b='$10'
            ai='center'
            gap='$4'
            {...CenterTextContainer}
          >
            {centerText && (
              <Typography size={32} bold col='#1D1C1C' {...CenterTextProps}>
                {centerText}
              </Typography>
            )}
            {centerSubtext && (
              <Typography size='$14' col='#6A6A6A' {...CenterSubTextProps}>
                {centerSubtext}
              </Typography>
            )}
          </YStack>
        </ZStack>
      </XStack>
    );
  }

  const totalGaps = (validSegments.length - 1) * gapInRadians;
  const availableAngle = Math.PI - totalGaps;

  const getSegmentPath = (startAngle: number, endAngle: number): string => {
    const start = {
      x: center.x + radius * Math.cos(startAngle - Math.PI),
      y: center.y + radius * Math.sin(startAngle - Math.PI),
    };

    const end = {
      x: center.x + radius * Math.cos(endAngle - Math.PI),
      y: center.y + radius * Math.sin(endAngle - Math.PI),
    };

    const deltaAngle = endAngle - startAngle;
    const largeArcFlag = deltaAngle > Math.PI ? '1' : '0';
    const sweepFlag = '1'; // Always sweep in the positive direction

    return `
      M ${start.x} ${start.y}
      A ${radius} ${radius} 0 ${largeArcFlag} ${sweepFlag} ${end.x} ${end.y}
    `;
  };

  const generateSegments = () => {
    let currentAngle = 0;
    return validSegments.map((segment, index) => {
      // Calculate segment angle with minimum threshold
      const rawSegmentAngle = (segment.percentage / total) * availableAngle;
      const segmentAngle = Math.max(rawSegmentAngle, MIN_SEGMENT_ANGLE);

      const path = getSegmentPath(currentAngle, currentAngle + segmentAngle);

      // Add gap after segment (except for last segment)
      currentAngle +=
        segmentAngle + (index < validSegments.length - 1 ? gapInRadians : 0);

      return (
        <Path
          key={index}
          d={path}
          stroke={segment.color}
          strokeWidth={strokeWidth}
          fill='none'
        />
      );
    });
  };

  return (
    <XStack ai='center' {...ContainerProps}>
      <ZStack pos='relative' style={{ width, height }}>
        <Svg width={width} height={height}>
          <G>{generateSegments()}</G>
        </Svg>
        <YStack
          pos='absolute'
          l='$0'
          r='$0'
          b='$10'
          ai='center'
          gap='$4'
          {...CenterTextContainer}
        >
          {centerText && (
            <Typography size={32} bold col='#1D1C1C' {...CenterTextProps}>
              {centerText}
            </Typography>
          )}
          {centerSubtext && (
            <Typography size='$14' col='#6A6A6A' {...CenterSubTextProps}>
              {centerSubtext}
            </Typography>
          )}
        </YStack>
      </ZStack>
    </XStack>
  );
};

export default SemicircleProgress;
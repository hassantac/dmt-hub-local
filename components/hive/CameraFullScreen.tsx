import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { CameraView, CameraProps } from 'expo-camera';
import { PropsWithChildren, forwardRef } from 'react';
import { screenWidth } from 'utils/screenDimensions';

const CameraFullScreen = forwardRef<
  CameraView,
  PropsWithChildren & CameraProps
>(({ children, ...props }, ref) => {
  const { cameraStyle } = useFullScreenCameraStyle();

  return (
    <>
      <CameraView ref={ref} style={[styles.cover, cameraStyle]} {...props} />
      <View style={[styles.cover, { zIndex: 999, width: screenWidth }]}>
        {children}
      </View>
    </>
  );
});

export default CameraFullScreen;

const styles = StyleSheet.create({
  cover: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    left: 0,
  },
});

function useFullScreenCameraStyle(ratio: number = 3 / 4): {
  cameraStyle: { [key: string]: number | undefined };
  contentStyle: { [key: string]: number | undefined };
} {
  const window = useWindowDimensions();
  const isPortrait = window.height >= window.width;
  let cameraStyle: { [key: string]: number | undefined } = {};
  let contentStyle: { [key: string]: number | undefined } = {};

  if (isPortrait) {
    const widthByRatio = window.height * ratio;
    const widthOffsetByRatio = -((widthByRatio - window.width) / 2);

    cameraStyle = { left: widthOffsetByRatio, right: widthOffsetByRatio };
    contentStyle = { left: -widthOffsetByRatio, right: -widthOffsetByRatio };
  } else {
    const heightByRatio = window.width * ratio;
    const heightOffsetByRatio = -((heightByRatio - window.height) / 2);

    cameraStyle = { top: heightOffsetByRatio, bottom: heightOffsetByRatio };
    contentStyle = { top: -heightOffsetByRatio, bottom: -heightOffsetByRatio };
  }

  return { cameraStyle, contentStyle };
}

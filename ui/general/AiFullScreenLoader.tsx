import { FC } from 'react';
import { Modal } from 'react-native';
import { Circle, XStack, XStackProps } from 'tamagui';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';

interface IPropsType {
  isLoading: boolean;
  ContainerProps?: XStackProps;
}

const AiFullScreenLoader: FC<IPropsType> = ({
  isLoading,
  ContainerProps = {},
}) => {
  return (
    <Modal animationType='fade' transparent visible={isLoading}>
      <XStack
        f={1}
        ai='center'
        jc='center'
        bg='rgba(255,255,255,0.79)'
        {...ContainerProps}
      >
        <Circle size='$64' bg='rgba(255,255,255,0.9)' ai='center' jc='center'>
          <DefaultSpinner name='BallTrianglePath' />
        </Circle>
      </XStack>
    </Modal>
  );
};

export default AiFullScreenLoader;

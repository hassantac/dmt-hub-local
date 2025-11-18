import { FC } from 'react';
import LoaderKit from 'react-native-loader-kit';

export interface ISpinnerPropsType {
  size?: number;
  name?: string;
  color?: string;
}

const DefaultSpinner: FC<ISpinnerPropsType> = ({
  size = 30,
  name = 'BallPulse',
  color = '#00A2A0',
}) => {
  return (
    <LoaderKit
      shouldRasterizeIOS
      style={{ width: size, height: size }}
      name={name}
      color={color}
    />
  );
};

export default DefaultSpinner;

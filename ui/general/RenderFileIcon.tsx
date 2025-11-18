import {
  DocIconSvg,
  GenericFileIcon,
  JpgIconSvg,
  PdfIconSvg,
  PngIconSvg,
} from 'assets/icons';
import { includes } from 'lodash';
import { FC } from 'react';

interface IPropsType {
  fileType: string;
  color?: string;
  size?: number;
}

const RenderFileIcon: FC<IPropsType> = ({
  fileType,
  color = '#28303F',
  size = 40,
}) => {
  return (
    <>
      {includes(fileType, 'pdf') ? (
        <PdfIconSvg color={color} size={size} />
      ) : includes(fileType, 'docs') || includes(fileType, 'docx') ? (
        <DocIconSvg color={color} size={size} />
      ) : includes(fileType, 'png') ? (
        <PngIconSvg color={color} size={size} />
      ) : includes(fileType, 'jpg') || includes(fileType, 'jpeg') ? (
        <JpgIconSvg color={color} size={size} />
      ) : (
        <GenericFileIcon color={color} size={size} />
      )}
    </>
  );
};

export default RenderFileIcon;

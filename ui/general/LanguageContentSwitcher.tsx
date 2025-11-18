import { FC } from 'react';
import i18n from 'utils/i18n';

interface IPropsType {
  titleEn?: string;
  titleAr?: string;
}

const LanguageContentSwitcher: FC<IPropsType> = ({ titleAr, titleEn }) => {
  return <>{i18n.language === 'ar' ? titleAr ?? titleEn : titleEn}</>;
};

export default LanguageContentSwitcher;

import moment, { Moment, MomentFormatSpecification, MomentInput } from 'moment';
import { I18nManager } from 'react-native';
import 'moment/min/locales';

const dMoment = (
  date: MomentInput,
  format?: MomentFormatSpecification
): Moment => {
  return I18nManager.isRTL
    ? moment(date, format).locale('ar-sa')
    : moment(date, format);
};

export default dMoment;

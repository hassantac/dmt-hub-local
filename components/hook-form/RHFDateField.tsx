import { OutlineDateCalendar } from 'assets/icons';
import moment from 'moment';
import { FC, useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Keyboard } from 'react-native';
import DateTimePickerModal, {
  ReactNativeModalDateTimePickerProps,
} from 'react-native-modal-datetime-picker';
import DateField, { DateFieldPropTypes } from 'ui/forms/DateField';

interface PropTypes
  extends Omit<DateFieldPropTypes, 'errorMessage' | 'hasError' | 'value'> {
  name: string;
  defaultValue?: any;
  onChange?: (date: string) => void;
  pickerProps?: Omit<
    ReactNativeModalDateTimePickerProps,
    'onConfirm' | 'onCancel'
  >;
  showTodayTomorrowCheckBoxes?: boolean;
}

const RHFDateField: FC<PropTypes> = ({
  name,
  defaultValue,
  endIcon,
  mode = 'date',
  pickerProps = {},
  onChange,
  showTodayTomorrowCheckBoxes = false,
  ...props
}) => {
  const [open, setOpen] = useState(false);
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultValue ?? ''}
      render={({ field, fieldState: { error } }) => {
        return (
          <>
            <DateField
              onPress={() => {
                Keyboard.dismiss();
                setOpen(true);
              }}
              {...props}
              {...field}
              mode={mode}
              hasError={!!error}
              endIcon={!!endIcon ? endIcon : <OutlineDateCalendar />}
              errorMessage={error?.message ?? ''}
              showTodayTomorrowCheckBoxes={showTodayTomorrowCheckBoxes}
              onPressTodayTomorrow={(type, value) => {
                if (value === true) {
                  const localDate =
                    type === 'today' ? moment() : moment().add(1, 'days');
                  const localISO = moment(localDate).format(
                    'YYYY-MM-DDTHH:mm:ss.SSSZ'
                  );
                  field.onChange(localISO);
                  if (!!onChange) {
                    onChange(localISO);
                  }
                } else {
                  field.onChange('');
                  if (!!onChange) {
                    onChange('');
                  }
                }
              }}
            />
            <DateTimePickerModal
              {...pickerProps}
              isVisible={open}
              mode={mode}
              date={field?.value ? new Date(field?.value) : new Date()}
              onConfirm={date => {
                const localDate = moment(date);
                // Create an ISO string that represents the local time
                const localISO = moment(localDate).format(
                  'YYYY-MM-DDTHH:mm:ss.SSSZ'
                );
                field.onChange(localISO);
                if (!!onChange) {
                  onChange(localISO);
                }
                setTimeout(() => {
                  setOpen(false);
                }, 0);
              }}
              onCancel={() => {
                setOpen(false);
              }}
            />
          </>
        );
      }}
    />
  );
};

export default RHFDateField;

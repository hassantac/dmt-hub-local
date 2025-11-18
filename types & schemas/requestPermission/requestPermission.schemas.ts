import moment from 'moment';
import { z } from 'zod';

export const requestPermissionFormSchema = z.object({
  permId: z.string().min(1, { message: 'message.pleaseSelectPermissionType' }),
  permDate: z.string().min(1, { message: 'message.pleaseSelectDate' }),
  endDate: z.string().optional(),
  fromTime: z.string().optional(),
  toTime: z.string().optional(),
  isFlexible: z.boolean(),
  flexibleTimeHours: z.string().optional(),
  flexibleTimeMinutes: z.string().optional(),
  isForPeriod: z.boolean(),
  isFullDay: z.boolean(),
  remark: z.string().optional(),
});

export const createDynamicPermissionFormSchema = (
  isRemarkRequired: boolean
) => {
  return requestPermissionFormSchema
    .extend({
      remark: isRemarkRequired
        ? z.string().min(1, { message: 'message.remarkIsRequired' })
        : z.string(),
    })
    .refine(
      data => {
        if (data?.isFlexible && !data?.isFullDay) {
          if (!data?.flexibleTimeMinutes) {
            return data.flexibleTimeHours && +data?.flexibleTimeHours < 25;
          }
        }
        return true;
      },
      {
        message: 'message.thisFieldIsMandatoryOrInvalidValue',
        path: ['flexibleTimeHours'],
      }
    )
    .refine(
      data => {
        if (data?.isFlexible && !data?.isFullDay) {
          if (!data?.flexibleTimeHours) {
            return data.flexibleTimeMinutes && +data?.flexibleTimeMinutes < 61;
          }
        }
        return true;
      },
      {
        message: 'message.thisFieldIsMandatoryOrInvalidValue',
        path: ['flexibleTimeMinutes'],
      }
    )
    .refine(
      data => {
        if (!data.isFlexible && !data.isFullDay) {
          return data.fromTime;
        }
        return true;
      },
      {
        message: 'message.thisFieldIsMandatory',
        path: ['fromTime'],
      }
    )
    .refine(
      data => {
        if (!data.isFlexible && !data.isFullDay) {
          return data.toTime;
        }
        return true;
      },
      {
        message: 'message.thisFieldIsMandatory',
        path: ['toTime'],
      }
    )
    .refine(
      data => {
        if (data.isForPeriod) {
          return data.endDate;
        }
        return true;
      },
      {
        message: 'message.thisFieldIsMandatory',
        path: ['endDate'],
      }
    )
    .refine(
      data => {
        if (data.isForPeriod && data?.endDate) {
          const start = moment(data.permDate);
          const end = moment(data.endDate);
          return end.isAfter(start);
        }
        return true;
      },
      {
        message: 'message.endDateMustBeAfterStartDate',
        path: ['endDate'],
      }
    );
};

// Usage example
export const usePermissionFormSchema = (isRemarkRequired: boolean) => {
  return createDynamicPermissionFormSchema(isRemarkRequired);
};

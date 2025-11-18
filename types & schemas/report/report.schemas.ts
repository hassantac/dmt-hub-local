import moment from 'moment';
import { z } from 'zod';

export const reportFormSchema = z
  .object({
    startDate: z
      .string()
      .min(1, { message: 'message.pleaseSelectStartDate' })
      .default(''),
    endDate: z
      .string()
      .min(1, { message: 'message.pleaseSelectEndDate' })
      .default(''),
  })
  .refine(
    data => {
      const start = moment(data.startDate);
      const end = moment(data.endDate);
      return end.isAfter(start);
    },
    {
      message: 'message.endDateMustBeAfterStartDate',
      path: ['endDate'],
    }
  );

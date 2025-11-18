import { z } from 'zod';
import moment from 'moment';

export const useLeaveRequestFormSchema = (
  isCommentsRequired: boolean = false,
  isReasonRequired: boolean = false,
  isStartDateRequired: boolean = true,
  isEndDateRequired: boolean = false,
  weekendValidations: boolean = true,
  additionalFieldsRequired: Record<string, boolean> = {}
) => {
  const baseSchema = z
    .object({
      absenceTypeId: z
        .string()
        .min(1, { message: 'message.pleaseSelectAbsenceType' }),
      assignmentId: z
        .string()
        .min(1, { message: 'message.pleaseSelectBusinessTitle' }),
      absenceStartDate: isStartDateRequired
        ? z.string().min(1, { message: 'message.pleaseSelectStartDate' })
        : z.string().optional(),
      absenceEndDate: isEndDateRequired
        ? z.string().min(1, { message: 'message.pleaseSelectEndDate' })
        : z.string().optional(),
      reason: isReasonRequired
        ? z.string().min(1, { message: 'message.pleaseSelectReason' })
        : z.string().optional(),
      comments: isCommentsRequired
        ? z.string().min(1, { message: 'message.thisFieldIsMandatory' })
        : z.string().optional(),
      attachments: z.array(z.any()).optional(),
      additionalFields: z.record(z.any()).optional(),
    })
    .refine(
      data => {
        if (data.absenceStartDate && data.absenceEndDate) {
          const start = moment(data.absenceStartDate).startOf('day');
          const end = moment(data.absenceEndDate).startOf('day');
          // ✅ Allow same day, ❌ disallow earlier day
          end.isSameOrAfter(start);
          return end.isSameOrAfter(start);
        }
        return true;
      },
      {
        message: 'message.endDateMustBeAfterStartDate',
        path: ['absenceEndDate'],
      }
    );

  // Add dynamic validation for additional fields
  let finalSchema: any = baseSchema;

  Object.keys(additionalFieldsRequired).forEach(fieldName => {
    if (additionalFieldsRequired[fieldName]) {
      finalSchema = finalSchema.refine(
        (data: any) => {
          const value = data.additionalFields?.[fieldName];
          return value !== undefined && value !== null && value !== '';
        },
        {
          message: 'message.thisFieldIsMandatory',
          path: ['additionalFields', fieldName],
        }
      );
    }
  });
  if (weekendValidations) {
    // Add weekend validation for all absence types
    finalSchema = finalSchema.refine(
      (data: any) => {
        if (!data.absenceStartDate) return true;
        const startDate = moment(data.absenceStartDate);
        const dayOfWeek = startDate.day();
        // 0 = Sunday, 6 = Saturday
        return dayOfWeek !== 0 && dayOfWeek !== 6;
      },
      {
        message: 'message.weekendNotAllowed',
        path: ['absenceStartDate'],
      }
    );

    finalSchema = finalSchema.refine(
      (data: any) => {
        if (!data.absenceEndDate) return true;
        const endDate = moment(data.absenceEndDate);
        const dayOfWeek = endDate.day();
        // 0 = Sunday, 6 = Saturday
        return dayOfWeek !== 0 && dayOfWeek !== 6;
      },
      {
        message: 'message.weekendNotAllowed',
        path: ['absenceEndDate'],
      }
    );
  }

  return finalSchema;
};

export type LeaveRequestFormType = z.infer<
  ReturnType<typeof useLeaveRequestFormSchema>
>;

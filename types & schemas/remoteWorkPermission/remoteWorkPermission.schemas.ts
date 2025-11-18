import moment from 'moment';
import { z } from 'zod';

export const remoteWorkPermissionSchema = z.object({
  fromDate: z.string().min(1, { message: 'message.pleaseSelectStartDate' }),
  toDate: z.string().min(1, { message: 'message.pleaseSelectEndDate' }),
  lineManagerId: z.number().min(1, { message: 'message.selectManager' }),
  lineManagerName: z.string(),
  reason: z.string().optional(),
  sectorId: z.string().optional(),
  divisionId: z.string().optional(),
  centerId: z.string().optional(),
  grade: z.string().optional(),
  title: z.string().optional(),
});

export const createDynamicWorkPermissionSchema = (isForOrg1: boolean) => {
  return remoteWorkPermissionSchema
    .extend({
      sectorId: isForOrg1
        ? z.string().min(1, { message: 'message.selectSector' })
        : z.string(),
      divisionId: isForOrg1
        ? z.string().min(1, { message: 'message.selectDivision' })
        : z.string(),
      grade: isForOrg1
        ? z.string().min(1, { message: 'message.addGrade' })
        : z.string(),
      title: isForOrg1
        ? z.string().min(1, { message: 'message.addRemoteTitle' })
        : z.string(),
    })
    .refine(
      data => {
        const start = moment(data.fromDate);
        const end = moment(data.toDate);
        return end.isSame(start, 'day') || end.isAfter(start);
      },
      {
        message: 'message.endDateMustBeAfterStartDate',
        path: ['toDate'],
      }
    )
    .refine(
      data => {
        if (isForOrg1 && data.sectorId === '7') {
          return !!data.centerId && data.centerId.trim() !== '';
        }
        return true;
      },
      {
        message: 'message.selectCenter',
        path: ['centerId'],
      }
    );
};

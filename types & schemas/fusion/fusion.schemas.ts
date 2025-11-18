import { z } from 'zod';

export const fusionPerformActionSchema = (actionId: string) => {
  return z.object({
    comments:
      actionId === 'INFO_REQUEST' || actionId === 'INFO_SUBMIT'
        ? z.string().min(1, { message: 'message.thisFieldIsMandatory' })
        : z.string().optional(),
    assignee:
      actionId === 'REASSIGN' || actionId === 'INFO_REQUEST'
        ? z
            .array(
              z.object({
                email: z.string().min(1, 'label is required'),
                id: z.string().min(1, 'value is required'),
              })
            )
            .min(1, { message: 'home.selectAssignees' })
        : z
            .array(
              z.object({
                email: z.string().optional(),
                id: z.string().optional(),
              })
            )
            .optional(),
  });
};

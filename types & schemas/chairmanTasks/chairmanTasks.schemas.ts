import { z } from 'zod';

export const addChairmanTask = z.object({
  requestType: z.number(),
  title: z.string(),
  action: z.string(),
  dueDate: z.string(),
  priority: z.number(),
  confidential: z.boolean(),
  sendCopy: z.boolean(),
  assigneeToId: z.string(),
});

export const useDynamicUpdateChairmanTaskSchema = (
  isAssigneeRequired: boolean,
  technicalFeedbackRequired: boolean,
  levelOneOpinionRequired: boolean
) => {
  return z.object({
    feedback: z.string().min(1, {
      message: technicalFeedbackRequired
        ? 'message.pleaseAddRecommendation'
        : 'message.pleaseAddFeedback',
    }),
    actionId: z.string().min(1, { message: 'message.pleaseAddAction' }),
    assigneeToId: isAssigneeRequired
      ? z.string().min(1, { message: 'message.pleaseSelectMemberToAssign' })
      : z.string(),
    technicalOpinion: technicalFeedbackRequired
      ? z.string().min(1, { message: 'message.pleaseAddOpinion' })
      : z.string(),
    technicalOpinionLevel1: levelOneOpinionRequired
      ? z.string().min(1, { message: 'message.pleaseAddOpinion' })
      : z.string(),
  });
};

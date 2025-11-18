import { z } from 'zod';

export const addTaskFormSchema = z.object({
  taskName: z
    .string()
    .min(1, { message: 'message.pleaseAddTaskName' })
    .default(''),
  taskMember: z
    .number()
    .min(1, { message: 'message.pleaseSelectMemberToAssign' }),
  taskDueDate: z
    .string()
    .datetime({ offset: true })
    .min(1, { message: 'message.pleaseSelectDueDate' })
    .default(''),
  description: z.string().default(''),
  topicId: z.number().optional(),
});

export const taskCommentSchema = z.object({
  comment: z
    .string()
    .min(1, { message: 'message.pleaseAddComment' })
    .default(''),
});
export const editTaskDescriptionSchema = z.object({
  description: z
    .string()
    .min(1, { message: 'message.thisFieldIsMandatory' })
    .default(''),
});

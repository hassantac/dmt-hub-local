import { z } from 'zod';
import { todoFormSchema } from './todo.schemas';

export type ITodoFormType = z.infer<typeof todoFormSchema>;

export type ITodoSaveApiType = {
  Description: string;
  Id?: number;
  Status?: number;
};

export type IStatusType = {
  code: string;
  value: string;
};

export type IUserTodo = {
  id: number;
  description: string;
  createdOn: number;
  status: number;
};

export type IToDoListType = {
  userToDoList: IUserTodo[];
  statuses: IStatusType[];
};

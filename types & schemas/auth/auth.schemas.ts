import { z } from 'zod';

export const loginFormSchema = z.object({
  email: z
    .string()
    .min(1, { message: 'message.pleaseAddYourEmail' })
    .email({ message: 'message.pleaseAddAValidEmail' })
    .default(''),
  password: z
    .string()
    .min(1, { message: 'message.pleaseAddPassword!' })
    .default(''),
});

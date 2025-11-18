import { z } from 'zod';

export const askHrFormSchema = (orgId: number) => {
  return z.object({
    expectedSection: z
      .string()
      .min(1, { message: 'message.pleaseSelectSection' })
      .default(''),
    inquiryType: z
      .string()
      .min(1, { message: 'message.pleaseSelectInquiryType' })
      .default(''),
    otherInquiryType: z.string().optional(),
    requestType:
      orgId === 5
        ? z.string().min(1, { message: 'message.pleaseSelectRequestType' })
        : z.string().default(''),
    inquiry: z.string().min(1, { message: 'message.thisFieldIsMandatory' }),
  });
};

import { z } from 'zod';

export const SalaryCertificateSchema = z.object({
  documentTypeId: z.string().min(1, { message: 'message.selectDocumentType' }),
  submittalTo: z.string().min(1, { message: 'message.selectSubmitTo' }),
});

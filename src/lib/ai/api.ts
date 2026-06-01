import { getBusinessAIProvider } from "@/src/lib/ai/providers";
import { CallAIProviderInput } from "@/src/types/ai";

export async function callAIProvider(input: CallAIProviderInput) {
  return getBusinessAIProvider().chat({
    userId: input.userId,
    businessId: input.businessId,
    messages: input.messages,
    context: input.context,
    taskType: input.taskType
  });
}

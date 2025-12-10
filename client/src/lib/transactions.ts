import { toast } from "sonner";
import type { TransactionResponse } from "ethers";

export async function trackTransaction(
  txPromise: Promise<TransactionResponse>,
  messages: {
    pending: string;
    success: string;
    error?: string;
  }
) {
  const toastId = toast.loading(messages.pending);

  try {
    const tx = await txPromise;
    
    toast.loading(`${messages.pending} - Waiting for confirmation...`, {
      id: toastId,
      description: `View on BaseScan: https://basescan.org/tx/${tx.hash}`,
    });

    const receipt = await tx.wait();

    if (receipt?.status === 1) {
      toast.success(messages.success, {
        id: toastId,
        description: `View on BaseScan: https://basescan.org/tx/${tx.hash}`,
      });
      return { success: true, receipt, hash: tx.hash };
    } else {
      throw new Error("Transaction failed");
    }
  } catch (error: any) {
    const errorMessage = messages.error || "Transaction failed";
    toast.error(errorMessage, {
      id: toastId,
      description: error.message || "Please try again",
    });
    return { success: false, error };
  }
}

export function getBaseScanLink(hash: string, type: 'tx' | 'address' = 'tx') {
  return `https://basescan.org/${type}/${hash}`;
}

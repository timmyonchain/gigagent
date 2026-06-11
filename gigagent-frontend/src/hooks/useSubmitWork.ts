import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { GIGAGENT_ADDRESS, GIGAGENT_ABI } from "../lib/contractABI";

export function useSubmitWork() {
  const { writeContract, data: hash, isPending, error, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } =
    useWaitForTransactionReceipt({ hash });

  function submitWork(jobId: bigint, submissionURI: string) {
    writeContract({
      address: GIGAGENT_ADDRESS,
      abi: GIGAGENT_ABI,
      functionName: "submitWork",
      args: [jobId, submissionURI],
    });
  }

  return { submitWork, isPending, isConfirming, isSuccess, error, hash, reset };
}

import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { GIGAGENT_ADDRESS, GIGAGENT_ABI } from "../lib/contractABI";

export function useApplyForJob() {
  const { writeContract, data: hash, isPending, error, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } =
    useWaitForTransactionReceipt({ hash });

  function applyForJob(jobId: bigint) {
    writeContract({
      address: GIGAGENT_ADDRESS,
      abi: GIGAGENT_ABI,
      functionName: "applyForJob",
      args: [jobId],
    });
  }

  return { applyForJob, isPending, isConfirming, isSuccess, error, hash, reset };
}

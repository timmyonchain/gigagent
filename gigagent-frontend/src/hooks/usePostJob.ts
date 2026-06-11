import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther } from "viem";
import { GIGAGENT_ADDRESS, GIGAGENT_ABI } from "../lib/contractABI";

export function usePostJob() {
  const { writeContract, data: hash, isPending, error, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess, data: receipt } =
    useWaitForTransactionReceipt({ hash });

  function postJob(description: string, deadlineUnix: bigint, budgetQIE: string) {
    writeContract({
      address: GIGAGENT_ADDRESS,
      abi: GIGAGENT_ABI,
      functionName: "postJob",
      args: [description, deadlineUnix],
      value: parseEther(budgetQIE),
    });
  }

  return { postJob, isPending, isConfirming, isSuccess, error, hash, reset, receipt };
}

import { useReadContract } from "wagmi";
import { GIGAGENT_ADDRESS, GIGAGENT_ABI } from "../lib/contractABI";

export function useGetJob(jobId: bigint | undefined) {
  return useReadContract({
    address: GIGAGENT_ADDRESS,
    abi: GIGAGENT_ABI,
    functionName: "getJob",
    args: jobId !== undefined ? [jobId] : undefined,
    query: { enabled: jobId !== undefined },
  });
}

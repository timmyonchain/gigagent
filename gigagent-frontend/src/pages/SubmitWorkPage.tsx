import { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAccount } from "wagmi";
import { useReadContract } from "wagmi";
import { formatEther } from "viem";
import { useSubmitWork } from "../hooks/useSubmitWork";

// ─── Contract config ──────────────────────────────

const GIGAGENT_ADDRESS = "0xD06B4A44127053cb053559995ad6c95229DA4995" as const;
const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

const GETJOB_ABI = [
  {
    name: "getJob",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "jobId", type: "uint256" }],
    outputs: [
      { name: "id",            type: "uint256"  },
      { name: "client",        type: "address"  },
      { name: "description",   type: "string"   },
      { name: "deadline",      type: "uint256"  },
      { name: "payment",       type: "uint256"  },
      { name: "freelancer",    type: "address"  },
      { name: "submissionURI", type: "string"   },
      { name: "status",        type: "uint8"    },
    ],
  },
] as const;

type JobResult = {
  id: bigint;
  client: `0x${string}`;
  description: string;
  deadline: bigint;
  payment: bigint;
  freelancer: `0x${string}`;
  submissionURI: string;
  status: number;
};

type AiResult = {
  passed: boolean;
  score: number;
  reasoning: string;
  txHash: string | null;
};

// ─── Shared styles ────────────────────────────────

const labelCls = "block text-xs font-mono text-[#051A24]/50 mb-1.5";
const inputCls =
  "w-full bg-[#051A24]/[0.04] border border-[#051A24]/10 rounded-xl px-4 py-3 text-sm text-[#051A24] placeholder:text-[#051A24]/30 outline-none focus:border-[#00C896]/60 transition";

const CARD_SHADOW = "0 0 0 0.5px rgba(0,0,0,0.05), 0 4px 30px rgba(0,0,0,0.08)";

function truncateHash(hash: string) {
  return `${hash.slice(0, 10)}...${hash.slice(-6)}`;
}

// ─── Main component ───────────────────────────────

export default function SubmitWorkPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { address: walletAddress } = useAccount();

  const urlJobId = searchParams.get("jobId");
  const parsedUrlJobId = urlJobId && /^\d+$/.test(urlJobId) ? parseInt(urlJobId) : null;

  const [jobId, setJobId]               = useState(urlJobId ?? "");
  const [workUrl, setWorkUrl]           = useState("");
  const [originalDesc, setOriginalDesc] = useState("");
  const [formError, setFormError]       = useState("");
  const [aiLoading, setAiLoading]       = useState(false);
  const [aiResult, setAiResult]         = useState<AiResult | null>(null);
  const [aiError, setAiError]           = useState("");

  // Snapshot of submission data to use in AI verify (captured at click time)
  const submissionSnap = useRef<{
    jobId: string;
    desc: string;
    url: string;
    addr: string;
  } | null>(null);

  // Fetch job details when navigated here with a jobId
  const { data: jobData } = useReadContract({
    address: GIGAGENT_ADDRESS,
    abi: GETJOB_ABI,
    functionName: "getJob",
    args: [BigInt(parsedUrlJobId ?? 0)],
    query: { enabled: parsedUrlJobId !== null && parsedUrlJobId > 0 },
  });

  // Auto-fill description from fetched job
  useEffect(() => {
    if (!jobData) return;
    const job = jobData as unknown as JobResult;
    if (job.description) setOriginalDesc(job.description);
  }, [jobData]);

  const {
    submitWork,
    isPending,
    isConfirming,
    isSuccess: workSubmitted,
    error: contractError,
    reset,
  } = useSubmitWork();

  // Once on-chain tx confirms, call AI verify
  const hasCalledAI = useRef(false);
  useEffect(() => {
    if (!workSubmitted || hasCalledAI.current || !submissionSnap.current) return;
    hasCalledAI.current = true;
    const snap = submissionSnap.current;

    async function verify() {
      setAiLoading(true);
      try {
        const res = await fetch("/api/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jobId: Number(snap.jobId),
            jobDescription: snap.desc,
            submissionURI: snap.url,
            freelancerAddress: snap.addr,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error((data as { error?: string }).error ?? "Verification failed");
        setAiResult({
          passed: (data as { verdict?: { passed?: boolean } }).verdict?.passed ?? false,
          score:  (data as { verdict?: { score?: number } }).verdict?.score ?? 0,
          reasoning: (data as { verdict?: { reasoning?: string } }).verdict?.reasoning ?? "",
          txHash: (data as { txHash?: string }).txHash ?? null,
        });
      } catch (err) {
        setAiError(err instanceof Error ? err.message : "Request failed");
      } finally {
        setAiLoading(false);
      }
    }

    void verify();
  }, [workSubmitted]);

  function handleSubmit() {
    setFormError("");
    setAiError("");
    const jIdNum = parseInt(jobId);
    if (!jobId || isNaN(jIdNum) || jIdNum <= 0) {
      setFormError("Enter a valid Job ID.");
      return;
    }
    if (!workUrl.trim()) {
      setFormError("Submission URL is required.");
      return;
    }
    if (!originalDesc.trim()) {
      setFormError("Job description is required for AI verification.");
      return;
    }

    // Snapshot the form values before the async flow starts
    submissionSnap.current = {
      jobId,
      desc: originalDesc.trim(),
      url: workUrl.trim(),
      addr: walletAddress ?? ZERO_ADDRESS,
    };
    hasCalledAI.current = false;
    reset();
    submitWork(BigInt(jIdNum), workUrl.trim());
  }

  const isBusy = isPending || isConfirming || aiLoading;

  let btnLabel = "Submit for AI Review";
  if (isPending)    btnLabel = "Waiting for wallet…";
  if (isConfirming) btnLabel = "Confirming on-chain…";
  if (aiLoading)    btnLabel = "AI is reviewing…";

  // Pre-fetched job summary card
  const prefetchedJob = parsedUrlJobId && jobData
    ? (jobData as unknown as JobResult)
    : null;
  const showJobSummary =
    prefetchedJob &&
    prefetchedJob.client &&
    prefetchedJob.client.toLowerCase() !== ZERO_ADDRESS;

  return (
    <div className="max-w-[560px] mx-auto px-6 py-12 pb-24">

      {/* Back button */}
      <button
        type="button"
        onClick={() => navigate("/jobs")}
        className="text-sm font-medium text-[#051A24] hover:opacity-60 transition-opacity cursor-pointer mb-8 flex items-center gap-1 focus-visible:outline-none"
      >
        ← Back to Jobs
      </button>

      {/* Header */}
      <p className="font-mondwest font-semibold text-[36px] text-[#051A24] leading-tight tracking-tight">
        Submit Work
      </p>
      <p className="text-sm text-[#273C46] mt-2">
        AI will review your submission against the job requirements.
      </p>

      {/* Job summary card (shown when navigated from a job page) */}
      {showJobSummary && prefetchedJob && (
        <div
          className="mt-6 bg-[#051A24]/[0.03] rounded-2xl px-5 py-4 border border-[#051A24]/[0.06]"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[10px] text-[#051A24]/40">
              Job #{String(prefetchedJob.id)}
            </span>
            <span className="font-mono text-xs text-[#00C896] font-medium">
              {parseFloat(formatEther(prefetchedJob.payment)).toFixed(2)} QIE
            </span>
          </div>
          <p className="text-sm text-[#051A24] leading-relaxed line-clamp-3">
            {prefetchedJob.description.slice(0, 150)}
            {prefetchedJob.description.length > 150 ? "…" : ""}
          </p>
        </div>
      )}

      {/* Form card */}
      <div
        className="bg-white rounded-[32px] p-8 mt-6"
        style={{ boxShadow: CARD_SHADOW }}
      >
        {/* Show AI verdict if available */}
        {aiResult ? (
          <div
            className={`rounded-[24px] p-6 border ${
              aiResult.passed
                ? "bg-[#00C896]/[0.06] border-[#00C896]/30"
                : "bg-red-50 border-red-200"
            }`}
          >
            {/* Score */}
            <div className="flex items-center gap-2 mb-3">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  aiResult.passed ? "bg-[#00C896]" : "bg-red-400"
                }`}
                aria-hidden="true"
              />
              <span
                className={`font-mono text-xs font-semibold uppercase ${
                  aiResult.passed ? "text-[#00C896]" : "text-red-500"
                }`}
              >
                {aiResult.passed ? "Passed" : "Needs Revision"}
              </span>
            </div>

            <p
              className={`font-mondwest text-3xl font-semibold mb-3 ${
                aiResult.passed ? "text-[#051A24]" : "text-red-600"
              }`}
            >
              {aiResult.score} / 100
            </p>

            <p className="text-sm text-[#273C46] leading-relaxed">
              {aiResult.reasoning}
            </p>

            {aiResult.passed && (
              <div className="mt-4 pt-4 border-t border-[#00C896]/20">
                <p className="text-sm font-medium text-[#00C896]">
                  Payment released on-chain.
                </p>
                {aiResult.txHash && (
                  <a
                    href={`https://testnet.qie.digital/tx/${aiResult.txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs text-[#00C896]/70 hover:text-[#00C896] transition-colors mt-1 block"
                  >
                    TX: {truncateHash(aiResult.txHash)}
                  </a>
                )}
              </div>
            )}

            {!aiResult.passed && (
              <p className="mt-3 text-xs text-[#273C46]/70">
                Payment held — address the feedback and resubmit.
              </p>
            )}
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-4">
              <div>
                <label className={labelCls}>Job ID</label>
                <input
                  type="number"
                  placeholder="e.g. 1"
                  value={jobId}
                  onChange={(e) => setJobId(e.target.value)}
                  className={inputCls}
                  disabled={isBusy}
                  min="1"
                  step="1"
                />
              </div>

              <div>
                <label className={labelCls}>Submission URL</label>
                <input
                  type="url"
                  placeholder="https://github.com/..."
                  value={workUrl}
                  onChange={(e) => setWorkUrl(e.target.value)}
                  className={inputCls}
                  disabled={isBusy}
                />
              </div>

              <div>
                <label className={labelCls}>Original Job Description</label>
                <textarea
                  rows={4}
                  placeholder="Paste the job description here so AI can verify your work…"
                  value={originalDesc}
                  onChange={(e) => setOriginalDesc(e.target.value)}
                  className={`${inputCls} resize-none`}
                  disabled={isBusy}
                />
              </div>
            </div>

            {(formError || aiError || contractError) && (
              <p className="mt-4 text-xs text-red-500 leading-snug">
                {formError ||
                  aiError ||
                  (contractError as { shortMessage?: string })?.shortMessage ||
                  "Transaction failed"}
              </p>
            )}

            {/* Progress indicators */}
            {workSubmitted && aiLoading && (
              <div className="mt-4 flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full bg-[#00C896] animate-pulse shrink-0"
                  aria-hidden="true"
                />
                <span className="font-mono text-xs text-[#051A24]/50">
                  AI is reviewing your work…
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={handleSubmit}
              disabled={isBusy}
              className="mt-6 w-full bg-[#051A24] text-white font-semibold text-sm rounded-full py-3.5 cursor-pointer hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#051A24] focus-visible:ring-offset-2"
              style={{
                boxShadow:
                  "0 1px 2px 0 rgba(5,26,36,0.1), 0 4px 4px 0 rgba(5,26,36,0.09), 0 9px 6px 0 rgba(5,26,36,0.05), inset 0 2px 8px 0 rgba(255,255,255,0.5)",
              }}
            >
              {btnLabel}
            </button>

            <p className="text-xs text-[#273C46] leading-relaxed mt-4">
              Our AI scores your work 0–100 and auto-releases payment if approved.
            </p>

            <div className="flex items-center gap-2 mt-6 pt-6 border-t border-[#051A24]/[0.08]">
              <span
                className="w-2 h-2 rounded-full bg-[#00C896] animate-pulse-dot shrink-0"
                aria-hidden="true"
              />
              <span className="font-mono text-xs text-[#051A24]/50">
                Powered by Groq AI · Results in ~3 seconds
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

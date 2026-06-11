import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { usePostJob } from "../hooks/usePostJob";

// ─── Shared styles ────────────────────────────────

const labelCls = "block text-xs font-mono text-[#051A24]/50 mb-1.5";
const inputCls =
  "w-full bg-[#051A24]/[0.04] border border-[#051A24]/10 rounded-xl px-4 py-3 text-sm text-[#051A24] placeholder:text-[#051A24]/30 outline-none focus:border-[#00C896]/60 transition";

const today = new Date().toISOString().split("T")[0];

const CARD_SHADOW = "0 0 0 0.5px rgba(0,0,0,0.05), 0 4px 30px rgba(0,0,0,0.08)";

// ─── Main component ───────────────────────────────

export default function PostJobPage() {
  const navigate = useNavigate();
  const { isConnected } = useAccount();

  const [jobTitle, setJobTitle]   = useState("");
  const [jobDesc, setJobDesc]     = useState("");
  const [budget, setBudget]       = useState("");
  const [deadline, setDeadline]   = useState("");
  const [formError, setFormError] = useState("");

  const {
    postJob,
    isPending,
    isConfirming,
    isSuccess,
    error: contractError,
    reset,
    receipt,
  } = usePostJob();

  const postedJobId =
    receipt?.logs?.[0]?.topics?.[1]
      ? BigInt(receipt.logs[0].topics[1]).toString()
      : null;

  function handlePostJob() {
    setFormError("");
    if (!jobTitle.trim() || !jobDesc.trim()) {
      setFormError("Title and description are required.");
      return;
    }
    const budgetNum = parseFloat(budget);
    if (!budget || isNaN(budgetNum) || budgetNum <= 0) {
      setFormError("Enter a valid budget.");
      return;
    }
    if (!deadline) {
      setFormError("Select a deadline.");
      return;
    }
    const deadlineMs = new Date(deadline).getTime();
    if (deadlineMs <= Date.now()) {
      setFormError("Deadline must be in the future.");
      return;
    }
    postJob(
      `${jobTitle.trim()}\n\n${jobDesc.trim()}`,
      BigInt(Math.floor(deadlineMs / 1000)),
      budgetNum.toString(),
    );
  }

  function handleReset() {
    reset();
    setJobTitle("");
    setJobDesc("");
    setBudget("");
    setDeadline("");
    setFormError("");
  }

  const postBusy = isPending || isConfirming;
  const postBtnLabel = isConfirming
    ? "Confirming on-chain…"
    : isPending
    ? "Waiting for wallet…"
    : "Lock & Post Job";

  return (
    <div className="max-w-[560px] mx-auto px-6 py-12 pb-24">

      {/* Back button */}
      <button
        type="button"
        onClick={() => navigate("/")}
        className="text-sm font-medium text-[#051A24] hover:opacity-60 transition-opacity cursor-pointer mb-8 flex items-center gap-1 focus-visible:outline-none"
      >
        ← Back
      </button>

      {/* Header */}
      <p className="font-mondwest font-semibold text-[36px] text-[#051A24] leading-tight tracking-tight">
        Post a Job
      </p>
      <p className="text-sm text-[#273C46] mt-2">
        Payment is locked in escrow until AI verifies delivery.
      </p>

      {/* Form card */}
      <div
        className="bg-white rounded-[32px] p-8 mt-8"
        style={{ boxShadow: CARD_SHADOW }}
      >
        {!isConnected && (
          <div className="flex flex-col items-center gap-4 py-6">
            <p className="text-sm text-[#273C46] text-center">
              Connect your wallet to post a job
            </p>
            <ConnectButton />
          </div>
        )}

        {isConnected && isSuccess && (
          <div className="flex flex-col items-center gap-4 py-6">
            <div
              className="w-12 h-12 rounded-full bg-[#00C896]/20 flex items-center justify-center"
              aria-hidden="true"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 13l4 4L19 7"
                  stroke="#00C896"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p className="font-mondwest text-lg font-semibold text-[#051A24] text-center">
              {postedJobId ? `Job #${postedJobId} posted on-chain!` : "Job posted on-chain!"}
            </p>
            <p className="text-sm text-[#273C46] text-center leading-relaxed">
              Your job is now live in the job board
            </p>
            <div className="flex gap-3 mt-2 flex-wrap justify-center">
              {postedJobId && (
                <button
                  type="button"
                  onClick={() => navigate(`/jobs/${postedJobId}`)}
                  className="bg-[#051A24] text-white font-semibold text-sm rounded-full px-6 py-2.5 cursor-pointer hover:opacity-90 transition-opacity focus-visible:outline-none"
                  style={{
                    boxShadow:
                      "0 1px 2px 0 rgba(5,26,36,0.1), 0 4px 4px 0 rgba(5,26,36,0.09)",
                  }}
                >
                  View Job
                </button>
              )}
              <button
                type="button"
                onClick={handleReset}
                className="border border-[#051A24]/20 text-[#051A24] text-sm font-medium rounded-full px-6 py-2.5 cursor-pointer hover:bg-[#051A24]/5 transition-colors focus-visible:outline-none"
              >
                Post Another
              </button>
            </div>
          </div>
        )}

        {isConnected && !isSuccess && (
          <>
            <div className="flex flex-col gap-4">
              <div>
                <label className={labelCls}>Job Title</label>
                <input
                  type="text"
                  placeholder="e.g. Build a REST API"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className={inputCls}
                  disabled={postBusy}
                />
              </div>

              <div>
                <label className={labelCls}>Full Description</label>
                <textarea
                  rows={6}
                  placeholder="Describe requirements, deliverables, acceptance criteria..."
                  value={jobDesc}
                  onChange={(e) => setJobDesc(e.target.value)}
                  className={`${inputCls} resize-none`}
                  disabled={postBusy}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Budget (QIE)</label>
                  <input
                    type="number"
                    placeholder="e.g. 500"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className={inputCls}
                    disabled={postBusy}
                    min="0"
                    step="any"
                  />
                </div>
                <div>
                  <label className={labelCls}>Deadline</label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className={inputCls}
                    disabled={postBusy}
                    min={today}
                  />
                </div>
              </div>
            </div>

            {(formError || contractError) && (
              <p className="mt-4 text-xs text-red-500 leading-snug">
                {formError ||
                  (contractError as { shortMessage?: string })?.shortMessage ||
                  "Transaction failed"}
              </p>
            )}

            <button
              type="button"
              onClick={handlePostJob}
              disabled={postBusy}
              className="mt-6 w-full bg-[#051A24] text-white font-semibold text-sm rounded-full py-3.5 cursor-pointer hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#051A24] focus-visible:ring-offset-2"
              style={{
                boxShadow:
                  "0 1px 2px 0 rgba(5,26,36,0.1), 0 4px 4px 0 rgba(5,26,36,0.09), 0 9px 6px 0 rgba(5,26,36,0.05), inset 0 2px 8px 0 rgba(255,255,255,0.5)",
              }}
            >
              {postBtnLabel}
            </button>

            <p className="text-xs text-[#051A24]/40 text-center mt-3">
              2% platform fee applies · Payment locked until AI approval
            </p>
          </>
        )}
      </div>
    </div>
  );
}

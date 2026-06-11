import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import { useInViewAnimation } from "../hooks/useInViewAnimation";
import { usePostJob } from "../hooks/usePostJob";

// ─── Shared style tokens ──────────────────────────

const darkLabel = "block text-xs font-mono text-[#F6FCFF]/50 mb-1.5";
const lightLabel = "block text-xs font-mono text-[#051A24]/50 mb-1.5";

const darkInput =
  "w-full bg-white/[0.08] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none focus:border-[#00C896]/50 transition";

const lightInput =
  "w-full bg-[#051A24]/[0.04] border border-[#051A24]/10 rounded-xl px-4 py-3 text-sm text-[#051A24] placeholder:text-[#051A24]/30 outline-none focus:border-[#00C896]/60 transition";

// ─── Sub-components ───────────────────────────────

function Field({
  label,
  labelClass,
  children,
}: {
  label: string;
  labelClass: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      {children}
    </div>
  );
}

// ─── AI verify state ──────────────────────────────

type AiResult = {
  passed: boolean;
  score: number;
  reasoning: string;
};

// ─── Main component ───────────────────────────────

export default function PostJobSection() {
  const { ref: headerRef }    = useInViewAnimation("0.1s");
  const { ref: darkCardRef }  = useInViewAnimation("0.2s");
  const { ref: lightCardRef } = useInViewAnimation("0.3s");

  const { isConnected } = useAccount();

  // Post a Job state
  const [jobTitle, setJobTitle]   = useState("");
  const [jobDesc, setJobDesc]     = useState("");
  const [budget, setBudget]       = useState("");
  const [deadline, setDeadline]   = useState("");
  const [formError, setFormError] = useState("");

  const { postJob, isPending, isConfirming, isSuccess, error: contractError, reset, receipt } =
    usePostJob();

  // Parse job ID from JobPosted event log (topics[1] = first indexed param)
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
      `${jobTitle.trim()}: ${jobDesc.trim()}`,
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
  const postBtnLabel = isSuccess
    ? "Job Posted!"
    : isConfirming
    ? "Confirming..."
    : isPending
    ? "Waiting for wallet..."
    : "Lock & Post Job";

  // Submit Work state
  const [jobId, setJobId]               = useState("");
  const [workUrl, setWorkUrl]           = useState("");
  const [originalDesc, setOriginalDesc] = useState("");
  const [aiLoading, setAiLoading]       = useState(false);
  const [aiResult, setAiResult]         = useState<AiResult | null>(null);
  const [aiError, setAiError]           = useState("");

  // Listen for prefill events dispatched by JobBoard "Apply →" clicks
  useEffect(() => {
    function onPrefill(e: Event) {
      const id = (e as CustomEvent<{ jobId: string }>).detail?.jobId;
      if (id) setJobId(id);
    }
    window.addEventListener("gigagent:prefill-job", onPrefill);
    return () => window.removeEventListener("gigagent:prefill-job", onPrefill);
  }, []);

  async function handleSubmitForReview() {
    setAiError("");
    setAiResult(null);
    if (!jobId || !workUrl.trim() || !originalDesc.trim()) {
      setAiError("All fields are required.");
      return;
    }
    setAiLoading(true);
    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: Number(jobId),
          jobDescription: originalDesc.trim(),
          submissionURI: workUrl.trim(),
          freelancerAddress: "0x0000000000000000000000000000000000000000",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Verification failed");
      setAiResult({
        passed: data.verdict?.passed ?? false,
        score: data.verdict?.score ?? 0,
        reasoning: data.verdict?.reasoning ?? "",
      });
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <section className="px-6 py-20">
      <div className="max-w-4xl mx-auto">

        {/* ── Header ─────────────────────────────── */}
        <div ref={headerRef} style={{ opacity: 0 }} className="mb-12">
          <p className="font-mono text-xs font-medium text-[#00C896] mb-2">
            GET STARTED
          </p>
          <p className="font-mondwest font-semibold text-[32px] md:text-[40px] leading-[1.05] text-[#0D212C] tracking-tight">
            Post work.
          </p>
          <p className="font-mondwest font-semibold text-[32px] md:text-[40px] leading-[1.05] text-[#00C896] tracking-tight">
            Get paid.
          </p>
        </div>

        {/* ── Cards grid ─────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Dark card — Post a Job */}
          <div
            ref={darkCardRef}
            style={{
              opacity: 0,
              boxShadow:
                "0 1px 2px 0 rgba(5,26,36,0.1), 0 4px 4px 0 rgba(5,26,36,0.09)",
            }}
            className="bg-[#051A24] rounded-[40px] px-10 py-10"
          >
            <span className="font-mono text-xs bg-white/10 text-white/60 rounded-full px-3 py-1 w-fit mb-6 block">
              FOR CLIENTS
            </span>

            <h3 className="font-mondwest text-[22px] font-semibold text-[#F6FCFF] mb-2">
              Post a Job
            </h3>
            <p className="text-sm text-[#E0EBF0]/70 leading-relaxed mb-8">
              Lock payment in escrow. AI verifies delivery. Funds release
              automatically.
            </p>

            {isSuccess ? (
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
                <p className="text-[#F6FCFF] font-semibold text-sm text-center">
                  {postedJobId ? `Job #${postedJobId} posted on-chain!` : "Job posted on-chain!"}
                </p>
                {postedJobId && (
                  <p className="text-[#00C896]/70 font-mono text-xs text-center leading-relaxed">
                    Your job is now live — scroll up to see it in the job board
                  </p>
                )}
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-2 text-xs text-[#00C896] underline cursor-pointer focus-visible:outline-none"
                >
                  Post another job
                </button>
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-4">
                  <Field label="Job Title" labelClass={darkLabel}>
                    <input
                      type="text"
                      placeholder="e.g. Build a REST API"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      className={darkInput}
                      disabled={postBusy}
                    />
                  </Field>

                  <Field label="Description" labelClass={darkLabel}>
                    <textarea
                      rows={4}
                      placeholder="Describe the work, requirements, and deliverables..."
                      value={jobDesc}
                      onChange={(e) => setJobDesc(e.target.value)}
                      className={`${darkInput} resize-none`}
                      disabled={postBusy}
                    />
                  </Field>

                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Budget (QIE)" labelClass={darkLabel}>
                      <input
                        type="number"
                        placeholder="500"
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        className={darkInput}
                        disabled={postBusy}
                        min="0"
                        step="any"
                      />
                    </Field>
                    <Field label="Deadline" labelClass={darkLabel}>
                      <input
                        type="date"
                        value={deadline}
                        onChange={(e) => setDeadline(e.target.value)}
                        className={darkInput}
                        disabled={postBusy}
                      />
                    </Field>
                  </div>
                </div>

                {(formError || contractError) && (
                  <p className="mt-4 text-xs text-red-400 leading-snug">
                    {formError ||
                      (contractError as { shortMessage?: string })?.shortMessage ||
                      "Transaction failed"}
                  </p>
                )}

                <button
                  type="button"
                  onClick={isConnected ? handlePostJob : undefined}
                  disabled={postBusy || !isConnected}
                  aria-disabled={postBusy || !isConnected}
                  className="mt-6 w-full bg-[#00C896] text-[#051A24] font-semibold text-sm rounded-full px-8 py-3.5 cursor-pointer hover:opacity-90 transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C896] focus-visible:ring-offset-2 focus-visible:ring-offset-[#051A24] disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    boxShadow:
                      "0 1px 2px 0 rgba(0,200,150,0.2), 0 4px 16px 0 rgba(0,200,150,0.3)",
                  }}
                >
                  {postBtnLabel}
                </button>

                <p className="text-xs text-[#F6FCFF]/40 text-center mt-3">
                  {isConnected
                    ? "Funds locked in escrow on-chain"
                    : "Wallet connection required to post"}
                </p>
              </>
            )}
          </div>

          {/* Light card — Submit Work */}
          <div
            ref={lightCardRef}
            style={{
              opacity: 0,
              boxShadow:
                "0 0 0 0.5px rgba(0,0,0,0.05), 0 4px 30px rgba(0,0,0,0.08)",
            }}
            className="bg-white rounded-[40px] px-10 py-10"
          >
            <span className="font-mono text-xs bg-[#051A24]/5 text-[#051A24]/60 rounded-full px-3 py-1 w-fit mb-6 block">
              FOR FREELANCERS
            </span>

            <h3 className="font-mondwest text-[22px] font-semibold text-[#051A24] mb-2">
              Submit Work
            </h3>
            <p className="text-sm text-[#273C46] leading-relaxed mb-8">
              Done with the job? Submit your work link. AI reviews it instantly.
            </p>

            <div className="flex flex-col gap-4">
              <Field label="Job ID" labelClass={lightLabel}>
                <input
                  type="number"
                  placeholder="e.g. 1"
                  value={jobId}
                  onChange={(e) => setJobId(e.target.value)}
                  className={lightInput}
                  disabled={aiLoading}
                  min="1"
                  step="1"
                />
              </Field>

              <Field label="Submission URL" labelClass={lightLabel}>
                <input
                  type="url"
                  placeholder="https://github.com/..."
                  value={workUrl}
                  onChange={(e) => setWorkUrl(e.target.value)}
                  className={lightInput}
                  disabled={aiLoading}
                />
              </Field>

              <Field label="Original Job Description" labelClass={lightLabel}>
                <textarea
                  rows={4}
                  placeholder="Paste the job description here so AI can verify your work..."
                  value={originalDesc}
                  onChange={(e) => setOriginalDesc(e.target.value)}
                  className={`${lightInput} resize-none`}
                  disabled={aiLoading}
                />
              </Field>
            </div>

            {aiError && (
              <p className="mt-4 text-xs text-red-500 leading-snug">{aiError}</p>
            )}

            {aiResult && (
              <div
                className={`mt-4 rounded-2xl px-4 py-4 border ${
                  aiResult.passed
                    ? "bg-[#00C896]/5 border-[#00C896]/20"
                    : "bg-red-50 border-red-200"
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      aiResult.passed ? "bg-[#00C896]" : "bg-red-400"
                    }`}
                    aria-hidden="true"
                  />
                  <span
                    className={`font-mono text-xs font-semibold ${
                      aiResult.passed ? "text-[#00C896]" : "text-red-500"
                    }`}
                  >
                    {aiResult.passed ? "APPROVED" : "REJECTED"} · Score{" "}
                    {aiResult.score}/100
                  </span>
                </div>
                <p className="text-xs text-[#273C46] leading-relaxed">
                  {aiResult.reasoning}
                </p>
                {aiResult.passed && (
                  <p className="mt-2 text-xs text-[#00C896] font-mono">
                    Payment released on-chain.
                  </p>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handleSubmitForReview}
              disabled={aiLoading}
              className="mt-6 w-full bg-[#051A24] text-white font-semibold text-sm rounded-full px-8 py-3.5 cursor-pointer hover:opacity-90 transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#051A24] focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                boxShadow:
                  "0 1px 2px 0 rgba(5,26,36,0.1), 0 4px 4px 0 rgba(5,26,36,0.09), 0 9px 6px 0 rgba(5,26,36,0.05), inset 0 2px 8px 0 rgba(255,255,255,0.5)",
              }}
            >
              {aiLoading ? "Verifying..." : "Submit for AI Review"}
            </button>

            <p className="text-xs text-[#273C46] leading-relaxed mt-4">
              Our AI scores your work 0–100 and auto-releases payment if
              approved.
            </p>

            {/* AI badge */}
            <div className="flex items-center gap-2 mt-6 pt-6 border-t border-[#051A24]/[0.08]">
              <span
                className="w-2 h-2 rounded-full bg-[#00C896] animate-pulse-dot shrink-0"
                aria-hidden="true"
              />
              <span className="font-mono text-xs text-[#051A24]/50">
                Powered by Groq AI · Results in ~3 seconds
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

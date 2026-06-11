import { useState } from "react";
import { useInViewAnimation } from "../hooks/useInViewAnimation";
import { useApplyForJob } from "../hooks/useApplyForJob";

const jobs = [
  {
    id: 1,
    category: "SMART CONTRACT",
    title: "Audit DeFi Protocol",
    description:
      "Review and audit a lending protocol smart contract for vulnerabilities before mainnet launch.",
    budget: "800 QIE",
  },
  {
    id: 2,
    category: "FRONTEND",
    title: "Web3 Dashboard UI",
    description:
      "Build a clean analytics dashboard for a DeFi protocol. React + wagmi. Figma designs provided.",
    budget: "1,200 QIE",
  },
  {
    id: 3,
    category: "AI INTEGRATION",
    title: "AI Agent Backend",
    description:
      "Build an AI agent that monitors on-chain events and sends structured alerts via Telegram bot.",
    budget: "2,000 QIE",
  },
];

const CARD_SHADOW =
  "0 0 0 0.5px rgba(0,0,0,0.05), 0 4px 30px rgba(0,0,0,0.08)";

function JobCard({
  job,
  delay,
}: {
  job: (typeof jobs)[number];
  delay: string;
}) {
  const { ref } = useInViewAnimation(delay);

  const { applyForJob, isPending, isConfirming, isSuccess, error, reset } =
    useApplyForJob();

  const [showApply, setShowApply] = useState(false);
  const [applyId, setApplyId]     = useState(String(job.id));

  const busy = isPending || isConfirming;

  function handleApply() {
    const id = parseInt(applyId, 10);
    if (isNaN(id) || id < 1) return;
    applyForJob(BigInt(id));
  }

  function handleCancel() {
    setShowApply(false);
    setApplyId(String(job.id));
    reset();
  }

  return (
    <div
      ref={ref}
      style={{ opacity: 0, boxShadow: CARD_SHADOW }}
      className="bg-white rounded-[32px] px-8 py-8 flex flex-col h-full hover:-translate-y-0.5 transition-transform duration-300 cursor-pointer"
    >
      {/* Category tag */}
      <span className="rounded-full bg-[#051A24]/5 px-3 py-1 text-xs font-mono text-[#051A24] w-fit">
        {job.category}
      </span>

      {/* Title */}
      <h3 className="font-mondwest text-xl font-semibold text-[#051A24] mt-4 leading-tight">
        {job.title}
      </h3>

      {/* Description */}
      <p className="text-sm text-[#273C46] leading-relaxed mt-2 flex-1">
        {job.description}
      </p>

      {/* Divider */}
      <div className="w-full h-px bg-[#051A24]/[0.08] mt-6 mb-5" aria-hidden="true" />

      {/* Bottom row */}
      {isSuccess ? (
        <div className="flex items-center justify-between">
          <span className="bg-[#00C896]/10 text-[#00C896] font-mono text-sm rounded-full px-4 py-1.5 font-medium">
            {job.budget}
          </span>
          <span className="text-xs font-mono text-[#00C896]">Applied!</span>
        </div>
      ) : showApply ? (
        <div className="flex flex-col gap-2">
          <label className="text-xs font-mono text-[#051A24]/50">Job ID</label>
          <div className="flex gap-2">
            <input
              type="number"
              value={applyId}
              onChange={(e) => setApplyId(e.target.value)}
              min="1"
              step="1"
              disabled={busy}
              className="flex-1 bg-[#051A24]/[0.04] border border-[#051A24]/10 rounded-xl px-3 py-2 text-sm text-[#051A24] outline-none focus:border-[#00C896]/60 transition"
            />
            <button
              type="button"
              onClick={handleApply}
              disabled={busy}
              className="bg-[#051A24] text-white text-xs font-semibold rounded-full px-4 py-2 cursor-pointer hover:opacity-80 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#051A24] focus-visible:ring-offset-1"
            >
              {busy ? "..." : "Confirm"}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={busy}
              className="text-xs text-[#051A24]/50 hover:text-[#051A24] transition-colors cursor-pointer focus-visible:outline-none"
            >
              Cancel
            </button>
          </div>
          {error && (
            <p className="text-xs text-red-500">
              {(error as { shortMessage?: string })?.shortMessage ?? "Failed"}
            </p>
          )}
        </div>
      ) : (
        <div className="flex justify-between items-center">
          <span className="bg-[#00C896]/10 text-[#00C896] font-mono text-sm rounded-full px-4 py-1.5 font-medium">
            {job.budget}
          </span>
          <button
            type="button"
            onClick={() => setShowApply(true)}
            className="text-sm font-medium text-[#051A24] hover:opacity-60 transition-opacity duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#051A24] focus-visible:ring-offset-2 rounded"
          >
            Apply →
          </button>
        </div>
      )}
    </div>
  );
}

export default function JobBoard() {
  const { ref: headerLeftRef }  = useInViewAnimation("0.1s");
  const { ref: headerRightRef } = useInViewAnimation("0.2s");
  const { ref: noteRef }        = useInViewAnimation("0.4s");

  return (
    <section className="max-w-[1100px] mx-auto px-6 py-16">

      {/* Section header */}
      <div className="flex justify-between items-end mb-10">

        {/* Left */}
        <div ref={headerLeftRef} style={{ opacity: 0 }}>
          <p className="font-mono text-xs font-medium text-[#00C896] mb-2">
            LIVE JOBS
          </p>
          <div>
            <p className="font-neue-montreal font-normal text-[32px] md:text-[40px] leading-[1.05] text-[#0D212C] tracking-tight">
              Open
            </p>
            <p className="font-mondwest font-semibold text-[32px] md:text-[40px] leading-[1.05] text-[#0D212C] tracking-tight">
              Gigs.
            </p>
          </div>
        </div>

        {/* Right */}
        <div ref={headerRightRef} style={{ opacity: 0 }} className="text-right">
          <p className="text-sm text-[#273C46]">
            Connect wallet to post or apply
          </p>
          <button
            type="button"
            className="mt-2 border border-[#051A24]/20 rounded-full px-4 py-1.5 text-xs font-medium text-[#051A24] cursor-pointer hover:bg-[#051A24]/5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#051A24] focus-visible:ring-offset-2"
          >
            View All
          </button>
        </div>
      </div>

      {/* Job cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-2">
        {jobs.map((job, i) => (
          <JobCard
            key={job.id}
            job={job}
            delay={`${0.1 + i * 0.1}s`}
          />
        ))}
      </div>

      {/* Bottom note */}
      <div ref={noteRef} style={{ opacity: 0 }} className="mt-10 text-center">
        <p className="text-sm text-[#273C46]">
          All payments held in escrow until AI verification passes.
        </p>
        <p className="font-mono text-xs text-[#051A24]/40 mt-1">
          Powered by GigAgent smart contract · QIE Testnet
        </p>
      </div>
    </section>
  );
}

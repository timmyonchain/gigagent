import { useReadContracts } from "wagmi";
import { formatEther } from "viem";
import { useInViewAnimation } from "../hooks/useInViewAnimation";
import { useApplyForJob } from "../hooks/useApplyForJob";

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

const JOB_IDS = [1n, 2n, 3n, 4n, 5n];

const CONTRACTS = JOB_IDS.map((id) => ({
  address: GIGAGENT_ADDRESS,
  abi: GETJOB_ABI,
  functionName: "getJob" as const,
  args: [id] as [bigint],
}));

// ─── Types ────────────────────────────────────────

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

// ─── Status config ────────────────────────────────

const STATUS_CONFIG: { label: string; cls: string }[] = [
  { label: "Open",        cls: "bg-[#00C896]/10 text-[#00C896]"  },
  { label: "In Progress", cls: "bg-blue-100 text-blue-700"       },
  { label: "Submitted",   cls: "bg-yellow-100 text-yellow-700"   },
  { label: "Completed",   cls: "bg-gray-100 text-gray-500"       },
  { label: "Disputed",    cls: "bg-red-100 text-red-600"         },
];

// ─── Shared helpers ───────────────────────────────

const CARD_SHADOW = "0 0 0 0.5px rgba(0,0,0,0.05), 0 4px 30px rgba(0,0,0,0.08)";

const scrollTo = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

function prefillJob(jobId: bigint) {
  window.dispatchEvent(
    new CustomEvent("gigagent:prefill-job", { detail: { jobId: String(jobId) } })
  );
}

// ─── Real job card ────────────────────────────────

function RealJobCard({ job }: { job: JobResult }) {
  const { applyForJob, isPending, isConfirming, isSuccess, error } = useApplyForJob();

  const colonIdx = job.description.indexOf(": ");
  const title    = (colonIdx > 0 ? job.description.slice(0, colonIdx) : job.description).slice(0, 60);
  const body     = (colonIdx > 0 ? job.description.slice(colonIdx + 2) : job.description).slice(0, 100);

  const statusCfg = STATUS_CONFIG[job.status] ?? STATUS_CONFIG[0];
  const budget    = `${parseFloat(formatEther(job.payment)).toFixed(2)} QIE`;
  const deadlineMs = Number(job.deadline) * 1000;
  const deadline  = deadlineMs > 0
    ? new Date(deadlineMs).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "No deadline";

  function handleApply() {
    prefillJob(job.id);
    setTimeout(() => scrollTo("post"), 60);
    applyForJob(job.id);
  }

  return (
    <div
      style={{ boxShadow: CARD_SHADOW }}
      className="bg-white rounded-[32px] px-8 py-8 flex flex-col h-full hover:-translate-y-0.5 transition-transform duration-300 cursor-pointer"
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <span className={`rounded-full px-3 py-1 text-xs font-mono w-fit shrink-0 ${statusCfg.cls}`}>
          {statusCfg.label}
        </span>
        <span className="font-mono text-[10px] text-[#051A24]/40 shrink-0">
          Job #{String(job.id)}
        </span>
      </div>

      {/* Title */}
      <h3 className="font-mondwest text-xl font-semibold text-[#051A24] mt-4 leading-tight">
        {title}
      </h3>

      {/* Description */}
      <p className="text-sm text-[#273C46] leading-relaxed mt-2 flex-1">
        {body}{body.length === 100 ? "…" : ""}
      </p>

      {/* Deadline */}
      <p className="font-mono text-[10px] text-[#051A24]/40 mt-2">
        Due {deadline}
      </p>

      {/* Divider */}
      <div className="w-full h-px bg-[#051A24]/[0.08] mt-4 mb-4" aria-hidden="true" />

      {/* Bottom row */}
      {isSuccess ? (
        <div className="flex items-center justify-between">
          <span className="bg-[#00C896]/10 text-[#00C896] font-mono text-sm rounded-full px-4 py-1.5 font-medium">
            {budget}
          </span>
          <span className="text-xs font-mono text-[#00C896]">Applied!</span>
        </div>
      ) : (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="bg-[#00C896]/10 text-[#00C896] font-mono text-sm rounded-full px-4 py-1.5 font-medium">
              {budget}
            </span>
            <button
              type="button"
              onClick={handleApply}
              disabled={isPending || isConfirming}
              className="text-sm font-medium text-[#051A24] hover:opacity-60 transition-opacity duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#051A24] focus-visible:ring-offset-2 rounded"
            >
              {isPending ? "Sign…" : isConfirming ? "Confirming…" : "Apply →"}
            </button>
          </div>
          {error && (
            <p className="text-xs text-red-500 text-right">
              {(error as { shortMessage?: string }).shortMessage ?? "Failed"}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Mock job card (fallback) ─────────────────────

const MOCK_JOBS = [
  {
    category: "SMART CONTRACT",
    title: "Audit DeFi Protocol",
    description:
      "Review and audit a lending protocol smart contract for vulnerabilities before mainnet launch.",
    budget: "800 QIE",
  },
  {
    category: "FRONTEND",
    title: "Web3 Dashboard UI",
    description:
      "Build a clean analytics dashboard for a DeFi protocol. React + wagmi. Figma designs provided.",
    budget: "1,200 QIE",
  },
  {
    category: "AI INTEGRATION",
    title: "AI Agent Backend",
    description:
      "Build an AI agent that monitors on-chain events and sends structured alerts via Telegram bot.",
    budget: "2,000 QIE",
  },
];

function MockJobCard({
  job,
  delay,
}: {
  job: (typeof MOCK_JOBS)[number];
  delay: string;
}) {
  const { ref } = useInViewAnimation(delay);

  return (
    <div
      ref={ref}
      style={{ opacity: 0, boxShadow: CARD_SHADOW }}
      className="bg-white rounded-[32px] px-8 py-8 flex flex-col h-full hover:-translate-y-0.5 transition-transform duration-300 cursor-pointer"
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <span className="rounded-full bg-[#051A24]/5 px-3 py-1 text-xs font-mono text-[#051A24]">
          {job.category}
        </span>
        <span className="font-mono text-[10px] text-[#051A24]/40 bg-[#051A24]/5 rounded-full px-2 py-0.5 shrink-0">
          Demo
        </span>
      </div>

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
      <div className="flex justify-between items-center">
        <span className="bg-[#00C896]/10 text-[#00C896] font-mono text-sm rounded-full px-4 py-1.5 font-medium">
          {job.budget}
        </span>
        <button
          type="button"
          onClick={() => scrollTo("post")}
          className="text-sm font-medium text-[#051A24] hover:opacity-60 transition-opacity duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#051A24] focus-visible:ring-offset-2 rounded"
        >
          Apply →
        </button>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────

export default function JobBoard() {
  const { ref: headerLeftRef }  = useInViewAnimation("0.1s");
  const { ref: headerRightRef } = useInViewAnimation("0.2s");
  const { ref: noteRef }        = useInViewAnimation("0.4s");

  const { data, isLoading, refetch } = useReadContracts({ contracts: CONTRACTS });

  // Filter to jobs that exist on-chain (non-zero client address)
  const realJobs: JobResult[] = [];
  for (const item of data ?? []) {
    if (item.status !== "success" || !item.result) continue;
    const job = item.result as unknown as JobResult;
    if (!job.client || job.client.toLowerCase() === ZERO_ADDRESS) continue;
    realJobs.push(job);
  }

  const showMock = !isLoading && realJobs.length === 0;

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
          <div className="flex gap-2 mt-2 justify-end">
            <button
              type="button"
              onClick={() => scrollTo("jobs")}
              className="border border-[#051A24]/20 rounded-full px-4 py-1.5 text-xs font-medium text-[#051A24] cursor-pointer hover:bg-[#051A24]/5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#051A24] focus-visible:ring-offset-2"
            >
              View All
            </button>
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isLoading}
              className="border border-[#00C896]/40 rounded-full px-4 py-1.5 text-xs font-medium text-[#00C896] cursor-pointer hover:bg-[#00C896]/5 transition-colors duration-200 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C896] focus-visible:ring-offset-2"
            >
              {isLoading ? "…" : "↻ Refresh"}
            </button>
          </div>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <span className="font-mono text-sm text-[#051A24]/40 animate-pulse">
            Fetching jobs from chain…
          </span>
        </div>
      )}

      {/* Real on-chain jobs */}
      {!isLoading && realJobs.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-2">
          {realJobs.map((job) => (
            <RealJobCard key={String(job.id)} job={job} />
          ))}
        </div>
      )}

      {/* Mock fallback */}
      {showMock && (
        <>
          <p className="font-mono text-xs text-[#051A24]/40 mb-6 text-center">
            No on-chain jobs found — showing demo cards
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-2">
            {MOCK_JOBS.map((job, i) => (
              <MockJobCard
                key={job.title}
                job={job}
                delay={`${0.1 + i * 0.1}s`}
              />
            ))}
          </div>
        </>
      )}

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

import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useReadContract, useReadContracts } from "wagmi";
import { formatEther } from "viem";
import { GIGAGENT_ADDRESS, GIGAGENT_ABI } from "../lib/contractABI";

// ─── Types ────────────────────────────────────────

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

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

type FilterOption = "All" | "Open" | "In Progress" | "Submitted" | "Completed" | "Disputed";

const FILTER_OPTIONS: FilterOption[] = [
  "All", "Open", "In Progress", "Submitted", "Completed", "Disputed",
];

const STATUS_CONFIG: { label: string; cls: string }[] = [
  { label: "Open",        cls: "bg-[#00C896]/10 text-[#00C896]"  },
  { label: "In Progress", cls: "bg-blue-100 text-blue-700"       },
  { label: "Submitted",   cls: "bg-yellow-100 text-yellow-700"   },
  { label: "Completed",   cls: "bg-gray-100 text-gray-500"       },
  { label: "Disputed",    cls: "bg-red-100 text-red-600"         },
];

const CARD_SHADOW = "0 0 0 0.5px rgba(0,0,0,0.05), 0 4px 30px rgba(0,0,0,0.08)";

// ─── Job card ─────────────────────────────────────

function JobCard({ job, onClick }: { job: JobResult; onClick: () => void }) {
  const nlIdx    = job.description.indexOf("\n\n");
  const colonIdx = job.description.indexOf(": ");
  const splitIdx = nlIdx > 0 ? nlIdx : colonIdx;
  const title    = (splitIdx > 0 ? job.description.slice(0, splitIdx) : job.description).slice(0, 60);
  const body     = (splitIdx > 0 ? job.description.slice(splitIdx + (nlIdx > 0 ? 2 : 2)) : job.description).slice(0, 120);

  const statusCfg  = STATUS_CONFIG[job.status] ?? STATUS_CONFIG[0];
  const budget     = `${parseFloat(formatEther(job.payment)).toFixed(2)} QIE`;
  const deadlineMs = Number(job.deadline) * 1000;
  const deadline   = deadlineMs > 0
    ? new Date(deadlineMs).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "No deadline";

  return (
    <div
      onClick={onClick}
      style={{ boxShadow: CARD_SHADOW }}
      className="bg-white rounded-[24px] p-6 flex flex-col hover:-translate-y-0.5 transition-transform duration-200 cursor-pointer"
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <span className={`rounded-full px-3 py-1 text-xs font-mono shrink-0 ${statusCfg.cls}`}>
          {statusCfg.label}
        </span>
        <span className="font-mono text-[10px] text-[#051A24]/40 shrink-0">
          Job #{String(job.id)}
        </span>
      </div>
      <h3 className="font-mondwest text-lg font-semibold text-[#051A24] leading-tight">
        {title}
      </h3>
      <p className="text-sm text-[#273C46] leading-relaxed mt-2 flex-1">
        {body}{body.length === 120 ? "…" : ""}
      </p>
      <div className="w-full h-px bg-[#051A24]/[0.08] mt-4 mb-4" aria-hidden="true" />
      <div className="flex items-center justify-between">
        <span className="bg-[#00C896]/10 text-[#00C896] font-mono text-sm rounded-full px-4 py-1.5 font-medium">
          {budget}
        </span>
        <div className="text-right">
          <p className="font-mono text-[10px] text-[#051A24]/40">Due {deadline}</p>
          <p className="text-sm font-medium text-[#051A24] mt-0.5">View Job →</p>
        </div>
      </div>
    </div>
  );
}

// ─── Loading skeleton ─────────────────────────────

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {[0, 1, 2].map((i) => (
        <div key={i} className="bg-white rounded-[24px] p-6 animate-pulse" style={{ boxShadow: CARD_SHADOW }}>
          <div className="h-4 bg-[#051A24]/10 rounded-full w-20 mb-4" />
          <div className="h-5 bg-[#051A24]/10 rounded-full w-3/4 mb-2" />
          <div className="h-4 bg-[#051A24]/10 rounded-full w-full mb-1" />
          <div className="h-4 bg-[#051A24]/10 rounded-full w-2/3 mb-6" />
          <div className="h-px bg-[#051A24]/10 mb-4" />
          <div className="flex justify-between">
            <div className="h-7 bg-[#051A24]/10 rounded-full w-24" />
            <div className="h-7 bg-[#051A24]/10 rounded-full w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Main component ───────────────────────────────

export default function JobsPage() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<FilterOption>("All");

  // Step A — read jobCounter to know how many jobs exist
  const { data: countData, refetch: refetchCount } = useReadContract({
    address: GIGAGENT_ADDRESS,
    abi: GIGAGENT_ABI,
    functionName: "jobCounter",
  });

  // Step B — build contracts array only for IDs that exist on-chain
  const jobContracts = useMemo(() => {
    const count = countData ? Number(countData) : 0;
    return Array.from({ length: count }, (_, i) => ({
      address: GIGAGENT_ADDRESS,
      abi: GIGAGENT_ABI,
      functionName: "getJob" as const,
      args: [BigInt(i + 1)] as [bigint],
    }));
  }, [countData]);

  // Step C — batch read with allowFailure so one bad ID never breaks the rest
  const {
    data: jobsData,
    isLoading: jobsLoading,
    refetch: refetchJobs,
  } = useReadContracts({
    contracts: jobContracts,
    allowFailure: true,
    query: { enabled: jobContracts.length > 0 },
  });

  // Step D — parse; viem returns named object for named-output ABI
  const allJobs = useMemo((): JobResult[] => {
    return (jobsData ?? [])
      .map((item): JobResult | null => {
        if (item.status === "failure" || !item.result) return null;
        const job = item.result as unknown as JobResult;
        if (!job.client || job.client.toLowerCase() === ZERO_ADDRESS) return null;
        return {
          id: job.id,
          client: job.client,
          description: job.description,
          deadline: job.deadline,
          payment: job.payment,
          freelancer: job.freelancer,
          submissionURI: job.submissionURI,
          status: Number(job.status),
        };
      })
      .filter((j): j is JobResult => j !== null);
  }, [jobsData]);

  const isLoading = !countData || jobsLoading;

  const statusMap: Record<string, number> = {
    "Open": 0, "In Progress": 1, "Submitted": 2, "Completed": 3, "Disputed": 4,
  };
  const filteredJobs = filter === "All"
    ? allJobs
    : allJobs.filter((j) => j.status === statusMap[filter]);

  function handleRefresh() {
    void refetchCount();
    void refetchJobs();
  }

  return (
    <div className="max-w-[1100px] mx-auto px-6 py-12 pb-24">

      {/* Page header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="text-[#051A24] cursor-pointer hover:opacity-60 transition-opacity text-xl font-medium focus-visible:outline-none"
          aria-label="Back to home"
        >
          ←
        </button>
        <div className="flex-1">
          <p className="font-mondwest font-semibold text-[32px] text-[#0D212C] leading-none">
            Open Gigs
          </p>
          <p className="font-mono text-xs text-[#00C896] mt-1">
            {isLoading
              ? "Loading…"
              : countData
              ? `${filteredJobs.length} of ${Number(countData)} job${Number(countData) === 1 ? "" : "s"}`
              : "0 jobs found"}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isLoading}
            className="border border-[#00C896]/40 rounded-full px-4 py-2 text-xs font-medium text-[#00C896] cursor-pointer hover:bg-[#00C896]/5 transition-colors disabled:opacity-40 focus-visible:outline-none"
          >
            {isLoading ? "…" : "↻ Refresh"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/post")}
            className="bg-[#051A24] text-white rounded-full px-5 py-2 text-xs font-medium cursor-pointer hover:opacity-90 transition-opacity focus-visible:outline-none"
            style={{
              boxShadow: "0 1px 2px 0 rgba(5,26,36,0.1), 0 4px 4px 0 rgba(5,26,36,0.09)",
            }}
          >
            Post a Job
          </button>
        </div>
      </div>

      {/* Filter row */}
      <div className="flex gap-2 flex-wrap mb-8">
        {FILTER_OPTIONS.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setFilter(option)}
            className={
              filter === option
                ? "bg-[#051A24] text-white rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer transition-colors"
                : "border border-[#051A24]/20 text-[#051A24] rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer hover:bg-[#051A24]/5 transition-colors focus-visible:outline-none"
            }
          >
            {option}
          </button>
        ))}
      </div>

      {/* Loading */}
      {isLoading && <LoadingSkeleton />}

      {/* Jobs grid */}
      {!isLoading && filteredJobs.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredJobs.map((job) => (
            <JobCard
              key={String(job.id)}
              job={job}
              onClick={() => navigate(`/jobs/${String(job.id)}`)}
            />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && filteredJobs.length === 0 && (
        <div className="text-center py-24">
          <p className="font-mondwest text-2xl font-semibold text-[#051A24]">
            No jobs posted yet
          </p>
          <p className="text-sm text-[#273C46] mt-2">
            {filter !== "All"
              ? `No ${filter.toLowerCase()} jobs found`
              : "Be the first to post a job"}
          </p>
          {filter !== "All" ? (
            <button
              type="button"
              onClick={() => setFilter("All")}
              className="mt-6 border border-[#051A24]/20 text-[#051A24] rounded-full px-6 py-2.5 text-sm font-medium cursor-pointer hover:bg-[#051A24]/5 transition-colors"
            >
              Clear filter
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/post")}
              className="mt-6 bg-[#051A24] text-white rounded-full px-8 py-3 text-sm font-medium cursor-pointer hover:opacity-90 transition-opacity"
              style={{ boxShadow: "0 1px 2px 0 rgba(5,26,36,0.1), 0 4px 4px 0 rgba(5,26,36,0.09)" }}
            >
              Post a Job
            </button>
          )}
        </div>
      )}
    </div>
  );
}

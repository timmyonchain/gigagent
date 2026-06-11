import { useParams, useNavigate } from "react-router-dom";
import { useReadContract } from "wagmi";
import { formatEther } from "viem";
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

// ─── Helpers ──────────────────────────────────────

const STATUS_CONFIG: { label: string; cls: string }[] = [
  { label: "Open",        cls: "bg-[#00C896]/10 text-[#00C896]"  },
  { label: "In Progress", cls: "bg-blue-100 text-blue-700"       },
  { label: "Submitted",   cls: "bg-yellow-100 text-yellow-700"   },
  { label: "Completed",   cls: "bg-gray-100 text-gray-500"       },
  { label: "Disputed",    cls: "bg-red-100 text-red-600"         },
];

function truncateAddr(addr: string) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

const CARD_SHADOW = "0 0 0 0.5px rgba(0,0,0,0.05), 0 4px 30px rgba(0,0,0,0.08)";

// ─── Not found state ──────────────────────────────

function NotFound({ navigate }: { navigate: (path: string) => void }) {
  return (
    <div className="max-w-[700px] mx-auto px-6 py-12 pb-24 text-center">
      <p className="font-mondwest text-2xl font-semibold text-[#051A24] mb-2">
        Job not found
      </p>
      <p className="text-sm text-[#273C46] mb-8">
        This job may not exist or has been removed.
      </p>
      <button
        type="button"
        onClick={() => navigate("/jobs")}
        className="bg-[#051A24] text-white rounded-full px-8 py-3 text-sm font-medium cursor-pointer hover:opacity-90 transition-opacity"
      >
        ← Back to Jobs
      </button>
    </div>
  );
}

// ─── Main component ───────────────────────────────

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  let jobIdBigInt: bigint | null = null;
  try {
    if (id && /^\d+$/.test(id)) jobIdBigInt = BigInt(id);
  } catch {
    jobIdBigInt = null;
  }

  const { data, isLoading, isError } = useReadContract({
    address: GIGAGENT_ADDRESS,
    abi: GETJOB_ABI,
    functionName: "getJob",
    args: [jobIdBigInt ?? 0n],
    query: { enabled: jobIdBigInt !== null && jobIdBigInt > 0n },
  });

  const { applyForJob, isPending, isConfirming, isSuccess: applied, error: applyError } =
    useApplyForJob();

  if (!jobIdBigInt) return <NotFound navigate={navigate} />;

  if (isLoading) {
    return (
      <div className="max-w-[700px] mx-auto px-6 py-12 pb-24">
        <div className="animate-pulse">
          <div className="h-4 bg-[#051A24]/10 rounded-full w-24 mb-8" />
          <div className="bg-white rounded-[32px] p-8" style={{ boxShadow: CARD_SHADOW }}>
            <div className="h-6 bg-[#051A24]/10 rounded-full w-20 mb-4" />
            <div className="h-4 bg-[#051A24]/10 rounded-full w-full mb-2" />
            <div className="h-4 bg-[#051A24]/10 rounded-full w-full mb-2" />
            <div className="h-4 bg-[#051A24]/10 rounded-full w-3/4 mb-6" />
            <div className="grid grid-cols-2 gap-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-[#051A24]/10 rounded-2xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const job = data as unknown as JobResult;

  if (isError || !job || !job.client || job.client.toLowerCase() === ZERO_ADDRESS) {
    return <NotFound navigate={navigate} />;
  }

  const statusCfg  = STATUS_CONFIG[job.status] ?? STATUS_CONFIG[0];
  const budget     = `${parseFloat(formatEther(job.payment)).toFixed(2)} QIE`;
  const deadlineMs = Number(job.deadline) * 1000;
  const deadline   = deadlineMs > 0
    ? new Date(deadlineMs).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "No deadline";
  const hasFreelancer = job.freelancer.toLowerCase() !== ZERO_ADDRESS;

  return (
    <div className="max-w-[700px] mx-auto px-6 py-12 pb-24">

      {/* Back button */}
      <button
        type="button"
        onClick={() => navigate("/jobs")}
        className="text-sm font-medium text-[#051A24] hover:opacity-60 transition-opacity cursor-pointer mb-8 flex items-center gap-1 focus-visible:outline-none"
      >
        ← Back to Jobs
      </button>

      {/* Job detail card */}
      <div
        className="bg-white rounded-[32px] p-8"
        style={{ boxShadow: CARD_SHADOW }}
      >
        {/* Status + ID */}
        <div className="flex items-start justify-between gap-2 mb-4">
          <span className={`rounded-full px-3 py-1 text-xs font-mono ${statusCfg.cls}`}>
            {statusCfg.label}
          </span>
          <span className="font-mono text-[10px] text-[#051A24]/40">
            Job #{String(job.id)}
          </span>
        </div>

        {/* Full description */}
        <p className="text-base text-[#051A24] leading-relaxed whitespace-pre-wrap mt-4">
          {job.description}
        </p>

        {/* Info grid */}
        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className="bg-[#051A24]/[0.03] rounded-2xl px-4 py-4">
            <p className="font-mono text-[10px] text-[#051A24]/40 mb-1">BUDGET</p>
            <p className="font-mondwest text-lg font-semibold text-[#00C896]">{budget}</p>
          </div>
          <div className="bg-[#051A24]/[0.03] rounded-2xl px-4 py-4">
            <p className="font-mono text-[10px] text-[#051A24]/40 mb-1">DEADLINE</p>
            <p className="text-sm font-medium text-[#051A24]">{deadline}</p>
          </div>
          <div className="bg-[#051A24]/[0.03] rounded-2xl px-4 py-4">
            <p className="font-mono text-[10px] text-[#051A24]/40 mb-1">CLIENT</p>
            <p className="font-mono text-xs text-[#051A24]">{truncateAddr(job.client)}</p>
          </div>
          <div className="bg-[#051A24]/[0.03] rounded-2xl px-4 py-4">
            <p className="font-mono text-[10px] text-[#051A24]/40 mb-1">FREELANCER</p>
            <p className="font-mono text-xs text-[#051A24]">
              {hasFreelancer ? truncateAddr(job.freelancer) : "Not assigned"}
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="w-full h-px bg-[#051A24]/[0.08] mt-6 mb-6" aria-hidden="true" />

        {/* Action area */}
        {job.status === 0 && (
          <div className="flex flex-col gap-3">
            {applied ? (
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#00C896] shrink-0" />
                <span className="text-sm font-medium text-[#00C896]">Applied successfully!</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => applyForJob(job.id)}
                disabled={isPending || isConfirming}
                className="w-full bg-[#051A24] text-white font-semibold text-sm rounded-full py-3.5 cursor-pointer hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#051A24] focus-visible:ring-offset-2"
                style={{
                  boxShadow:
                    "0 1px 2px 0 rgba(5,26,36,0.1), 0 4px 4px 0 rgba(5,26,36,0.09)",
                }}
              >
                {isPending ? "Waiting for wallet…" : isConfirming ? "Confirming…" : "Apply for this Job"}
              </button>
            )}
            {applyError && (
              <p className="text-xs text-red-500 text-center">
                {(applyError as { shortMessage?: string }).shortMessage ?? "Transaction failed"}
              </p>
            )}
          </div>
        )}

        {job.status === 1 && (
          <button
            type="button"
            onClick={() => navigate(`/submit?jobId=${String(job.id)}`)}
            className="w-full bg-[#051A24] text-white font-semibold text-sm rounded-full py-3.5 cursor-pointer hover:opacity-90 transition-opacity focus-visible:outline-none"
            style={{
              boxShadow:
                "0 1px 2px 0 rgba(5,26,36,0.1), 0 4px 4px 0 rgba(5,26,36,0.09)",
            }}
          >
            Submit Work
          </button>
        )}

        {job.status === 2 && (
          <div className="w-full rounded-full py-3.5 text-center bg-[#051A24]/5 text-sm font-medium text-[#051A24]/50">
            Work Submitted — Awaiting AI Review
          </div>
        )}

        {job.status === 3 && (
          <div className="w-full rounded-full py-3.5 text-center bg-[#00C896]/10 text-sm font-medium text-[#00C896]">
            ✓ Completed
          </div>
        )}

        {job.status === 4 && (
          <div className="w-full rounded-full py-3.5 text-center bg-red-50 text-sm font-medium text-red-600">
            ⚠ Disputed
          </div>
        )}
      </div>
    </div>
  );
}

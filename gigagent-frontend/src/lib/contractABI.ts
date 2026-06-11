export const GIGAGENT_ADDRESS =
  "0xD06B4A44127053cb053559995ad6c95229DA4995" as const;

export const GIGAGENT_ABI = [
  // ── Write functions ──────────────────────────
  {
    name: "postJob",
    type: "function",
    stateMutability: "payable",
    inputs: [
      { name: "description", type: "string" },
      { name: "deadline",    type: "uint256" },
    ],
    outputs: [],
  },
  {
    name: "applyForJob",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "jobId", type: "uint256" }],
    outputs: [],
  },
  {
    name: "submitWork",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "jobId",         type: "uint256" },
      { name: "submissionURI", type: "string"  },
    ],
    outputs: [],
  },
  {
    name: "raiseDispute",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "jobId", type: "uint256" }],
    outputs: [],
  },
  {
    name: "selectFreelancer",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "jobId",      type: "uint256"  },
      { name: "freelancer", type: "address"  },
    ],
    outputs: [],
  },
  {
    name: "releasePayment",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "jobId", type: "uint256" }],
    outputs: [],
  },
  // ── View functions ────────────────────────────
  {
    name: "jobCounter",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "getJob",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "jobId", type: "uint256" }],
    // Return order matches the actual contract's getJob():
    // (id, client, description, deadline, payment, freelancer, submissionURI, status, applicants)
    outputs: [
      { name: "id",            type: "uint256"    },
      { name: "client",        type: "address"    },
      { name: "description",   type: "string"     },
      { name: "deadline",      type: "uint256"    },
      { name: "payment",       type: "uint256"    },
      { name: "freelancer",    type: "address"    },
      { name: "submissionURI", type: "string"     },
      { name: "status",        type: "uint8"      },
      { name: "applicants",    type: "address[]"  },
    ],
  },
] as const;

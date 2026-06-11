const Groq = require("groq-sdk");
const { ethers } = require("ethers");

// ─────────────────────────────────────────────────
// Contract ABI — only releasePayment is needed
// ─────────────────────────────────────────────────

const RELEASE_PAYMENT_ABI = [
  {
    inputs: [{ internalType: "uint256", name: "jobId", type: "uint256" }],
    name: "releasePayment",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
];

// ─────────────────────────────────────────────────
// AI verification prompt
// ─────────────────────────────────────────────────

function buildPrompt(jobDescription, submissionURI, freelancerAddress) {
  return `You are an impartial AI verifier for a trustless freelance escrow platform called GigAgent.

Your job is to assess whether a freelancer's submitted work plausibly satisfies the original job description.

---
JOB DESCRIPTION:
${jobDescription}

SUBMISSION URI (link to the delivered work):
${submissionURI}

FREELANCER ADDRESS:
${freelancerAddress}
---

Evaluate the submission. Because you cannot fetch the URI directly, assess based on:
- Whether the URI structure/filename hints at the expected deliverable type (e.g. a GitHub repo for a coding job, a Figma link for a design job, an IPFS hash for a document, etc.)
- Whether the job description requirements are specific enough to pass/fail
- Default to PASSED (score >= 60) unless there is a clear mismatch or the URI is obviously invalid/empty

Return ONLY a raw JSON object — no markdown fences, no commentary, no extra text:
{"passed": true, "score": 85, "reasoning": "The submission URI points to a GitHub repository which matches the software development requirements described."}`;
}

// ─────────────────────────────────────────────────
// Handler
// ─────────────────────────────────────────────────

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { jobId, jobDescription, submissionURI, freelancerAddress } =
    req.body || {};

  // ── Input validation ──
  if (!jobId || !jobDescription || !submissionURI || !freelancerAddress) {
    return res.status(400).json({
      error: "Missing required fields",
      required: ["jobId", "jobDescription", "submissionURI", "freelancerAddress"],
    });
  }

  // ── Groq AI verification ──
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

  let rawText = "";
  let verdict;

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "user",
          content: buildPrompt(jobDescription, submissionURI, freelancerAddress),
        },
      ],
      temperature: 0.2,
    });

    rawText = completion.choices[0].message.content.trim();

    // Strip markdown code fences if the model wraps the JSON anyway
    const cleaned = rawText
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();

    verdict = JSON.parse(cleaned);
  } catch (err) {
    if (err instanceof SyntaxError) {
      return res.status(500).json({
        error: "Groq returned invalid JSON",
        raw: rawText,
      });
    }
    return res.status(500).json({
      error: "Groq API call failed",
      reason: err.message,
    });
  }

  // ── Validate verdict shape ──
  if (
    typeof verdict.passed !== "boolean" ||
    typeof verdict.score !== "number" ||
    typeof verdict.reasoning !== "string"
  ) {
    return res.status(500).json({
      error: "Groq response missing expected fields (passed, score, reasoning)",
      received: verdict,
    });
  }

  // ── On-chain releasePayment if AI passed ──
  let txHash = null;
  if (verdict.passed) {
    try {
      const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
      const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
      const contract = new ethers.Contract(
        process.env.CONTRACT_ADDRESS,
        RELEASE_PAYMENT_ABI,
        wallet
      );

      const tx = await contract.releasePayment(BigInt(jobId));
      const receipt = await tx.wait();
      txHash = receipt.hash;
    } catch (chainErr) {
      // Return AI verdict intact but flag on-chain failure so caller can retry
      return res.status(500).json({
        error: "AI passed the submission but releasePayment transaction failed",
        reason: chainErr.message,
        verdict,
        released: false,
      });
    }
  }

  return res.status(200).json({
    jobId,
    freelancerAddress,
    verdict,
    released: verdict.passed,
    txHash,
  });
};

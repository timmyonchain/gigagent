const express = require("express");
const Groq = require("groq-sdk");
const { ethers } = require("ethers");
require("dotenv").config();

// ─────────────────────────────────────────────────
// Startup validation
// ─────────────────────────────────────────────────

const REQUIRED_ENV = ["GROQ_API_KEY", "PRIVATE_KEY", "CONTRACT_ADDRESS", "RPC_URL"];
for (const key of REQUIRED_ENV) {
  if (!process.env[key]) {
    console.error(`[startup] Missing required env var: ${key}`);
    process.exit(1);
  }
}

// ─────────────────────────────────────────────────
// Groq setup
// ─────────────────────────────────────────────────

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// ─────────────────────────────────────────────────
// Ethers / contract setup
// ─────────────────────────────────────────────────

const GIGAGENT_ABI = [
  {
    inputs: [{ internalType: "uint256", name: "jobId", type: "uint256" }],
    name: "releasePayment",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
];

const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const verifierWallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
const gigAgent = new ethers.Contract(
  process.env.CONTRACT_ADDRESS,
  GIGAGENT_ABI,
  verifierWallet
);

// ─────────────────────────────────────────────────
// Express app
// ─────────────────────────────────────────────────

const app = express();
app.use(express.json());

// ─── GET /health ─────────────────────────────────

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    contract: process.env.CONTRACT_ADDRESS,
    verifier: verifierWallet.address,
    network: process.env.RPC_URL,
  });
});

// ─── POST /verify ────────────────────────────────

app.post("/verify", async (req, res) => {
  const { jobId, jobDescription, submissionURI, freelancerAddress } = req.body;

  // ── Input validation ──
  if (!jobId || !jobDescription || !submissionURI || !freelancerAddress) {
    return res.status(400).json({
      error: "Missing required fields",
      required: ["jobId", "jobDescription", "submissionURI", "freelancerAddress"],
    });
  }

  // ── Ask Gemini to evaluate the submission ──
  const prompt = `You are an impartial AI verifier for a trustless freelance escrow platform called GigAgent.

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
- Default to PASSED (score ≥ 60) unless there is a clear mismatch or the URI is obviously invalid/empty

Return ONLY a raw JSON object — no markdown fences, no commentary, no extra text:
{"passed": true, "score": 85, "reasoning": "The submission URI points to a GitHub repository which matches the software development requirements described."}`;

  let rawText = "";
  let verdict;

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [{ role: "user", content: prompt }],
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
      error: "Gemini response missing expected fields (passed, score, reasoning)",
      received: verdict,
    });
  }

  // ── If passed, release escrowed payment on-chain ──
  let txHash = null;
  if (verdict.passed) {
    try {
      const tx = await gigAgent.releasePayment(BigInt(jobId));
      const receipt = await tx.wait();
      txHash = receipt.hash;
      console.log(`[verify] Payment released — jobId=${jobId} tx=${txHash}`);
    } catch (chainErr) {
      // Return the AI verdict but flag the on-chain failure so the caller can retry
      return res.status(500).json({
        error: "AI passed the submission but releasePayment transaction failed",
        reason: chainErr.message,
        verdict,
        released: false,
      });
    }
  } else {
    console.log(
      `[verify] Submission rejected — jobId=${jobId} score=${verdict.score}`
    );
  }

  return res.json({
    jobId,
    freelancerAddress,
    verdict,
    released: verdict.passed,
    txHash,
  });
});

// ─────────────────────────────────────────────────
// Start
// ─────────────────────────────────────────────────

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`GigAgent AI Verifier listening on port ${PORT}`);
  console.log(`Contract : ${process.env.CONTRACT_ADDRESS}`);
  console.log(`Verifier : ${verifierWallet.address}`);
});

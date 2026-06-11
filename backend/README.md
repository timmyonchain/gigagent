# GigAgent — AI Verifier Backend

Express API that bridges Google Gemini AI and the GigAgent smart contract. When a freelancer submits work, this service asks Gemini to evaluate the submission and — if it passes — automatically triggers `releasePayment` on-chain.

---

## How AI verification works

```
Caller                Backend                   Gemini              QIE Blockchain
  │                      │                         │                      │
  │  POST /verify        │                         │                      │
  │─────────────────────►│                         │                      │
  │                      │  prompt: jobDescription │                      │
  │                      │  + submissionURI        │                      │
  │                      │────────────────────────►│                      │
  │                      │  { passed, score,       │                      │
  │                      │    reasoning }          │                      │
  │                      │◄────────────────────────│                      │
  │                      │                         │                      │
  │                      │  [if passed == true]    │                      │
  │                      │  releasePayment(jobId)  │                      │
  │                      │─────────────────────────────────────────────► │
  │                      │  tx confirmed           │                      │
  │                      │◄─────────────────────────────────────────────  │
  │  { verdict, txHash } │                         │                      │
  │◄─────────────────────│                         │                      │
```

1. The caller sends job metadata to `POST /verify`
2. The backend constructs a structured prompt and sends it to **Gemini 1.5 Flash**
3. Gemini returns a JSON verdict: `{ passed, score, reasoning }`
4. If `passed: true`, the backend signs and broadcasts `releasePayment(jobId)` using the **AI Verifier private key**
5. The full verdict + transaction hash are returned to the caller

The AI Verifier wallet must be the address set as `aiVerifier` on the deployed GigAgent contract. Only that address can call `releasePayment`.

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Fill in GEMINI_API_KEY and PRIVATE_KEY
```

### 3. Start

```bash
# Production
npm start

# Development (auto-restarts on file changes — Node 18+)
npm run dev
```

---

## Endpoints

### `GET /health`

Returns service status and contract address.

**Response**
```json
{
  "status": "ok",
  "contract": "0xD06B4A44127053cb053559995ad6c95229DA4995",
  "verifier": "0xc4254734D5a347460aebaCbD07780Bdf3570Bb62",
  "network": "https://rpc1testnet.qie.digital/"
}
```

---

### `POST /verify`

Evaluates a freelancer's submission and releases payment if it passes.

**Request body**
```json
{
  "jobId": "1",
  "jobDescription": "Build a REST API for user authentication using Node.js and JWT",
  "submissionURI": "https://github.com/freelancer/auth-api",
  "freelancerAddress": "0xFreelancerWalletAddress"
}
```

**Response — passed**
```json
{
  "jobId": "1",
  "freelancerAddress": "0xFreelancerWalletAddress",
  "verdict": {
    "passed": true,
    "score": 88,
    "reasoning": "The submission URI points to a GitHub repository named 'auth-api' which aligns well with the Node.js JWT authentication requirements."
  },
  "released": true,
  "txHash": "0xabc123..."
}
```

**Response — failed**
```json
{
  "jobId": "2",
  "freelancerAddress": "0xFreelancerWalletAddress",
  "verdict": {
    "passed": false,
    "score": 30,
    "reasoning": "The submission URI appears to be a placeholder and does not match the expected deliverable for a mobile app design job."
  },
  "released": false,
  "txHash": null
}
```

**Error responses**

| Status | Meaning |
|--------|---------|
| `400` | Missing required field in request body |
| `500` | Gemini API failure, invalid JSON from Gemini, or on-chain transaction failure |

When an on-chain failure occurs after a passing AI verdict, the response includes `"released": false` and the `verdict` object so the caller can retry `releasePayment` separately.

---

## Environment variables

| Variable | Description |
|----------|-------------|
| `GEMINI_API_KEY` | Google AI Studio API key |
| `PRIVATE_KEY` | AI Verifier wallet private key (must match `aiVerifier` on contract) |
| `CONTRACT_ADDRESS` | Deployed GigAgent contract address |
| `RPC_URL` | QIE Testnet RPC endpoint |
| `PORT` | (Optional) Port to listen on — defaults to `3000` |

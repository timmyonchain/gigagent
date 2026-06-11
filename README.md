# GigAgent
AI-powered freelance escrow on QIE Blockchain.

Clients post jobs with locked QIE payment. Freelancers submit work. AI verifies delivery. Payment releases automatically on-chain.

- Contract: 0xD06B4A44127053cb053559995ad6c95229DA4995
- Chain: QIE Testnet (Chain ID: 1983)
- AI: Groq (llama-3.1-8b-instant)
- Track: AI + Web3 — QIE Blockchain Hackathon 2026

### Structure
- /gigagent-frontend — React + TypeScript + Vite + Tailwind + RainbowKit
- /backend — Node.js + Express + Groq AI + ethers.js

### Run locally
cd gigagent-frontend && npm install && npm run dev
cd backend && npm install && npm start

import { http } from "wagmi";
import { defineChain } from "viem";
import { getDefaultConfig } from "@rainbow-me/rainbowkit";

export const qieTestnet = defineChain({
  id: 1983,
  name: "QIE Testnet",
  nativeCurrency: { name: "QIE", symbol: "QIE", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://rpc1testnet.qie.digital/"] },
  },
  blockExplorers: {
    default: { name: "QIE Explorer", url: "https://testnet.qie.digital" },
  },
  testnet: true,
});

export const config = getDefaultConfig({
  appName: "GigAgent",
  projectId: "gigagent-qie-hackathon-2026",
  chains: [qieTestnet],
  transports: { [qieTestnet.id]: http() },
});

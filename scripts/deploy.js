const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  const balance = await deployer.provider.getBalance(deployer.address);
  console.log("─".repeat(50));
  console.log("Network     :", hre.network.name);
  console.log("Chain ID    :", hre.network.config.chainId);
  console.log("Deployer    :", deployer.address);
  console.log("Balance     :", hre.ethers.formatEther(balance), "QIE");
  console.log("─".repeat(50));

  // AI verifier wallet that can call releasePayment / resolveDispute.
  // Override via AI_VERIFIER_ADDRESS env var; defaults to deployer for local testing.
  const AI_VERIFIER = process.env.AI_VERIFIER_ADDRESS || deployer.address;
  console.log("AI Verifier :", AI_VERIFIER);

  const GigAgent = await hre.ethers.getContractFactory("GigAgent");
  console.log("\nDeploying GigAgent...");

  const gigAgent = await GigAgent.deploy(AI_VERIFIER);
  await gigAgent.waitForDeployment();

  const address = await gigAgent.getAddress();

  console.log("─".repeat(50));
  console.log("GigAgent deployed to :", address);
  console.log("─".repeat(50));

  const owner       = await gigAgent.owner();
  const verifier    = await gigAgent.aiVerifier();
  const platformFee = await gigAgent.platformFeePercent();

  console.log("\nContract state:");
  console.log("  owner       :", owner);
  console.log("  aiVerifier  :", verifier);
  console.log("  platformFee :", platformFee.toString(), "bps (", Number(platformFee) / 100, "%)");
  console.log("\nDone.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

module.exports = function handler(req, res) {
  res.status(200).json({
    status: "ok",
    contract: process.env.CONTRACT_ADDRESS,
    verifier: process.env.AI_VERIFIER_ADDRESS,
    network: process.env.RPC_URL,
  });
};

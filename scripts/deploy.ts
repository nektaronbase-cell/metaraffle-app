import { JsonRpcProvider, Wallet, ContractFactory } from "ethers";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function main() {
  console.log("Deploying RafflePlatform to Base L2...");

  const privateKey = process.env.PRIVATE_KEY;
  if (!privateKey) {
    throw new Error("PRIVATE_KEY environment variable not set");
  }

  // Connect to Base L2
  const provider = new JsonRpcProvider("https://mainnet.base.org");
  const wallet = new Wallet(privateKey, provider);

  console.log("Deploying with account:", wallet.address);

  const balance = await provider.getBalance(wallet.address);
  console.log("Account balance:", (Number(balance) / 1e18).toFixed(4), "ETH");

  // Load compiled contract
  const artifactPath = path.join(__dirname, "../artifacts/contracts/RafflePlatform.sol/RafflePlatform.json");
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

  // Deploy the contract
  const factory = new ContractFactory(artifact.abi, artifact.bytecode, wallet);
  console.log("Deploying contract...");
  
  const contract = await factory.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("\n✅ RafflePlatform deployed successfully!");
  console.log("Contract address:", address);
  console.log("Fee collector address:", "0xaab7004cFeBFc7Af01A7EE370e102cA2F29F6214");
  console.log("Platform fee:", "5%");
  console.log("\nView on BaseScan:", `https://basescan.org/address/${address}`);
  
  // Save deployment info
  const deploymentInfo = {
    address,
    deployer: wallet.address,
    feeCollector: "0xaab7004cFeBFc7Af01A7EE370e102cA2F29F6214",
    feePercentage: 5,
    network: "base",
    chainId: 8453,
    deployedAt: new Date().toISOString(),
  };
  
  fs.writeFileSync(
    path.join(__dirname, "../deployment.json"),
    JSON.stringify(deploymentInfo, null, 2)
  );
  
  console.log("\nDeployment info saved to deployment.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Deployment failed:", error);
    process.exit(1);
  });

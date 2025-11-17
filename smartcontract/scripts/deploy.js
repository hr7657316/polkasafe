// Simple deployment script for PolkaSafe
const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying PolkaSafe Contract");
  console.log("Network:", hre.network.name);
  
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  
  const balance = await deployer.getBalance();
  console.log("Account balance:", hre.ethers.utils.formatEther(balance), "DEV");

  // Deploy with lower gas settings
  const PolkaSafe = await hre.ethers.getContractFactory("PolkaSafe");
  
  console.log("Deploying contract...");
  const polkaSafe = await PolkaSafe.deploy();
  
  console.log("Waiting for deployment...");
  await polkaSafe.deployed();

  console.log("✅ Contract deployed to:", polkaSafe.address);
  console.log("🔍 Explorer:", `https://moonbase.moonscan.io/address/${polkaSafe.address}`);
  
  return polkaSafe.address;
}

main()
  .then((address) => {
    console.log("✅ Deployment successful!");
    console.log("New contract address:", address);
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Deployment failed:", error.message);
    process.exit(1);
  });
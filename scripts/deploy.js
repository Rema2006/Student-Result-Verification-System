const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("----------------------------------------------------");
  console.log("GM UNIVERSITY - BLOCKCHAIN RESULT VERIFICATION");
  console.log("Deploying Solidity Smart Contract...");
  console.log("----------------------------------------------------");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contract with account:", deployer.address);
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH");

  const ContractFactory = await hre.ethers.getContractFactory("StudentResultVerification");
  const contract = await ContractFactory.deploy();

  await contract.waitForDeployment();

  const contractAddress = await contract.getAddress();
  console.log("----------------------------------------------------");
  console.log("SUCCESS! Contract deployed to address:", contractAddress);
  console.log("----------------------------------------------------");

  // Save Contract Address & ABI to server and client directories
  const artifactPath = path.join(__dirname, "../artifacts/contracts/StudentResultVerification.sol/StudentResultVerification.json");
  
  let contractAbi = [];
  if (fs.existsSync(artifactPath)) {
    const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
    contractAbi = artifact.abi;
  }

  const contractDetails = {
    address: contractAddress,
    network: "Local Hardhat (Chain ID 1337)",
    deployer: deployer.address,
    deployedAt: new Date().toISOString(),
    abi: contractAbi
  };

  const serverConfigDir = path.join(__dirname, "../server/config");
  const clientConfigDir = path.join(__dirname, "../client/src/config");

  if (!fs.existsSync(serverConfigDir)) fs.mkdirSync(serverConfigDir, { recursive: true });
  if (!fs.existsSync(clientConfigDir)) fs.mkdirSync(clientConfigDir, { recursive: true });

  fs.writeFileSync(
    path.join(serverConfigDir, "contract.json"),
    JSON.stringify(contractDetails, null, 2)
  );

  fs.writeFileSync(
    path.join(clientConfigDir, "contract.json"),
    JSON.stringify(contractDetails, null, 2)
  );

  console.log("Contract deployment details written to server/config/contract.json & client/src/config/contract.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Error deploying contract:", error);
    process.exit(1);
  });

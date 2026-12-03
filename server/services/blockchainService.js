const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// In-memory fallback ledger for seamless presentation if RPC node is not running
const fallbackLedger = new Map();
let currentMockBlock = 1042;

let provider = null;
let wallet = null;
let contract = null;
let isContractLoaded = false;
let contractConfig = null;

function loadContractConfig() {
  try {
    const configPath = path.join(__dirname, '../config/contract.json');
    if (fs.existsSync(configPath)) {
      contractConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      return contractConfig;
    }
  } catch (err) {
    console.warn("Could not load contract.json, will use environment fallback.");
  }
  return null;
}

async function initEthers() {
  const rpcTimeoutMs = 1500;

  try {
    const config = loadContractConfig();
    const rpcUrl = process.env.HARDHAT_RPC_URL || 'http://127.0.0.1:8545';
    const contractAddress = config?.address || process.env.CONTRACT_ADDRESS;

    if (!contractAddress || !config?.abi) {
      console.log("ℹ Blockchain Service: No deployed contract.json found. Operating in Dual-Mode (Node / Fallback Ledger).");
      return false;
    }

    const probeProvider = new ethers.JsonRpcProvider(rpcUrl);
    const privateKey = process.env.ADMIN_WALLET_PRIVATE_KEY || "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";

    try {
      await Promise.race([
        probeProvider.getBlockNumber(),
        new Promise((_, reject) => setTimeout(() => reject(new Error(`RPC timeout after ${rpcTimeoutMs}ms`)), rpcTimeoutMs))
      ]);
    } catch (err) {
      if (typeof probeProvider.destroy === 'function') {
        probeProvider.destroy();
      }
      throw err;
    }

    provider = probeProvider;
    wallet = new ethers.Wallet(privateKey, provider);
    contract = new ethers.Contract(contractAddress, config.abi, wallet);
    isContractLoaded = true;
    console.log(" Connected to Hardhat Local Blockchain at:", rpcUrl);
    console.log(" Smart Contract Address:", contractAddress);
    return true;
  } catch (err) {
    console.warn("⚠ Hardhat node offline or connection timeout. Using fallback smart contract ledger mode.");
    if (provider && typeof provider.destroy === 'function') {
      provider.destroy();
    }
    provider = null;
    wallet = null;
    contract = null;
    isContractLoaded = false;
    return false;
  }
}

// Attempt initial setup
initEthers().catch(() => {});

/**
 * Registers a result hash on the blockchain.
 */
async function registerResultOnChain(resultId, studentUSN, semester, academicYear, resultHash) {
  const adminWallet = wallet ? wallet.address : "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266";
  
  if (isContractLoaded && contract) {
    try {
      console.log(`[Blockchain] Registering ${resultId} on Hardhat smart contract...`);
      const tx = await contract.registerResult(resultId, studentUSN, semester, academicYear, resultHash);
      const receipt = await tx.wait();
      
      return {
        success: true,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        issuerAddress: adminWallet,
        network: "Hardhat Local (Chain 1337)",
        isFallback: false
      };
    } catch (err) {
      console.error("[Blockchain] Smart contract call failed, falling back to simulated ledger:", err.message);
    }
  }

  // Fallback simulation mode
  currentMockBlock += 1;
  const mockTxHash = "0x" + crypto.createHash('sha256').update(`${resultId}-${Date.now()}-${currentMockBlock}`).digest('hex');
  
  const record = {
    resultId,
    studentUSN,
    semester,
    academicYear,
    resultHash,
    timestamp: Math.floor(Date.now() / 1000),
    issuer: adminWallet,
    isRevoked: false,
    revocationReason: "",
    revokedTimestamp: 0,
    transactionHash: mockTxHash,
    blockNumber: currentMockBlock
  };

  fallbackLedger.set(resultId, record);

  return {
    success: true,
    transactionHash: mockTxHash,
    blockNumber: currentMockBlock,
    issuerAddress: adminWallet,
    network: "GMU Blockchain (Simulated / Local RPC)",
    isFallback: true
  };
}

/**
 * Verifies a result hash against the blockchain record.
 */
async function verifyResultOnChain(resultId, providedHash) {
  if (isContractLoaded && contract) {
    try {
      const record = await contract.getResult(resultId);
      const onChainHash = record.resultHash;
      const isRevoked = record.isRevoked;
      const hashMatches = (onChainHash.toLowerCase() === providedHash.toLowerCase());

      return {
        found: true,
        hashMatches,
        isRevoked,
        onChainHash,
        timestamp: new Number(record.timestamp),
        issuer: record.issuer,
        revocationReason: record.revocationReason,
        isFallback: false
      };
    } catch (err) {
      console.warn("[Blockchain] Contract view call error:", err.message);
    }
  }

  // Fallback lookup
  if (fallbackLedger.has(resultId)) {
    const record = fallbackLedger.get(resultId);
    const hashMatches = (record.resultHash.toLowerCase() === providedHash.toLowerCase());

    return {
      found: true,
      hashMatches,
      isRevoked: record.isRevoked,
      onChainHash: record.resultHash,
      timestamp: record.timestamp,
      issuer: record.issuer,
      revocationReason: record.revocationReason,
      isFallback: true
    };
  }

  return {
    found: false,
    hashMatches: false,
    isRevoked: false,
    onChainHash: null,
    isFallback: true
  };
}

/**
 * Revokes a result on the blockchain.
 */
async function revokeResultOnChain(resultId, reason) {
  const adminWallet = wallet ? wallet.address : "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266";

  if (isContractLoaded && contract) {
    try {
      const tx = await contract.revokeResult(resultId, reason);
      const receipt = await tx.wait();
      return {
        success: true,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        isFallback: false
      };
    } catch (err) {
      console.error("[Blockchain] Revoke tx failed:", err.message);
    }
  }

  // Fallback revocation
  if (fallbackLedger.has(resultId)) {
    const rec = fallbackLedger.get(resultId);
    rec.isRevoked = true;
    rec.revocationReason = reason;
    rec.revokedTimestamp = Math.floor(Date.now() / 1000);
    currentMockBlock += 1;
    const mockTxHash = "0x" + crypto.createHash('sha256').update(`revoke-${resultId}-${Date.now()}`).digest('hex');
    
    return {
      success: true,
      transactionHash: mockTxHash,
      blockNumber: currentMockBlock,
      isFallback: true
    };
  }

  return { success: false, error: "Record not found on blockchain" };
}

function getBlockchainInfo() {
  return {
    isConnected: isContractLoaded,
    contractAddress: contractConfig?.address || "0x5FbDB2315678afecb367f032d93F642f64180aa3",
    network: isContractLoaded ? "Hardhat Local (Chain 1337)" : "GMU Blockchain Engine (Local/RPC)",
    adminWallet: wallet ? wallet.address : "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    totalFallbackRecords: fallbackLedger.size
  };
}

module.exports = {
  initEthers,
  registerResultOnChain,
  verifyResultOnChain,
  revokeResultOnChain,
  getBlockchainInfo
};

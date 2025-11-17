import { Contract, JsonRpcProvider, Signer } from "ethers";
import { getProvider } from "./ether";
import StorageABI from "../abis/PolkaSafe.json";

// Contract configuration - Updated with 500KB message limit support  
export const CONTRACT_ADDRESS = "0xE48b7351ea11A366509203C508E0222D3B428a34";

// Contract ABI (typed as any[] to avoid errors)
export const CONTRACT_ABI = StorageABI.abi as any[];

/**
 * Gets a read-only contract instance (unsigned)
 */
export const getContract = (): Contract => {
  const provider: JsonRpcProvider = getProvider();
  return new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
};

/**
 * Gets a signed contract instance (for writing)
 */
export const getSignedContract = async (signer: Signer): Promise<Contract> => {
  return new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
};

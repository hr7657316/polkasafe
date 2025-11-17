import { JsonRpcProvider, BrowserProvider, Signer } from "ethers";

// Network configuration
export const ASSET_HUB_CONFIG = {
  name: 'moonbase-alphanet',
  rpc: 'https://rpc.api.moonbase.moonbeam.network', 
  chainId: 1287, 
  blockExplorer: 'moonbase.moonscan.io',
};

// Function to get a JSON-RPC provider
export const getProvider = (): JsonRpcProvider => {
  return new JsonRpcProvider(ASSET_HUB_CONFIG.rpc, {
    chainId: ASSET_HUB_CONFIG.chainId,
    name: ASSET_HUB_CONFIG.name,
  });
};

// Function to get a signer from the browser
export const getSigner = async (provider?: JsonRpcProvider): Promise<Signer> => {
  if (typeof window !== "undefined" && (window as any).ethereum) {
    // Ensure we're on the correct network
    await switchToMoonbaseAlpha();
    
    await (window as any).ethereum.request({ method: "eth_requestAccounts" });
    const browserProvider = new BrowserProvider((window as any).ethereum);
    return browserProvider.getSigner();
  }
  throw new Error("No Ethereum browser provider detected");
};

// Function to switch to Moonbase Alpha network
export const switchToMoonbaseAlpha = async (): Promise<void> => {
  if (typeof window !== "undefined" && (window as any).ethereum) {
    const ethereum = (window as any).ethereum;
    
    try {
      // Try to switch to Moonbase Alpha
      await ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0x507' }], // 1287 in hex
      });
    } catch (switchError: any) {
      // If the network doesn't exist, add it
      if (switchError.code === 4902) {
        try {
          await ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: '0x507', // 1287 in hex
              chainName: 'Moonbase Alpha',
              rpcUrls: ['https://rpc.api.moonbase.moonbeam.network'],
              nativeCurrency: {
                name: 'DEV',
                symbol: 'DEV',
                decimals: 18,
              },
              blockExplorerUrls: ['https://moonbase.moonscan.io/'],
            }],
          });
        } catch (addError) {
          throw new Error('Failed to add Moonbase Alpha network to MetaMask');
        }
      } else {
        throw new Error('Failed to switch to Moonbase Alpha network');
      }
    }
  }
};

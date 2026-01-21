import { createPublicClient, createWalletClient, custom, http, Address, PublicClient, WalletClient, defineChain } from "viem";
import { arbitrumSepolia } from "viem/chains";
import votingABI from "../../../contracts/artifacts/abi/voting-abi.json";

// Local Arbitrum chain configuration for development
const localArbitrum = defineChain({
  id: 412346,
  name: "Local Arbitrum",
  nativeCurrency: {
    decimals: 18,
    name: "Ether",
    symbol: "ETH",
  },
  rpcUrls: {
    default: {
      http: ["http://localhost:8547"],
    },
  },
});

// Contract address - you'll need to set this after deploying
// For now, we'll use an environment variable or a placeholder
export const CONTRACT_ADDRESS = (import.meta.env.VITE_CONTRACT_ADDRESS || "0x0000000000000000000000000000000000000000") as Address;

const getChain = () => {
  const rpcUrl = import.meta.env.VITE_RPC_URL || "http://localhost:8547";
  // Use local chain if using localhost, otherwise use arbitrumSepolia
  return rpcUrl.includes("localhost") ? localArbitrum : arbitrumSepolia;
};

export const getPublicClient = (): PublicClient => {
  const rpcUrl = import.meta.env.VITE_RPC_URL || "http://localhost:8547";
  return createPublicClient({
    chain: getChain(),
    transport: http(rpcUrl),
  });
};

export const getWalletClient = async (): Promise<WalletClient | null> => {
  if (typeof window === "undefined" || !window.ethereum) {
    return null;
  }

  return createWalletClient({
    chain: getChain(),
    transport: custom(window.ethereum),
  });
};

export const getAccount = async (): Promise<Address | null> => {
  if (typeof window === "undefined" || !window.ethereum) {
    return null;
  }

  const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
  return accounts[0] as Address;
};

export { votingABI };

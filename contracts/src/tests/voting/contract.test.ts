import { WalletClient } from "viem";
import {
  contractService,
  ChainId,
  expectRevertWrite,
  getPublicClient,
  getWalletClient,
  setup,
  getTestAccount,
  TESTS_ACCOUNTS_NAME,
  Address,
  fundUser,
} from "@wakeuplabs/as-stylus";
import path from "path";

import { config } from "../config.js";

type Proposal = {
  id: bigint;
  startTs: bigint;
  endTs: bigint;
  forVotes: bigint;
  againstVotes: bigint;
  abstainVotes: bigint;
};

const deployer = getTestAccount(TESTS_ACCOUNTS_NAME.Deployer);
const user1 = getTestAccount(TESTS_ACCOUNTS_NAME.Bob);
const user2 = getTestAccount(TESTS_ACCOUNTS_NAME.Alice);

// Test state
let contract: ReturnType<typeof contractService>;
const publicClient = getPublicClient(ChainId.LocalArbitrumSepolia, config.rpcUrl);
const deployerWallet: WalletClient = getWalletClient(
  ChainId.LocalArbitrumSepolia,
  deployer.privateKey,
  config.rpcUrl,
);
const user1Wallet: WalletClient = getWalletClient(
  ChainId.LocalArbitrumSepolia,
  user1.privateKey,
  config.rpcUrl,
);
const user2Wallet: WalletClient = getWalletClient(
  ChainId.LocalArbitrumSepolia,
  user2.privateKey,
  config.rpcUrl,
);

const CONTRACT_PATHS = {
  DELEGATED_VOTING_SIMPLE: {
    constructorName: "voting_constructor",
    contract: path.join(config.projectRoot, "src/contracts/voting.ts"),
    abi: path.join(config.projectRoot, "/artifacts/abi/voting-abi.json"),
  },
};

beforeAll(async () => {
  try {
    fundUser(user1.address, deployer.privateKey, config.rpcUrl, config.projectRoot);
    fundUser(user2.address, deployer.privateKey, config.rpcUrl, config.projectRoot);
    contract = await setup(
      publicClient,
      CONTRACT_PATHS.DELEGATED_VOTING_SIMPLE.contract,
      CONTRACT_PATHS.DELEGATED_VOTING_SIMPLE.abi,
      {
        endpoint: config.rpcUrl,
        privateKey: config.privateKey,
        constructorName: CONTRACT_PATHS.DELEGATED_VOTING_SIMPLE.constructorName,
        deployArgs: [],
        walletClient: deployerWallet,
        verbose: true,
        root: config.projectRoot,
      },
    );
  } catch (error: unknown) {
    console.error(error);
    throw new Error(`Contract deployment failed: ${error}`);
  }
}, config.deployTimeout);

describe("Voting Contract Tests", () => {
  describe("deployment", () => {
    it("should deploy the contract", async () => {
      expect(contract.address).toBeDefined();
    });

    it("nextProposalId: should be the initial next proposal id", async () => {
      const result = await contract.read("getNextProposalId", []);
      expect(result).toBe(1n);
    });

    it("owner: should be the deployer", async () => {
      const result = (await contract.read("getOwner", [])) as Address;
      expect(result).toBe(deployer.address);
    });
  });

  describe("setPower", () => {
    it("should set power for a user (owner only)", async () => {
      await contract.write(deployerWallet, "setPower", [user1.address, 100n]);
      const power = (await contract.read("getPower", [user1.address])) as bigint;
      expect(power).toBe(100n);
    });

    it("should revert if non-owner tries to set power", async () => {
      const result = (await expectRevertWrite(contract, user1Wallet, "setPower", [
        user2.address,
        50n,
      ])) as { errorName: string; args: unknown[] };
      expect(result.errorName).toBe("OnlyOwner");
    });
  });

  describe("createProposal", () => {
    it("should create a new proposal (owner only)", async () => {
      const startTs = BigInt(Math.floor(Date.now() / 1000));
      const endTs = startTs + 86400n; // 1 day later
      const description = "Test Proposal";

      const proposalId = (await contract.read("getNextProposalId", [])) as bigint;
      await contract.write(deployerWallet, "createProposal", [startTs, endTs, description]);

      const nextId = (await contract.read("getNextProposalId", [])) as bigint;
      expect(nextId).toBe(proposalId + 1n);

      const currentProposal = (await contract.read("getProposal", [proposalId])) as Proposal;
      expect(currentProposal.id).toBe(proposalId);
      expect(currentProposal.startTs).toBe(startTs);
      expect(currentProposal.endTs).toBe(endTs);
      expect(currentProposal.forVotes).toBe(0n);
      expect(currentProposal.againstVotes).toBe(0n);
      expect(currentProposal.abstainVotes).toBe(0n);

      const currentDescription = (await contract.read("getProposalDescription", [proposalId])) as string;
      expect(currentDescription).toBe(description);
    });

    it("should revert if endTs <= startTs", async () => {
      const startTs = BigInt(Math.floor(Date.now() / 1000));
      const endTs = startTs; // Same time
      const description = "Test Proposal";

      const result = (await expectRevertWrite(contract, deployerWallet, "createProposal", [
        startTs,
        endTs,
        description,
      ])) as { errorName: string; args: unknown[] };
      expect(result.errorName).toBe("BadWindow");
    });

    it("should revert if non-owner tries to create proposal", async () => {
      const startTs = BigInt(Math.floor(Date.now() / 1000));
      const endTs = startTs + 86400n;
      const description = "Test Proposal";

      const result = (await expectRevertWrite(contract, user1Wallet, "createProposal", [
        startTs,
        endTs,
        description,
      ])) as { errorName: string; args: unknown[] };
      expect(result.errorName).toBe("OnlyOwner");
    });
  });

  describe("vote", () => {
    let proposalId: bigint;
    const startTs = BigInt(Math.floor(Date.now() / 1000));
    const endTs = startTs + 86400n * 7n; // 7 days later
    const description = "Test Proposal";

    beforeEach(async () => {
      // Set up power and create proposal
      await contract.write(deployerWallet, "setPower", [user1.address, 100n]);
      await contract.write(deployerWallet, "setPower", [user2.address, 50n]);

      proposalId = (await contract.read("getNextProposalId", [])) as bigint;
      await contract.write(deployerWallet, "createProposal", [startTs, endTs, description]);
    });

    it("should vote For on a proposal", async () => {
      await contract.write(user1Wallet, "vote", [proposalId, 1n]); // For = 1
      // Should succeed without revert
    });

    it("should vote Against on a proposal", async () => {
      await contract.write(user1Wallet, "vote", [proposalId, 0n]); // Against = 0
      // Should succeed without revert
    });

    it("should vote Abstain on a proposal", async () => {
      await contract.write(user1Wallet, "vote", [proposalId, 2n]); // Abstain = 2
      // Should succeed without revert
    });

    it("should revert if proposal does not exist", async () => {
      const nonExistentId = 999n;
      const result = (await expectRevertWrite(contract, user1Wallet, "vote", [
        nonExistentId,
        1n,
      ])) as {
        errorName: string;
        args: unknown[];
      };
      expect(result.errorName).toBe("NotFound");
    });

    it("should revert if voting period is closed (before start)", async () => {
      const pastStartTs = startTs - 86400n; // 1 day before
      const pastEndTs = startTs - 1n;
      const description = "Test Proposal";

      const pastProposalId = (await contract.read("getNextProposalId", [])) as bigint;
      await contract.write(deployerWallet, "createProposal", [pastStartTs, pastEndTs, description]);

      const result = (await expectRevertWrite(contract, user1Wallet, "vote", [
        pastProposalId,
        1n,
      ])) as {
        errorName: string;
        args: unknown[];
      };
      expect(result.errorName).toBe("Closed");
    });

    it("should revert if user already voted", async () => {
      await contract.write(user1Wallet, "vote", [proposalId, 1n]);

      const result = (await expectRevertWrite(contract, user1Wallet, "vote", [proposalId, 0n])) as {
        errorName: string;
        args: unknown[];
      };
      expect(result.errorName).toBe("AlreadyVoted");
    });

    it("should revert if user has no voting weight", async () => {
      const userWithoutPower = getTestAccount(TESTS_ACCOUNTS_NAME.Charlie);
      const userWithoutPowerWallet = getWalletClient(
        ChainId.LocalArbitrumSepolia,
        userWithoutPower.privateKey,
        config.rpcUrl,
      );

      await contract.write(deployerWallet, "setPower", [userWithoutPower.address, 0n]);

      const result = (await expectRevertWrite(contract, userWithoutPowerWallet, "vote", [
        proposalId,
        1n,
      ])) as {
        errorName: string;
        args: unknown[];
      };
      expect(result.errorName).toBe("NoWeight");
    });
  });
});

import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import "dotenv/config";

// Testnet only. Flare Mainnet is intentionally not configured here so that a
// stray `--network` flag cannot deploy against real value.
const COSTON2_RPC_URL = process.env.FLARE_RPC_URL ?? "https://coston2-api.flare.network/ext/C/rpc";
const deployerKey = process.env.DEPLOYER_PRIVATE_KEY?.trim();

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.28",
    settings: {
      viaIR: true,
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  defaultNetwork: "hardhat",
  networks: {
    hardhat: {},
    coston2: {
      url: COSTON2_RPC_URL,
      chainId: 114,
      accounts: deployerKey ? [deployerKey] : []
    }
  },
  etherscan: {
    // Coston2 uses a Blockscout explorer, which does not require an API key.
    apiKey: { coston2: "blockscout" },
    customChains: [
      {
        network: "coston2",
        chainId: 114,
        urls: {
          apiURL: "https://coston2-explorer.flare.network/api",
          browserURL: "https://coston2-explorer.flare.network"
        }
      }
    ]
  }
};

export default config;

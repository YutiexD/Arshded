import { ethers, network } from "hardhat";

const COSTON2_CHAIN_ID = 114n;

/**
 * Deploys the scaffold to Flare Coston2 testnet.
 *
 * The oracle and event-connector addresses are constructor parameters so the
 * factory can be pointed at the live FTSO and FDC adapters later without
 * changing the contracts. Until those adapters are deployed they default to the
 * zero address, which the factory treats as "not yet wired".
 */
async function main() {
  const { chainId } = await ethers.provider.getNetwork();

  if (chainId !== COSTON2_CHAIN_ID) {
    throw new Error(
      `Refusing to deploy: connected to chain ${chainId}, expected Coston2 (${COSTON2_CHAIN_ID}). ` +
        `This project is testnet-only — run with --network coston2.`
    );
  }

  const [deployer] = await ethers.getSigners();
  if (!deployer) {
    throw new Error("No signer available. Set DEPLOYER_PRIVATE_KEY in .env (use a throwaway key).");
  }

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`Network:  ${network.name} (chainId ${chainId})`);
  console.log(`Deployer: ${deployer.address}`);
  console.log(`Balance:  ${ethers.formatEther(balance)} C2FLR`);

  if (balance === 0n) {
    throw new Error("Deployer has no C2FLR. Get free testnet gas at https://faucet.flare.network/coston2");
  }

  const registry = await ethers.deployContract("Registry");
  await registry.waitForDeployment();

  const treasury = await ethers.deployContract("Treasury", [deployer.address]);
  await treasury.waitForDeployment();

  const marketplace = await ethers.deployContract("Marketplace");
  await marketplace.waitForDeployment();

  const portfolio = await ethers.deployContract("Portfolio");
  await portfolio.waitForDeployment();

  const factory = await ethers.deployContract("AssetProductFactory", [
    await registry.getAddress(),
    ethers.ZeroAddress, // FTSO price oracle adapter — wire once deployed
    ethers.ZeroAddress // FDC trusted event connector — wire once deployed
  ]);
  await factory.waitForDeployment();

  const deployed = {
    Registry: await registry.getAddress(),
    Treasury: await treasury.getAddress(),
    Marketplace: await marketplace.getAddress(),
    Portfolio: await portfolio.getAddress(),
    AssetProductFactory: await factory.getAddress()
  };

  console.log("\nDeployed to Coston2:");
  for (const [name, address] of Object.entries(deployed)) {
    console.log(`  ${name.padEnd(20)} ${address}`);
    console.log(`  ${" ".repeat(20)} https://coston2-explorer.flare.network/address/${address}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

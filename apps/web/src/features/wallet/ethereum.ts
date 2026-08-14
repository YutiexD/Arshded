"use client";

import { FLARE_TESTNET } from "@flare-forge/shared";

/** Minimal EIP-1193 surface — enough for connect, chain switch, balance and send. */
export interface Eip1193Provider {
  request: (args: { method: string; params?: unknown[] | object }) => Promise<unknown>;
  on?: (event: string, handler: (...args: never[]) => void) => void;
  removeListener?: (event: string, handler: (...args: never[]) => void) => void;
  isMetaMask?: boolean;
}

declare global {
  interface Window {
    ethereum?: Eip1193Provider;
  }
}

/** Errors a wallet returns that we handle by name rather than by message text. */
export const WALLET_ERROR = {
  /** The user clicked reject in the wallet popup. */
  USER_REJECTED: 4001,
  /** The chain has not been added to the wallet yet. */
  UNRECOGNISED_CHAIN: 4902
} as const;

export function getProvider(): Eip1193Provider | null {
  if (typeof window === "undefined") return null;
  return window.ethereum ?? null;
}

export function hasWallet() {
  return getProvider() !== null;
}

function errorCode(error: unknown): number | undefined {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code: unknown }).code;
    if (typeof code === "number") return code;
  }
  return undefined;
}

export function isUserRejection(error: unknown) {
  return errorCode(error) === WALLET_ERROR.USER_REJECTED;
}

/** Human-readable message for anything a wallet throws at us. */
export function walletErrorMessage(error: unknown) {
  if (isUserRejection(error)) return "You rejected the request in your wallet.";
  if (typeof error === "object" && error !== null && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  return "The wallet request failed.";
}

export async function requestAccounts(): Promise<string[]> {
  const provider = getProvider();
  if (!provider) throw new Error("No wallet found");
  return (await provider.request({ method: "eth_requestAccounts" })) as string[];
}

export async function getAccounts(): Promise<string[]> {
  const provider = getProvider();
  if (!provider) return [];
  try {
    return (await provider.request({ method: "eth_accounts" })) as string[];
  } catch {
    return [];
  }
}

export async function getChainId(): Promise<number | null> {
  const provider = getProvider();
  if (!provider) return null;
  try {
    const hex = (await provider.request({ method: "eth_chainId" })) as string;
    return Number.parseInt(hex, 16);
  } catch {
    return null;
  }
}

/**
 * Moves the wallet onto Coston2, adding the network first if the wallet has
 * never seen it. Throws if the user rejects either prompt.
 */
export async function switchToCoston2(): Promise<void> {
  const provider = getProvider();
  if (!provider) throw new Error("No wallet found");

  try {
    await provider.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: FLARE_TESTNET.chainIdHex }]
    });
  } catch (error) {
    if (errorCode(error) !== WALLET_ERROR.UNRECOGNISED_CHAIN) throw error;

    await provider.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId: FLARE_TESTNET.chainIdHex,
          chainName: FLARE_TESTNET.name,
          nativeCurrency: {
            name: FLARE_TESTNET.nativeCurrency.name,
            symbol: FLARE_TESTNET.nativeCurrency.symbol,
            decimals: FLARE_TESTNET.nativeCurrency.decimals
          },
          rpcUrls: [FLARE_TESTNET.rpcUrl],
          blockExplorerUrls: [FLARE_TESTNET.explorerUrl]
        }
      ]
    });
  }
}

/** Native balance in whole C2FLR, rounded for display. */
export async function getBalance(address: string): Promise<number> {
  const provider = getProvider();
  if (!provider) return 0;
  try {
    const hex = (await provider.request({ method: "eth_getBalance", params: [address, "latest"] })) as string;
    return Number(BigInt(hex)) / 1e18;
  } catch {
    return 0;
  }
}

function bytesToHex(bytes: Uint8Array) {
  let hex = "";
  for (const byte of bytes) hex += byte.toString(16).padStart(2, "0");
  return hex;
}

/** Max payload the two-byte length field in the init code can describe. */
const MAX_PAYLOAD_BYTES = 0xffff - 1;

/**
 * Builds init code that deploys a contract whose runtime bytecode *is* the
 * payload — the standard SSTORE2 data-contract trick.
 *
 *   61 <size> 80 600A 3D 39 3D F3 00 <payload>
 *   PUSH2 size / DUP1 / PUSH1 10 / RETURNDATASIZE / CODECOPY / RETURNDATASIZE / RETURN
 *
 * The leading 0x00 (STOP) makes the deployed code non-executable and keeps it
 * from ever starting with 0xEF, which EIP-3541 rejects.
 */
function buildDataContractInitCode(payload: string): string {
  const data = new TextEncoder().encode(payload);
  if (data.length > MAX_PAYLOAD_BYTES) throw new Error("Payload too large to anchor on-chain");

  const runtimeSize = data.length + 1; // the STOP byte plus the payload
  const size = runtimeSize.toString(16).padStart(4, "0");
  return `0x61${size}80600a3d393df300${bytesToHex(data)}`;
}

/**
 * Records a product on Coston2 as a real, user-signed transaction.
 *
 * This is a contract *creation* rather than a plain send: Flare inherits the
 * Avalanche C-chain rule that an external account may not send calldata to
 * another external account ("External transactions to internal accounts cannot
 * include data"), so a self-send carrying metadata is rejected outright. A
 * creation transaction is allowed to carry data, and it leaves the payload
 * readable on-chain as the new contract's bytecode.
 *
 * Swap this for a factory call once `AssetProductFactory` is deployed — the
 * call sites only consume the transaction hash.
 */
export async function sendMetadataTransaction(from: string, payload: string): Promise<string> {
  const provider = getProvider();
  if (!provider) throw new Error("No wallet found");

  // No `to` field at all — that is what marks this as a contract creation.
  return (await provider.request({
    method: "eth_sendTransaction",
    params: [{ from, value: "0x0", data: buildDataContractInitCode(payload) }]
  })) as string;
}

export interface TxOutcome {
  ok: boolean;
  /** Address of the record contract this transaction created. */
  contractAddress?: string;
}

/** Resolves once mined. Null means it never confirmed inside the timeout. */
export async function waitForReceipt(hash: string, timeoutMs = 90_000): Promise<TxOutcome | null> {
  const provider = getProvider();
  if (!provider) return null;

  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const receipt = (await provider.request({ method: "eth_getTransactionReceipt", params: [hash] })) as {
        status?: string;
        contractAddress?: string | null;
      } | null;
      if (receipt) {
        return { ok: receipt.status === "0x1", contractAddress: receipt.contractAddress ?? undefined };
      }
    } catch {
      // Transient RPC hiccup — keep polling until the deadline.
    }
    await new Promise((resolve) => setTimeout(resolve, 2500));
  }
  return null;
}

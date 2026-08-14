"use client";

import { create } from "zustand";
import { FLARE_TESTNET } from "@flare-forge/shared";
import {
  getAccounts,
  getBalance,
  getChainId,
  getProvider,
  hasWallet,
  isUserRejection,
  requestAccounts,
  switchToCoston2,
  walletErrorMessage
} from "./ethereum";
import { toast } from "@/shared/components/ui/toast";
import { shortAddress } from "@/lib/format";

interface WalletState {
  address: string | null;
  chainId: number | null;
  balance: number;
  connecting: boolean;
  switching: boolean;
  /** False when no injected wallet is available in this browser. */
  installed: boolean;
  /** True once the initial silent reconnect has run. */
  ready: boolean;

  connect: () => Promise<void>;
  disconnect: () => void;
  switchNetwork: () => Promise<void>;
  refreshBalance: () => Promise<void>;
  /** Wires provider events and restores an already-authorised session. */
  init: () => void;
}

export const useWallet = create<WalletState>((set, get) => ({
  address: null,
  chainId: null,
  balance: 0,
  connecting: false,
  switching: false,
  installed: false,
  ready: false,

  connect: async () => {
    if (get().connecting) return;

    if (!hasWallet()) {
      set({ installed: false });
      toast.error("No wallet detected", "Install MetaMask (or another EVM wallet) and reload this page.");
      return;
    }

    set({ connecting: true, installed: true });
    try {
      const [address] = await requestAccounts();
      if (!address) {
        toast.warning("No account returned", "Unlock your wallet and try again.");
        return;
      }

      let chainId = await getChainId();

      // A product can only be published on Coston2, so move there immediately
      // rather than letting the user discover the problem at the publish step.
      if (chainId !== FLARE_TESTNET.chainId) {
        try {
          await switchToCoston2();
          chainId = await getChainId();
        } catch (error) {
          set({ address, chainId });
          toast.warning("Wrong network", `Switch to ${FLARE_TESTNET.name} to publish or clone.`);
          if (!isUserRejection(error)) console.error(error);
          return;
        }
      }

      set({ address, chainId });
      await get().refreshBalance();
      toast.success("Wallet connected", `${shortAddress(address)} on ${FLARE_TESTNET.name}`);
    } catch (error) {
      toast.error("Could not connect", walletErrorMessage(error));
    } finally {
      set({ connecting: false });
    }
  },

  // A dapp cannot force a wallet to forget it; this clears local session state
  // only. Revoking access is done from the wallet itself.
  disconnect: () => {
    if (!get().address) return;
    set({ address: null, chainId: null, balance: 0 });
    toast.info("Wallet disconnected", "Your wallet may still list this site as connected.");
  },

  switchNetwork: async () => {
    if (get().switching) return;
    set({ switching: true });
    try {
      await switchToCoston2();
      const chainId = await getChainId();
      set({ chainId });
      await get().refreshBalance();
      toast.success(`Switched to ${FLARE_TESTNET.shortName}`);
    } catch (error) {
      toast.error("Could not switch network", walletErrorMessage(error));
    } finally {
      set({ switching: false });
    }
  },

  refreshBalance: async () => {
    const { address } = get();
    if (!address) return;
    const balance = await getBalance(address);
    set({ balance: Number(balance.toFixed(4)) });
  },

  init: () => {
    const provider = getProvider();
    set({ installed: provider !== null });

    if (!provider) {
      set({ ready: true });

      // Extensions inject window.ethereum asynchronously. MetaMask announces
      // itself with this event; the timeout covers wallets that do not.
      const recheck = () => {
        if (getProvider() && !get().installed) {
          set({ installed: true });
          get().init();
        }
      };
      window.addEventListener("ethereum#initialized", recheck, { once: true });
      window.setTimeout(recheck, 2000);
      return;
    }

    // Restore a session the user already approved, without prompting.
    void (async () => {
      const [address] = await getAccounts();
      if (address) {
        set({ address, chainId: await getChainId() });
        await get().refreshBalance();
      }
      set({ ready: true });
    })();

    provider.on?.("accountsChanged", ((accounts: string[]) => {
      const next = accounts[0] ?? null;
      set({ address: next, balance: 0 });
      if (next) {
        void get().refreshBalance();
        toast.info("Account changed", shortAddress(next));
      } else {
        toast.info("Wallet disconnected");
      }
    }) as never);

    provider.on?.("chainChanged", ((chainIdHex: string) => {
      const chainId = Number.parseInt(chainIdHex, 16);
      set({ chainId });
      void get().refreshBalance();
      if (chainId !== FLARE_TESTNET.chainId) {
        toast.warning("Wrong network", `Switch back to ${FLARE_TESTNET.name} to publish or clone.`);
      }
    }) as never);
  }
}));

/** True when a wallet is connected *and* pointed at Coston2. */
export function selectCanTransact(state: WalletState) {
  return state.address !== null && state.chainId === FLARE_TESTNET.chainId;
}

export function selectWrongNetwork(state: WalletState) {
  return state.address !== null && state.chainId !== null && state.chainId !== FLARE_TESTNET.chainId;
}

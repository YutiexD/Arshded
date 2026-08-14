"use client";

import { useCallback, useState } from "react";
import { FLARE_TESTNET } from "@flare-forge/shared";
import { hasWallet, isUserRejection, sendMetadataTransaction, waitForReceipt, walletErrorMessage } from "./ethereum";
import { selectWrongNetwork, useWallet } from "./use-wallet";
import { useActivityStore, type ActivityKind } from "@/features/activity/use-activity-store";
import { toast } from "@/shared/components/ui/toast";

interface RunArgs {
  kind: ActivityKind;
  /** Short string anchored on-chain as calldata. Keep it small — it costs gas. */
  payload: string;
  productId: string;
  productName: string;
  ticker: string;
}

/**
 * Signs a real Coston2 transaction with the user's wallet, records it in
 * activity history, and tracks it to confirmation in the background.
 *
 * Returns the tx hash, or null if the user was not able to sign (no wallet,
 * wrong network, rejected, or out of gas).
 */
export function useOnChainAction() {
  const [pending, setPending] = useState(false);
  const wallet = useWallet();
  const addActivity = useActivityStore((state) => state.add);
  const setStatus = useActivityStore((state) => state.setStatus);

  const run = useCallback(
    async ({ kind, payload, productId, productName, ticker }: RunArgs): Promise<string | null> => {
      // Checked live rather than via the cached flag: extensions inject
      // window.ethereum asynchronously, so a value captured at page load can be
      // stale and would block transactions that would otherwise succeed.
      if (!hasWallet()) {
        toast.error("No wallet detected", "Install MetaMask (or another EVM wallet) and reload this page.");
        return null;
      }

      if (!wallet.address) {
        toast.warning("Connect your wallet first", "Transactions are signed by your own wallet.");
        await wallet.connect();
        return null;
      }

      if (selectWrongNetwork(wallet)) {
        toast.warning("Wrong network", `Switch to ${FLARE_TESTNET.name} to continue.`);
        await wallet.switchNetwork();
        return null;
      }

      if (wallet.balance <= 0) {
        toast.error("No testnet gas", `Get free ${FLARE_TESTNET.nativeCurrency.symbol} from the Coston2 faucet, then try again.`);
        return null;
      }

      setPending(true);
      try {
        const hash = await sendMetadataTransaction(wallet.address, payload);
        addActivity({ hash, kind, address: wallet.address, productId, productName, ticker });
        toast.info("Transaction submitted", "Waiting for Coston2 to confirm it.");

        // Confirmation is tracked in the background so the UI stays responsive.
        void waitForReceipt(hash).then((outcome) => {
          if (!outcome) return; // Never confirmed in time — leave it pending.
          setStatus(hash, outcome.ok ? "confirmed" : "failed", outcome.contractAddress);
          void wallet.refreshBalance();
          if (outcome.ok) toast.success("Confirmed on Coston2", `${ticker} recorded on-chain.`);
          else toast.error("Transaction reverted", "Check the explorer for details.");
        });

        return hash;
      } catch (error) {
        if (isUserRejection(error)) toast.info("Cancelled", "You rejected the transaction in your wallet.");
        else toast.error("Transaction failed", walletErrorMessage(error));
        return null;
      } finally {
        setPending(false);
      }
    },
    [wallet, addActivity, setStatus]
  );

  return { run, pending };
}

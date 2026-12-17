
import { useEffect, useState } from "react";
import {
  Landmark,
  IndianRupee,
  ChevronRight,
  ArrowLeftRight,
} from "lucide-react";

import { apiRequest } from "../services/api";
import { useBankAccounts } from "../context/BankAccountsContext";
import { useTransactions } from "../context/TransactionContext";

function BankTransfer() {
  const {
    accounts,
    accountsLoading,
    accountsError,
    refreshAccounts,
  } = useBankAccounts();

  const { refreshTransactions } = useTransactions();

  const [sourceAccount, setSourceAccount] = useState("");
  const [destinationAccount, setDestinationAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [transferType, setTransferType] = useState("self");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
  refreshAccounts().catch(() => {
    // Error is displayed through accountsError.
  });
}, [refreshAccounts]);

  useEffect(() => {
    if (!accounts.length) {
      setSourceAccount("");
      setDestinationAccount("");
      return;
    }

    const sourceExists = accounts.some(
      (account) => account.accountNumber === sourceAccount
    );

    const destinationExists = accounts.some(
      (account) => account.accountNumber === destinationAccount
    );

    if (!sourceExists) {
      const defaultAccount =
        accounts.find((account) => account.isDefault) || accounts[0];

      setSourceAccount(defaultAccount.accountNumber);
    }

    if (
      !destinationExists ||
      destinationAccount === sourceAccount
    ) {
      const alternative = accounts.find(
        (account) => account.accountNumber !== sourceAccount
      );

      if (alternative) {
        setDestinationAccount(alternative.accountNumber);
      } else {
        setDestinationAccount("");
      }
    }
  }, [accounts, sourceAccount, destinationAccount]);

  function getAccountLabel(account) {
    return `${account.bank} - ${account.type} (•••• ${account.last4})`;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (transferType !== "self") {
      setError(
        "External bank transfers are not available yet. Please use Self Transfer."
      );
      return;
    }

    if (accounts.length < 2) {
      setError("You need at least two active accounts to make a self transfer.");
      return;
    }

    if (!sourceAccount || !destinationAccount) {
      setError("Please select both accounts.");
      return;
    }

    if (sourceAccount === destinationAccount) {
      setError("Please select two different accounts.");
      return;
    }

    const transferAmount = Number(amount);

    if (!Number.isFinite(transferAmount) || transferAmount <= 0) {
      setError("Enter a valid transfer amount.");
      return;
    }

    try {
      setSubmitting(true);

      await apiRequest("/api/transactions/transfer", {
      method: "POST",
      body: JSON.stringify({
        senderAccountNumber: sourceAccount,
        receiverAccountNumber: destinationAccount,
        amount: amount,
      }),
    });

      await Promise.all([
        refreshAccounts(),
        refreshTransactions(),
      ]);

      setSuccess("Transfer completed successfully.");
      setAmount("");
      setNote("");
    } catch (err) {
      setError(err.message || "Transfer failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (accountsLoading) {
    return (
      <section className="payment-page">
        <p>Loading your bank accounts...</p>
      </section>
    );
  }

  return (
    <section className="payment-page">
      <div className="page-heading">
        <div>
          <h1>Bank & Self Transfer</h1>
          <p>Transfer money between your linked bank accounts.</p>
        </div>
      </div>

      <div className="payment-layout">
        <form className="payment-form" onSubmit={handleSubmit}>
          <div className="form-section-heading">
            <div className="form-heading-icon">
              <Landmark size={20} />
            </div>
            <div>
              <h2>Transfer Details</h2>
              <p>Select your accounts and enter the amount.</p>
            </div>
          </div>

          <div className="form-group">
            <label>Transfer Type</label>

            <div className="transfer-type-options">
              <button
                type="button"
                className={
                  transferType === "bank"
                    ? "transfer-type-btn active"
                    : "transfer-type-btn"
                }
                onClick={() => setTransferType("bank")}
              >
                Bank Transfer
              </button>

              <button
                type="button"
                className={
                  transferType === "self"
                    ? "transfer-type-btn active"
                    : "transfer-type-btn"
                }
                onClick={() => setTransferType("self")}
              >
                Self Transfer
              </button>
            </div>
          </div>

          {transferType === "bank" ? (
            <div className="form-group">
              <p>
                External bank transfers are coming soon. The current backend
                supports transfers between your own linked accounts.
              </p>
            </div>
          ) : (
            <>
              {accountsError && (
                <p className="form-error">{accountsError}</p>
              )}

              {accounts.length < 2 && (
                <p className="form-error">
                  Add at least two active bank accounts before making a
                  self transfer.
                </p>
              )}

              <div className="form-group">
                <label htmlFor="sourceAccount">From Account</label>
                <select
                  id="sourceAccount"
                  value={sourceAccount}
                  onChange={(event) =>
                    setSourceAccount(event.target.value)
                  }
                  required
                  disabled={accounts.length < 2}
                >
                  {accounts.map((account) => (
                    <option
                      key={account.id}
                      value={account.accountNumber}
                    >
                      {getAccountLabel(account)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="destinationAccount">To Account</label>
                <select
                  id="destinationAccount"
                  value={destinationAccount}
                  onChange={(event) =>
                    setDestinationAccount(event.target.value)
                  }
                  required
                  disabled={accounts.length < 2}
                >
                  <option value="">Select destination account</option>

                  {accounts
                    .filter(
                      (account) =>
                        account.accountNumber !== sourceAccount
                    )
                    .map((account) => (
                      <option
                        key={account.id}
                        value={account.accountNumber}
                      >
                        {getAccountLabel(account)}
                      </option>
                    ))}
                </select>
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="transferAmount">Amount</label>
            <div className="input-with-icon">
              <IndianRupee size={18} />
              <input
                id="transferAmount"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter amount"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                required
                disabled={transferType !== "self"}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="transferNote">
              Payment Note (Optional)
            </label>
            <textarea
              id="transferNote"
              rows="3"
              placeholder="What's this transfer for?"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              disabled={transferType !== "self"}
            />
            <small>
              Notes are currently for display only and are not saved by the
              transfer API.
            </small>
          </div>

          {error && <p className="form-error">{error}</p>}
          {success && <p className="form-success">{success}</p>}

          <button
            className="payment-submit-button"
            type="submit"
            disabled={
              submitting ||
              accounts.length < 2 ||
              transferType !== "self"
            }
          >
            {submitting ? "Processing..." : "Transfer Money"}
            <ChevronRight size={18} />
          </button>
        </form>

        <aside className="payment-info-card">
          <div className="payment-info-icon">
            <ArrowLeftRight size={24} />
          </div>
          <h2>Self Transfer</h2>
          <p>
            Move money between your own active accounts. Your account
            balances and transaction history will update after a successful
            transfer.
          </p>
        </aside>
      </div>
    </section>
  );
}

export default BankTransfer;

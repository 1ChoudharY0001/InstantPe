
import { useCallback, useEffect, useState } from "react";
import { useNotifications } from "../context/NotificationContext";
import { useBankAccounts } from "../context/BankAccountsContext";
import { apiRequest } from "../services/api";
import {
  Wallet,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  X,
} from "lucide-react";

function formatAmount(value) {
  return Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatDate(value) {
  if (!value) return "Date unavailable";

  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function WalletPage() {
  const { addNotification } = useNotifications();

  const {
    accounts,
    refreshAccounts,
    accountsLoading,
  } = useBankAccounts();

  const [balance, setBalance] = useState(0);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [operation, setOperation] = useState("add");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [selectedAccountId, setSelectedAccountId] = useState("");

  const loadWallet = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [walletData, transactionData] = await Promise.all([
        apiRequest("/api/wallet"),
        apiRequest("/api/wallet/transactions"),
      ]);

      setBalance(Number(walletData.balance || 0));
      setActivity(
        Array.isArray(transactionData) ? transactionData : []
      );
    } catch (err) {
      setError(err.message || "Unable to load wallet.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWallet();
  }, [loadWallet]);

  function openForm(type) {
    const preferredAccount =
      accounts.find((account) => account.isDefault) || accounts[0];

    setOperation(type);
    setSelectedAccountId(
      preferredAccount ? String(preferredAccount.id) : ""
    );
    setAmount("");
    setMessage("");
    setShowForm(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setMessage("Please enter a valid amount.");
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(amount)) {
      setMessage("Enter an amount with up to two decimal places.");
      return;
    }

    const selectedAccount = accounts.find(
      (account) => String(account.id) === selectedAccountId
    );

    if (!selectedAccount) {
      setMessage("Please select a valid bank account.");
      return;
    }

    setSubmitting(true);

    try {
      await apiRequest(
        operation === "add"
          ? "/api/wallet/add"
          : "/api/wallet/withdraw",
        {
          method: "POST",
          body: JSON.stringify({
            accountNumber: selectedAccount.accountNumber,
            amount: numericAmount,
          }),
        }
      );

      await Promise.all([
        loadWallet(),
        refreshAccounts(),
      ]);

      const accountDescription =
        `${selectedAccount.bank} account ending in ${selectedAccount.last4}`;

      addNotification({
        title:
          operation === "add"
            ? "Money Added to Wallet"
            : "Money Withdrawn from Wallet",
        message:
          operation === "add"
            ? `₹${formatAmount(numericAmount)} added from ${accountDescription}.`
            : `₹${formatAmount(numericAmount)} withdrawn to ${accountDescription}.`,
        type: "success",
      });

      setShowForm(false);
      setAmount("");
      setMessage("");
    } catch (err) {
      setMessage(err.message || "Transaction failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="wallet-page">
      <div className="page-heading">
        <div>
          <h1>My Wallet</h1>
          <p>Manage your wallet balance and activity.</p>
        </div>
      </div>

      <section className="wallet-balance-card">
        <div className="wallet-balance-top">
          <div className="wallet-balance-icon">
            <Wallet size={24} />
          </div>
          <span>Available Wallet Balance</span>
        </div>

        <h2>
          {loading
            ? "Loading..."
            : `₹${formatAmount(balance)}`}
        </h2>

        <p>Your available wallet funds</p>

        <div className="wallet-actions">
          <button
            className="wallet-add-button"
            onClick={() => openForm("add")}
            disabled={loading || accountsLoading}
          >
            <Plus size={18} />
            Add Money
          </button>

          <button
            className="wallet-withdraw-button"
            onClick={() => openForm("withdraw")}
            disabled={loading || accountsLoading}
          >
            <ArrowUpRight size={18} />
            Withdraw
          </button>
        </div>
      </section>

      {error && (
        <div className="wallet-error">
          {error}
          <button type="button" onClick={loadWallet}>
            Try Again
          </button>
        </div>
      )}

      {showForm && (
        <form
          className="wallet-operation-form"
          onSubmit={handleSubmit}
        >
          <div className="wallet-form-heading">
            <div>
              <h2>
                {operation === "add" ? "Add Money" : "Withdraw Money"}
              </h2>
              <p>
                {operation === "add"
                  ? "Transfer money from your bank account to your wallet."
                  : "Transfer money from your wallet to your bank account."}
              </p>
            </div>

            <button
              type="button"
              className="wallet-close-button"
              aria-label="Close form"
              onClick={() => setShowForm(false)}
            >
              <X size={20} />
            </button>
          </div>

          <label htmlFor="walletBankAccount">
            {operation === "add"
              ? "Transfer Money From"
              : "Transfer Money To"}
          </label>

          <select
            id="walletBankAccount"
            value={selectedAccountId}
            onChange={(event) =>
              setSelectedAccountId(event.target.value)
            }
            required
          >
            <option value="">Select a bank account</option>

            {accounts.map((account) => (
              <option key={account.id} value={String(account.id)}>
                {account.bank} - {account.type} (•••• {account.last4})
              </option>
            ))}
          </select>

          {accounts.length === 0 && (
            <p className="wallet-error">
              Link a bank account before continuing.
            </p>
          )}

          <label htmlFor="walletAmount">Amount (₹)</label>

          <input
            id="walletAmount"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Enter amount"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            required
          />

          {message && (
            <p className="wallet-error">{message}</p>
          )}

          <button
            className="wallet-submit-button"
            type="submit"
            disabled={submitting || accounts.length === 0}
          >
            {submitting
              ? "Processing..."
              : `Confirm ${operation === "add" ? "Add" : "Withdraw"}`}
          </button>
        </form>
      )}

      <section className="wallet-activity-section">
        <div className="section-heading">
          <div>
            <h2>Wallet Activity</h2>
            <p>Recent wallet transactions</p>
          </div>

          <Clock size={20} />
        </div>

        {loading ? (
          <p>Loading wallet activity...</p>
        ) : activity.length === 0 ? (
          <p>No wallet transactions yet.</p>
        ) : (
          <div className="wallet-activity-list">
            {activity.map((item) => {
              const isCredit = item.transactionType === "ADD_MONEY";

              return (
                <div className="wallet-activity-row" key={item.id}>
                  <div
                    className={`wallet-activity-icon ${
                      isCredit ? "credit" : "debit"
                    }`}
                  >
                    {isCredit ? (
                      <ArrowDownLeft size={20} />
                    ) : (
                      <ArrowUpRight size={20} />
                    )}
                  </div>

                  <div className="wallet-activity-info">
                    <h3>
                      {isCredit ? "Money Added" : "Money Withdrawn"}
                    </h3>
                    <p>
                      Bank account ending in{" "}
                      {String(item.accountNumber || "").slice(-4)}
                    </p>
                  </div>

                  <div className="wallet-activity-amount">
                    <h3 className={isCredit ? "credit" : "debit"}>
                      {isCredit ? "+" : "-"}₹
                      {formatAmount(item.amount)}
                    </h3>
                    <p>{formatDate(item.createdAt)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </section>
  );
}

export default WalletPage;

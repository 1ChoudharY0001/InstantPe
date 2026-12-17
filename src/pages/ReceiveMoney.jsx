
import { useState } from "react";
import {
  Copy,
  Check,
  ArrowDownLeft,
  IndianRupee,
  Landmark,
  CheckCircle,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

import { apiRequest } from "../services/api";
import { useBankAccounts } from "../context/BankAccountsContext";
import { useTransactions } from "../context/TransactionContext";
import { useNotifications } from "../context/NotificationContext";

function ReceiveMoney() {
  const upiId = "demo.user@upi";
  const payeeName = "Demo User";

  const upiLink = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(
    payeeName
  )}&cu=INR`;

  const {
    accounts,
    accountsLoading,
    refreshAccounts,
  } = useBankAccounts();

  const { refreshTransactions } = useTransactions();
  const { addNotification } = useNotifications();

  const [copied, setCopied] = useState(false);
  const [amount, setAmount] = useState("1000");
  const [selectedAccount, setSelectedAccount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [transactionId, setTransactionId] = useState("");
  const [successfulAmount, setSuccessfulAmount] = useState("");

  const activeAccounts = accounts;

  const selectedBankAccount =
    activeAccounts.find(
      (account) => String(account.id) === String(selectedAccount)
    ) ||
    activeAccounts.find((account) => account.isDefault) ||
    activeAccounts[0];

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy. Please copy your UPI ID manually.");
    }
  }

  async function handleReceiveMoney() {
    setError("");

    const receivedAmount = Number(amount);
    const accountId = selectedAccount || selectedBankAccount?.id;

    if (!Number.isFinite(receivedAmount) || receivedAmount <= 0) {
      setError("Please enter a valid amount.");
      return;
    }

    if (!accountId) {
      setError("Please add and select an active bank account first.");
      return;
    }

    try {
      setLoading(true);

      const response = await apiRequest(
        "/api/upi-payments/receive-demo",
        {
          method: "POST",
          body: JSON.stringify({
            bankAccountId: Number(accountId),
            amount: receivedAmount,
            senderName: "Demo Sender",
          }),
        }
      );

      setSuccessfulAmount(receivedAmount.toFixed(2));
      setTransactionId(`UPI-${response.id}`);
      setSuccess(true);
      setAmount("");

      await Promise.all([
        refreshAccounts(),
        refreshTransactions(),
      ]);

      addNotification({
        title: "Money Received",
        message: `₹${receivedAmount.toFixed(
          2
        )} was credited to your selected bank account.`,
        type: "success",
      });
    } catch (err) {
      setError(err.message || "Unable to receive money. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleDone() {
    setSuccess(false);
    setTransactionId("");
    setSuccessfulAmount("");
    setAmount("");
    setError("");
  }

  if (success) {
    return (
      <div className="payment-page">
        <div className="payment-result-card">
          <div className="success-icon">
            <CheckCircle size={48} />
          </div>

          <h1>Money Received Successfully</h1>
          <p>Your demo transaction has been saved.</p>

          <h2 className="success-amount">
            +₹{successfulAmount}
          </h2>

          <div className="receipt-details">
            <div>
              <span>Transaction ID</span>
              <strong>{transactionId}</strong>
            </div>

            <div>
              <span>Received From</span>
              <strong>Demo Sender</strong>
            </div>

            <div>
              <span>Credited To</span>
              <strong>
                {selectedBankAccount?.bank || "Selected bank account"}{" "}
                •••• {selectedBankAccount?.last4 || ""}
              </strong>
            </div>

            <div>
              <span>Date</span>
              <strong>{new Date().toLocaleString("en-IN")}</strong>
            </div>

            <div>
              <span>Status</span>
              <strong className="profile-verified">Success</strong>
            </div>
          </div>

          <button
            type="button"
            className="send-money-btn"
            onClick={handleDone}
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-page">
      <div className="page-heading">
        <h1>Receive Money</h1>
        <p>Share your UPI ID or QR code to receive money.</p>
      </div>

      <div className="payment-layout">
        <div className="payment-form">
          <div className="form-section-heading">
            <div className="form-heading-icon">
              <ArrowDownLeft size={22} />
            </div>

            <div>
              <h2>Your UPI Details</h2>
              <p>Use these details for this app's demo payments.</p>
            </div>
          </div>

          <div className="receive-upi-card">
            <div className="receive-qr">
              <QRCodeSVG value={upiLink} size={190} />
            </div>

            <h3>{payeeName}</h3>

            <div className="upi-id-copy">
              <strong>{upiId}</strong>

              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy UPI ID"
              >
                {copied ? <Check size={18} /> : <Copy size={18} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="receive-account">
              Credit Money To
            </label>

            {accountsLoading ? (
              <p>Loading bank accounts...</p>
            ) : activeAccounts.length === 0 ? (
              <p>
                No bank accounts found. Add a bank account before receiving
                money.
              </p>
            ) : (
              <select
                id="receive-account"
                value={selectedAccount || selectedBankAccount?.id || ""}
                onChange={(event) => setSelectedAccount(event.target.value)}
              >
                {activeAccounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.bank} - {account.type} •••• {account.last4}
                    {account.isDefault ? " (Default)" : ""}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="receive-amount">
              Demo Amount (₹)
            </label>

            <div className="amount-input-wrapper">
              <IndianRupee size={18} />

              <input
                id="receive-amount"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter amount"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
            </div>
          </div>

          {error && <p className="auth-error">{error}</p>}

          <button
            type="button"
            className="send-money-btn"
            onClick={handleReceiveMoney}
            disabled={
              loading ||
              accountsLoading ||
              activeAccounts.length === 0
            }
          >
            {loading ? "Processing..." : "Simulate Demo Receipt"}
          </button>

          <p className="demo-note">
            Demo only: this action credits your app's database account. It
            does not receive money from an external UPI app or bank.
          </p>
        </div>

        <div className="payment-info-card">
          <div className="payment-info-icon">
            <Landmark size={24} />
          </div>

          <h3>How it works</h3>

          <p>
            Choose the bank account that should receive the demo credit.
            Enter an amount and select the demo receipt button.
          </p>

          <p>
            The backend updates the selected account balance and stores the
            transaction in your transaction history.
          </p>
        </div>
      </div>
    </div>
  );
}

export default ReceiveMoney;

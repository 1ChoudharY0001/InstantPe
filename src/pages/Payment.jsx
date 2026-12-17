
import { useEffect, useState } from "react";

import {
  UserRound,
  IndianRupee,
  ChevronRight,
  Trash2,
} from "lucide-react";

import { apiRequest } from "../services/api";
import { useBankAccounts } from "../context/BankAccountsContext";
import { useTransactions } from "../context/TransactionContext";
import { useNotifications } from "../context/NotificationContext";

function Payments() {
  const { addNotification } = useNotifications();

  const { refreshTransactions } = useTransactions();

  const { accounts, refreshAccounts } = useBankAccounts();

  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  const [showReview, setShowReview] = useState(false);
  const [recipientName, setRecipientName] = useState("");
  const [verificationStatus, setVerificationStatus] = useState("idle");

  const [selectedAccount, setSelectedAccount] = useState("");

  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [paymentFailed, setPaymentFailed] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState("");

  const [transactionId, setTransactionId] = useState("");
  const [transactionDate, setTransactionDate] = useState("");

  const [recipients, setRecipients] = useState([]);
  const [recipientsLoading, setRecipientsLoading] = useState(true);
  const [recipientError, setRecipientError] = useState("");
  const [showRecipientForm, setShowRecipientForm] = useState(false);

  const [recipientForm, setRecipientForm] = useState({
    name: "",
    upiId: "",
    mobileNumber: "",
  });

  const selectedBankAccount = accounts.find(
    (account) => String(account.id) === selectedAccount
  );

  const selectedBank = selectedBankAccount?.bank;
  const selectedAccountLast4 = selectedBankAccount?.last4;

  async function refreshRecipients() {
    setRecipientsLoading(true);
    setRecipientError("");

    try {
      const response = await apiRequest("/api/upi-recipients");

      setRecipients(Array.isArray(response) ? response : []);
    } catch (error) {
      setRecipientError(
        error.message || "Unable to load recipients."
      );
    } finally {
      setRecipientsLoading(false);
    }
  }

  useEffect(() => {
    refreshRecipients();
    refreshAccounts().catch(() => {});
  }, []);

  useEffect(() => {
    if (accounts.length > 0 && !selectedAccount) {
      const defaultAccount =
        accounts.find((account) => account.isDefault) || accounts[0];

      setSelectedAccount(String(defaultAccount.id));
    }
  }, [accounts, selectedAccount]);

  function verifyRecipient(value) {
    const enteredValue = value.trim().toLowerCase();

    const isUpiId =
      /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/.test(enteredValue);

    const isPhoneNumber = /^[6-9]\d{9}$/.test(enteredValue);

    if (!isUpiId && !isPhoneNumber) {
      setRecipientName("");
      setVerificationStatus("idle");
      return;
    }

    const matchedRecipient = recipients.find((item) => {
      return (
        item.upiId?.toLowerCase() === enteredValue ||
        item.mobileNumber === enteredValue
      );
    });

    if (matchedRecipient) {
      setRecipientName(matchedRecipient.name);
      setVerificationStatus("verified");
    } else {
      setRecipientName("");
      setVerificationStatus("not-found");
    }
  }

  async function handleAddRecipient(event) {
    event.preventDefault();
    setRecipientError("");

    if (
      !recipientForm.upiId.trim() &&
      !recipientForm.mobileNumber.trim()
    ) {
      setRecipientError("Enter a UPI ID or mobile number.");
      return;
    }

    try {
      await apiRequest("/api/upi-recipients", {
        method: "POST",
        body: JSON.stringify({
          name: recipientForm.name.trim(),
          upiId: recipientForm.upiId.trim(),
          mobileNumber: recipientForm.mobileNumber.trim(),
        }),
      });

      setRecipientForm({
        name: "",
        upiId: "",
        mobileNumber: "",
      });

      setShowRecipientForm(false);

      await refreshRecipients();

      addNotification({
        title: "UPI Recipient Added",
        message: "Recipient has been saved successfully.",
        type: "success",
      });
    } catch (error) {
      setRecipientError(
        error.message || "Unable to add recipient."
      );
    }
  }

  async function handleDeleteRecipient(id) {
    const confirmed = window.confirm(
      "Are you sure you want to remove this UPI recipient?"
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/api/upi-recipients/${id}`, {
        method: "DELETE",
      });

      const deletedRecipient = recipients.find(
        (item) => String(item.id) === String(id)
      );

      if (
        deletedRecipient &&
        (
          deletedRecipient.upiId?.toLowerCase() ===
            recipient.trim().toLowerCase() ||
          deletedRecipient.mobileNumber === recipient.trim()
        )
      ) {
        setRecipient("");
        setRecipientName("");
        setVerificationStatus("idle");
        setShowReview(false);
      }

      await refreshRecipients();

      addNotification({
        title: "UPI Recipient Removed",
        message: "Recipient has been removed successfully.",
        type: "success",
      });
    } catch (error) {
      setRecipientError(
        error.message || "Unable to remove recipient."
      );
    }
  }

  function handleSelectRecipient(item) {
    const value = item.upiId || item.mobileNumber;

    setRecipient(value);
    setRecipientName(item.name);
    setVerificationStatus("verified");
    setRecipientError("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    setPaymentError("");

    if (verificationStatus !== "verified") {
      setPaymentError("Please select a saved recipient.");
      return;
    }

    if (!selectedAccount || !selectedBankAccount) {
      setPaymentError("Please select a bank account.");
      return;
    }

    const numericAmount = Number(amount);

    if (
      !amount.trim() ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      !/^\d+(\.\d{1,2})?$/.test(amount.trim())
    ) {
      setPaymentError("Enter a valid amount with up to 2 decimal places.");
      return;
    }

    if (numericAmount > Number(selectedBankAccount.balance)) {
      setPaymentError("Insufficient bank account balance.");
      return;
    }

    setShowReview(true);
  }

  async function handleConfirmPayment() {
    if (paymentLoading) return;

    setPaymentLoading(true);
    setPaymentError("");

    try {
      const matchedRecipient = recipients.find((item) => {
        const enteredValue = recipient.trim().toLowerCase();

        return (
          item.upiId?.toLowerCase() === enteredValue ||
          item.mobileNumber === enteredValue
        );
      });

      if (!matchedRecipient) {
        throw new Error("Saved recipient could not be found.");
      }

      const response = await apiRequest("/api/upi-payments/send", {
        method: "POST",
        body: JSON.stringify({
          bankAccountId: Number(selectedAccount),
          recipientId: Number(matchedRecipient.id),
          amount: Number(amount),
        }),
      });

      setTransactionId(`UPI-${response.id}`);
      setTransactionDate(
        response.createdAt
          ? new Date(response.createdAt).toLocaleString("en-IN")
          : new Date().toLocaleString("en-IN")
      );

      setPaymentSuccess(true);
      setPaymentFailed(false);
      setShowReview(false);

      addNotification({
        title: "Payment Successful",
        message: `Your demo payment of ₹${Number(amount).toFixed(2)} to ${recipientName} was successful.`,
        type: "success",
      });

      await Promise.all([
        refreshAccounts().catch(() => {}),
        refreshTransactions().catch(() => {}),
      ]);
    } catch (error) {
      setPaymentError(
        error.message || "Unable to complete payment."
      );
    } finally {
      setPaymentLoading(false);
    }
  }

  function handleSimulateFailedPayment() {
    setTransactionId(`SIM-${Date.now()}`);
    setTransactionDate(new Date().toLocaleString("en-IN"));

    setPaymentFailed(true);
    setPaymentSuccess(false);
    setPaymentError("");

    addNotification({
      title: "Payment Simulation Failed",
      message: "The simulated payment failed. No money was deducted.",
      type: "failed",
    });
  }

  function handleDone() {
    setPaymentSuccess(false);
    setPaymentFailed(false);
    setShowReview(false);

    setRecipient("");
    setRecipientName("");
    setVerificationStatus("idle");

    setAmount("");
    setNote("");
    setPaymentError("");

    setTransactionId("");
    setTransactionDate("");

    const defaultAccount =
      accounts.find((account) => account.isDefault) || accounts[0];

    setSelectedAccount(
      defaultAccount ? String(defaultAccount.id) : ""
    );
  }

  return (
    <section className="payment-page">
      <div className="page-heading">
        <div>
          <h1>Send Money</h1>
          <p>Transfer money securely to your recipient.</p>
        </div>
      </div>

      <div className="payment-layout">
        <form className="payment-form" onSubmit={handleSubmit}>
          {paymentSuccess ? (
            <div className="payment-success-screen">
              <div className="success-icon">✓</div>

              <h2>Payment Successful!</h2>

              <p>
                Your demo payment has been completed successfully.
                Your bank account balance has been updated.
              </p>

              <div className="payment-receipt">
                <div className="receipt-amount">
                  ₹{Number(amount).toFixed(2)}
                </div>

                <div className="receipt-row">
                  <span>Recipient Name</span>
                  <strong>{recipientName}</strong>
                </div>

                <div className="receipt-row">
                  <span>UPI ID / Phone</span>
                  <strong>{recipient}</strong>
                </div>

                <div className="receipt-row">
                  <span>Paid From</span>
                  <strong>{selectedBank}</strong>
                </div>

                <div className="receipt-row">
                  <span>Account Number</span>
                  <strong>•••• {selectedAccountLast4}</strong>
                </div>

                <div className="receipt-row">
                  <span>Payment Note</span>
                  <strong>{note || "No note"}</strong>
                </div>

                <div className="receipt-row">
                  <span>Transaction ID</span>
                  <strong>{transactionId}</strong>
                </div>

                <div className="receipt-row">
                  <span>Date</span>
                  <strong>{transactionDate}</strong>
                </div>
              </div>

              <button
                type="button"
                className="payment-submit-button"
                onClick={handleDone}
              >
                Done
              </button>
            </div>
          ) : paymentFailed ? (
            <div className="payment-success-screen">
              <div className="success-icon">!</div>

              <h2>Payment Failed</h2>

              <p>
                This was a simulated failure. No money was deducted
                from your account.
              </p>

              <div className="payment-receipt">
                <div className="receipt-amount">
                  ₹{Number(amount).toFixed(2)}
                </div>

                <div className="receipt-row">
                  <span>Recipient</span>
                  <strong>{recipientName}</strong>
                </div>

                <div className="receipt-row">
                  <span>Transaction Reference</span>
                  <strong>{transactionId}</strong>
                </div>

                <div className="receipt-row">
                  <span>Date</span>
                  <strong>{transactionDate}</strong>
                </div>
              </div>

              <button
                type="button"
                className="payment-submit-button"
                onClick={handleDone}
              >
                Done
              </button>
            </div>
          ) : showReview ? (
            <>
              <div className="form-section-heading">
                <div className="form-heading-icon">
                  <IndianRupee size={20} />
                </div>

                <div>
                  <h2>Review Payment</h2>
                  <p>Check the details before confirming.</p>
                </div>
              </div>

              <div className="form-group">
                <label>Recipient</label>
                <strong>{recipientName}</strong>
                <p>{recipient}</p>
              </div>

              <div className="form-group">
                <label>Paying From</label>
                <strong>{selectedBank}</strong>
                <p>Account ending in {selectedAccountLast4}</p>
              </div>

              <div className="form-group">
                <label>Amount</label>
                <h2>₹{Number(amount).toFixed(2)}</h2>
              </div>

              <div className="form-group">
                <label>Payment Note</label>
                <p>{note || "No note added"}</p>
              </div>

              {paymentError && (
                <p className="recipient-not-found">{paymentError}</p>
              )}

              <button
                className="payment-submit-button"
                type="button"
                onClick={handleConfirmPayment}
                disabled={paymentLoading}
              >
                {paymentLoading
                  ? "Processing Payment..."
                  : "Confirm Payment"}
                {!paymentLoading && <ChevronRight size={18} />}
              </button>

              <button
                type="button"
                className="transfer-type-btn"
                onClick={() => setShowReview(false)}
                disabled={paymentLoading}
              >
                Edit Details
              </button>

              <button
                type="button"
                className="transfer-type-btn"
                onClick={handleSimulateFailedPayment}
                disabled={paymentLoading}
              >
                Simulate Failed Payment
              </button>
            </>
          ) : (
            <>
              <div className="form-section-heading">
                <div className="form-heading-icon">
                  <UserRound size={20} />
                </div>

                <div>
                  <h2>Send Money</h2>
                  <p>Enter recipient and payment details.</p>
                </div>
              </div>

              <div className="form-group">
                <label>UPI ID or Mobile Number</label>

                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. name@upi or 9876543210"
                  value={recipient}
                  onChange={(event) => {
                    setRecipient(event.target.value);
                    verifyRecipient(event.target.value);
                  }}
                />

                {verificationStatus === "verified" && (
                  <p className="recipient-verified">
                    ✓ {recipientName}
                  </p>
                )}

                {verificationStatus === "not-found" && (
                  <p className="recipient-not-found">
                    Recipient not found in saved list
                  </p>
                )}
              </div>

              <div className="form-group">
                <label>Bank Account</label>

                <select
                  className="form-input"
                  value={selectedAccount}
                  onChange={(event) =>
                    setSelectedAccount(event.target.value)
                  }
                  required
                >
                  <option value="">Select bank account</option>

                  {accounts.map((account) => (
                    <option
                      key={account.id}
                      value={String(account.id)}
                    >
                      {account.bank} •••• {account.last4}
                    </option>
                  ))}
                </select>

                {accounts.length === 0 && (
                  <p className="recipient-not-found">
                    No bank accounts available. Add a bank account first.
                  </p>
                )}
              </div>

              <div className="form-group">
                <label>Amount (₹)</label>

                <input
                  type="number"
                  className="form-input"
                  placeholder="Enter amount"
                  min="0.01"
                  step="0.01"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Note (optional)</label>

                <input
                  type="text"
                  className="form-input"
                  placeholder="Add a note"
                  maxLength={255}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                />
              </div>

              {paymentError && (
                <p className="recipient-not-found">{paymentError}</p>
              )}

              <button
                className="payment-submit-button"
                type="submit"
                disabled={accounts.length === 0}
              >
                Review Payment
                <ChevronRight size={18} />
              </button>
            </>
          )}
        </form>

        <div className="saved-recipients">
          <div className="recipients-header">
            <h3>Saved Recipients</h3>

            <button
              type="button"
              className="transfer-type-btn"
              onClick={() => setShowRecipientForm(!showRecipientForm)}
            >
              {showRecipientForm ? "Cancel" : "+ Add"}
            </button>
          </div>

          {showRecipientForm && (
            <form
              className="recipient-form"
              onSubmit={handleAddRecipient}
            >
              <input
                type="text"
                className="form-input"
                placeholder="Name"
                value={recipientForm.name}
                onChange={(event) =>
                  setRecipientForm({
                    ...recipientForm,
                    name: event.target.value,
                  })
                }
                required
              />

              <input
                type="text"
                className="form-input"
                placeholder="UPI ID"
                value={recipientForm.upiId}
                onChange={(event) =>
                  setRecipientForm({
                    ...recipientForm,
                    upiId: event.target.value,
                  })
                }
              />

              <input
                type="text"
                className="form-input"
                placeholder="Mobile Number"
                value={recipientForm.mobileNumber}
                onChange={(event) =>
                  setRecipientForm({
                    ...recipientForm,
                    mobileNumber: event.target.value,
                  })
                }
              />

              {recipientError && (
                <p className="recipient-not-found">{recipientError}</p>
              )}

              <button
                type="submit"
                className="payment-submit-button"
              >
                Save Recipient
              </button>
            </form>
          )}

          {recipientError && !showRecipientForm && (
            <p className="recipient-not-found">{recipientError}</p>
          )}

          {recipientsLoading ? (
            <p>Loading...</p>
          ) : recipients.length === 0 ? (
            <p>No saved recipients.</p>
          ) : (
            <ul className="recipients-list">
              {recipients.map((item) => (
                <li key={item.id} className="recipient-item">
                  <button
                    type="button"
                    className="recipient-select"
                    onClick={() => handleSelectRecipient(item)}
                  >
                    <UserRound size={18} />

                    <div>
                      <strong>{item.name}</strong>
                      <p>{item.upiId || item.mobileNumber}</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    className="recipient-delete"
                    onClick={() => handleDeleteRecipient(item.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

export default Payments;

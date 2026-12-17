
import { useEffect, useMemo, useState } from "react";

import {
  Search,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowLeft,
  CheckCircle,
  Clock,
  Copy,
  RefreshCw,
} from "lucide-react";

import { useTransactions } from "../context/TransactionContext";

function Transactions() {
  const {
    transactions,
    transactionsLoading,
    transactionsError,
    refreshTransactions,
  } = useTransactions();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [copyMessage, setCopyMessage] = useState("");

  useEffect(() => {
    refreshTransactions();
  }, [refreshTransactions]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        !searchValue ||
        [
          transaction.name,
          transaction.description,
          transaction.transactionId,
          transaction.counterpartyReference,
          transaction.accountNumber,
          transaction.senderAccountNumber,
          transaction.receiverAccountNumber,
          transaction.date,
          transaction.amount,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(searchValue)
          );

      const matchesType =
        typeFilter === "all" || transaction.type === typeFilter;

      const status = String(transaction.status || "SUCCESS").toLowerCase();

      const matchesStatus =
        statusFilter === "all" ||
        status === statusFilter ||
        (statusFilter === "success" && status === "successful");

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [transactions, search, typeFilter, statusFilter]);

  function formatAmount(amount) {
    return Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  async function copyTransactionId(transactionId) {
    try {
      await navigator.clipboard.writeText(String(transactionId));
      setCopyMessage("Transaction ID copied.");

      setTimeout(() => setCopyMessage(""), 2000);
    } catch {
      setCopyMessage("Unable to copy transaction ID.");
    }
  }

  if (selectedTransaction) {
    const transaction = selectedTransaction;

    return (
      <div className="transactions-page">
        <button
          className="back-button"
          onClick={() => setSelectedTransaction(null)}
        >
          <ArrowLeft size={18} />
          Back to Transactions
        </button>

        <div className="transaction-detail-card">
          <div className="transaction-detail-icon">
            {transaction.type === "sent" ? (
              <ArrowUpRight size={28} />
            ) : (
              <ArrowDownLeft size={28} />
            )}
          </div>

          <h1>Transaction Details</h1>

          <h2
            className={
              transaction.type === "sent"
                ? "amount-sent"
                : "amount-received"
            }
          >
            {transaction.type === "sent" ? "-" : "+"}₹
            {formatAmount(transaction.amount)}
          </h2>

          <span className="transaction-status success">
            <CheckCircle size={15} />
            {transaction.status || "Success"}
          </span>

          <div className="transaction-detail-list">
            <div>
              <span>Name</span>
              <strong>{transaction.name}</strong>
            </div>

            <div>
              <span>Description</span>
              <strong>{transaction.description}</strong>
            </div>

            <div>
              <span>Transaction Type</span>
              <strong>{transaction.paymentMethod || transaction.transactionType}</strong>
            </div>

            <div>
              <span>Transaction ID</span>
              <strong>{transaction.transactionId}</strong>

              <button
                type="button"
                onClick={() =>
                  copyTransactionId(transaction.transactionId)
                }
              >
                <Copy size={15} />
                Copy
              </button>
            </div>

            {transaction.counterpartyReference && (
              <div>
                <span>UPI ID / Reference</span>
                <strong>{transaction.counterpartyReference}</strong>
              </div>
            )}

            {transaction.senderAccountNumber && (
              <div>
                <span>Sender Account</span>
                <strong>
                  •••• {String(transaction.senderAccountNumber).slice(-4)}
                </strong>
              </div>
            )}

            {transaction.receiverAccountNumber && (
              <div>
                <span>Receiver Account</span>
                <strong>
                  •••• {String(transaction.receiverAccountNumber).slice(-4)}
                </strong>
              </div>
            )}

            {transaction.accountNumber && (
              <div>
                <span>Bank Account</span>
                <strong>
                  •••• {String(transaction.accountNumber).slice(-4)}
                </strong>
              </div>
            )}

            <div>
              <span>Date</span>
              <strong>{transaction.date || "Not available"}</strong>
            </div>
          </div>

          {copyMessage && <p>{copyMessage}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="transactions-page">
      <div className="page-heading">
        <h1>Transactions</h1>
        <p>View your bank, wallet, and UPI transaction history.</p>
      </div>

      <div className="transaction-controls">
        <div className="transaction-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={typeFilter}
          onChange={(event) => setTypeFilter(event.target.value)}
        >
          <option value="all">All transactions</option>
          <option value="sent">Money sent</option>
          <option value="received">Money received</option>
        </select>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="success">Successful</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      <div className="transactions-card">
        <div className="transactions-card-header">
          <h2>Transaction History</h2>
          <span>{filteredTransactions.length} transactions</span>
        </div>

        {transactionsLoading ? (
          <div className="empty-transactions">
            <Clock size={32} />
            <p>Loading transactions...</p>
          </div>
        ) : transactionsError && transactions.length === 0 ? (
          <div className="empty-transactions">
            <p>{transactionsError}</p>

            <button type="button" onClick={refreshTransactions}>
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="empty-transactions">
            <ArrowLeftRight size={32} />
            <p>No transactions found.</p>
          </div>
        ) : (
          <div className="transactions-list">
            {filteredTransactions.map((transaction) => (
              <div
                className="transaction-row"
                key={transaction.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedTransaction(transaction)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelectedTransaction(transaction);
                  }
                }}
              >
                <div className="transaction-icon">
                  {transaction.type === "sent" ? (
                    <ArrowUpRight size={20} />
                  ) : (
                    <ArrowDownLeft size={20} />
                  )}
                </div>

                <div className="transaction-details">
                  <h3>{transaction.name}</h3>
                  <p>{transaction.description}</p>
                  <span>{transaction.date}</span>
                  <span>ID: {transaction.transactionId}</span>
                </div>

                <div className="transaction-amount">
                  <strong
                    className={
                      transaction.type === "sent"
                        ? "amount-sent"
                        : "amount-received"
                    }
                  >
                    {transaction.type === "sent" ? "-" : "+"}₹
                    {formatAmount(transaction.amount)}
                  </strong>

                  <span className="transaction-status success">
                    {transaction.status || "Success"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Transactions;

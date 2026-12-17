
import {
  ArrowUpRight,
  ArrowDownLeft,
  CreditCard,
  ScanLine,
  RefreshCw,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

import { useTransactions } from "../context/TransactionContext";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const navigate = useNavigate();

  const {
    transactions,
    transactionsLoading,
    transactionsError,
    refreshTransactions,
  } = useTransactions();

  const { user } = useAuth();

  useEffect(() => {
    refreshTransactions();
  }, [refreshTransactions]);

  const latestTransactions = transactions.slice(0, 5);

  function formatAmount(amount) {
    return Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  return (
    <section className="dashboard-content">
      <div className="welcome-section">
        <div>
          <h1>
            Welcome back{user?.fullName ? `, ${user.fullName}` : ""} 👋
          </h1>
          <p>Here is your latest financial activity.</p>
        </div>
      </div>

      <section className="quick-actions">
        <h2>Quick Actions</h2>

        <div className="quick-action-grid">
          <button
            className="quick-action"
            onClick={() => navigate("/payments")}
          >
            <div className="quick-icon">
              <ArrowUpRight size={22} />
            </div>
            <span>Send Money</span>
          </button>

          <button
            className="quick-action"
            onClick={() => navigate("/receive-money")}
          >
            <div className="quick-icon">
              <ArrowDownLeft size={22} />
            </div>
            <span>Receive Money</span>
          </button>

          <button
            className="quick-action"
            onClick={() => navigate("/bank-transfer")}
          >
            <div className="quick-icon">
              <CreditCard size={22} />
            </div>
            <span>Bank Transfer</span>
          </button>

          <button
            className="quick-action"
            onClick={() => navigate("/scan-pay")}
          >
            <div className="quick-icon">
              <ScanLine size={22} />
            </div>
            <span>Scan & Pay</span>
          </button>
        </div>
      </section>

      <section className="transactions-section">
        <div className="section-heading">
          <h2>Recent Transactions</h2>

          <button
            className="view-all"
            onClick={() => navigate("/transactions")}
          >
            View All
          </button>
        </div>

        {transactionsLoading ? (
          <p>Loading transactions...</p>
        ) : transactionsError && latestTransactions.length === 0 ? (
          <div className="empty-transactions">
            <p>{transactionsError}</p>

            <button onClick={refreshTransactions}>
              <RefreshCw size={15} /> Try Again
            </button>
          </div>
        ) : latestTransactions.length === 0 ? (
          <div className="empty-transactions">
            <p>No transactions yet.</p>
            <span>Your completed transactions will appear here.</span>
          </div>
        ) : (
          latestTransactions.map((transaction) => (
            <div className="transaction-row" key={transaction.id}>
              <div
                className={`transaction-icon ${
                  transaction.type === "received" ? "credit" : "debit"
                }`}
              >
                {transaction.type === "received" ? (
                  <ArrowDownLeft size={20} />
                ) : (
                  <ArrowUpRight size={20} />
                )}
              </div>

              <div className="transaction-info">
                <h3>{transaction.name}</h3>
                <p>{transaction.description}</p>
              </div>

              <div className="transaction-amount">
                <h3
                  className={
                    transaction.type === "received" ? "credit" : "debit"
                  }
                >
                  {transaction.type === "received" ? "+" : "-"}₹
                  {formatAmount(transaction.amount)}
                </h3>

                <p>{transaction.date}</p>
              </div>
            </div>
          ))
        )}
      </section>
    </section>
  );
}

export default Dashboard;


import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

import { apiRequest } from "../services/api";

const TransactionContext = createContext(null);

function formatDate(value) {
  if (!value) return "";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleString("en-IN");
}

function normalizeBankTransaction(transaction) {
  const isDebit =
    String(transaction.transactionType || "").toUpperCase() === "DEBIT";

  const counterpartyAccount = isDebit
    ? transaction.receiverAccountNumber
    : transaction.senderAccountNumber;

  return {
    id: `BANK-${transaction.id}`,
    transactionId: `BANK-${transaction.id}`,
    transactionType: "BANK_TRANSFER",
    name: counterpartyAccount
      ? `Account ending ${String(counterpartyAccount).slice(-4)}`
      : "Bank account",
    description: "Bank account transfer",
    amount: Number(transaction.amount || 0),
    type: isDebit ? "sent" : "received",
    status: "SUCCESS",
    date: formatDate(transaction.createdAt),
    createdAt: transaction.createdAt,
    senderAccountNumber: transaction.senderAccountNumber,
    receiverAccountNumber: transaction.receiverAccountNumber,
    accountNumber: isDebit
      ? transaction.senderAccountNumber
      : transaction.receiverAccountNumber,
    paymentMethod: "Bank Transfer",
  };
}

function normalizeWalletTransaction(transaction) {
  const transactionType = String(
    transaction.transactionType || ""
  ).toUpperCase();

  const isAddMoney = transactionType === "ADD_MONEY";

  return {
    id: `WALLET-${transaction.id}`,
    transactionId: `WALLET-${transaction.id}`,
    transactionType,
    name: isAddMoney ? "Wallet Added" : "Wallet Withdrawal",
    description: isAddMoney
      ? "Money added to wallet"
      : "Money withdrawn from wallet",
    amount: Number(transaction.amount || 0),
    type: isAddMoney ? "received" : "sent",
    status: "SUCCESS",
    date: formatDate(transaction.createdAt),
    createdAt: transaction.createdAt,
    accountNumber: transaction.accountNumber || "",
    paymentMethod: "Wallet",
  };
}

function normalizeUpiTransaction(transaction) {
  const transactionType = String(
    transaction.transactionType || ""
  ).toUpperCase();

  const isReceived = transactionType === "UPI_RECEIVED";

  return {
    id: `UPI-${transaction.id}`,
    transactionId: `UPI-${transaction.id}`,
    transactionType,
    name: transaction.counterpartyName || "UPI Contact",
    description: isReceived
      ? "UPI payment received"
      : "UPI payment sent",
    amount: Number(transaction.amount || 0),
    type: isReceived ? "received" : "sent",
    status: transaction.status || "SUCCESS",
    date: formatDate(transaction.createdAt),
    createdAt: transaction.createdAt,
    accountNumber: transaction.accountNumber || "",
    counterpartyReference: transaction.counterpartyReference || "",
    paymentMethod: "UPI",
  };
}

export function TransactionProvider({ children }) {
  const [transactions, setTransactions] = useState([]);
  const [transactionsLoading, setTransactionsLoading] = useState(true);
  const [transactionsError, setTransactionsError] = useState("");

  const refreshTransactions = useCallback(async () => {
    setTransactionsLoading(true);
    setTransactionsError("");

    const results = await Promise.allSettled([
      apiRequest("/api/transactions"),
      apiRequest("/api/wallet/transactions"),
      apiRequest("/api/upi-payments"),
    ]);

    const [bankResult, walletResult, upiResult] = results;

    const failedSources = [];

    const bankTransactions =
      bankResult.status === "fulfilled" &&
      Array.isArray(bankResult.value)
        ? bankResult.value.map(normalizeBankTransaction)
        : [];

    const walletTransactions =
      walletResult.status === "fulfilled" &&
      Array.isArray(walletResult.value)
        ? walletResult.value.map(normalizeWalletTransaction)
        : [];

    const upiTransactions =
      upiResult.status === "fulfilled" &&
      Array.isArray(upiResult.value)
        ? upiResult.value.map(normalizeUpiTransaction)
        : [];

    if (bankResult.status === "rejected") {
      failedSources.push("bank transfers");
    }

    if (walletResult.status === "rejected") {
      failedSources.push("wallet transactions");
    }

    if (upiResult.status === "rejected") {
      failedSources.push("UPI transactions");
    }

    const combinedTransactions = [
      ...bankTransactions,
      ...walletTransactions,
      ...upiTransactions,
    ].sort((a, b) => {
      return (
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
      );
    });

    setTransactions(combinedTransactions);

    if (failedSources.length === 3) {
      setTransactionsError(
        "Unable to load transaction history. Please try again."
      );
    } else if (failedSources.length > 0) {
      setTransactionsError(
        `Some transaction records could not be loaded: ${failedSources.join(
          ", "
        )}.`
      );
    }

    setTransactionsLoading(false);
  }, []);

  useEffect(() => {
    refreshTransactions();
  }, [refreshTransactions]);

  return (
    <TransactionContext.Provider
      value={{
        transactions,
        transactionsLoading,
        transactionsError,
        refreshTransactions,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
}

export function useTransactions() {
  const context = useContext(TransactionContext);

  if (!context) {
    throw new Error(
      "useTransactions must be used inside TransactionProvider"
    );
  }

  return context;
}

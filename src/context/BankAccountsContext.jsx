
import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import { apiRequest } from "../services/api";

const BankAccountsContext = createContext(null);

function getBankName(ifscCode) {
  const bankCodes = {
    HDFC: "HDFC Bank",
    SBIN: "State Bank of India",
    ICIC: "ICICI Bank",
    UTIB: "Axis Bank",
    BARB: "Bank of Baroda",
    PUNB: "Punjab National Bank",
  };

  return bankCodes[ifscCode?.substring(0, 4)] || "Bank";
}

function formatAccount(account) {
  return {
    id: account.id,
    bank: getBankName(account.ifscCode),
    type: account.accountType === "SAVINGS" ? "Savings" : "Current",
    accountNumber: account.accountNumber,
    last4: account.accountNumber.slice(-4),
    balance: Number(account.balance),
    ifscCode: account.ifscCode,
    branchName: account.branchName,
    isDefault: account.default ?? account.isDefault ?? false,
  };
}

export function BankAccountsProvider({ children }) {
  const [accounts, setAccounts] = useState([]);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [accountsError, setAccountsError] = useState("");

  const refreshAccounts = useCallback(async () => {
    setAccountsLoading(true);
    setAccountsError("");

    try {
      const response = await apiRequest("/api/accounts");
      setAccounts(Array.isArray(response) ? response.map(formatAccount) : []);
    } catch (error) {
      setAccountsError(error.message || "Unable to load bank accounts.");
      throw error;
    } finally {
      setAccountsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAccounts().catch(() => {
      // The error is stored in accountsError for the UI to display.
    });
  }, [refreshAccounts]);

  async function addAccount(accountData) {
    const response = await apiRequest("/api/accounts", {
      method: "POST",
      body: JSON.stringify(accountData),
    });

    const newAccount = formatAccount(response);
    await refreshAccounts();

    return newAccount;
  }

  async function setDefaultAccount(accountId) {
    await apiRequest(`/api/accounts/${accountId}/default`, {
      method: "PATCH",
    });

    await refreshAccounts();
  }

  async function archiveAccount(accountId) {
    await apiRequest(`/api/accounts/${accountId}`, {
      method: "DELETE",
    });

    await refreshAccounts();
  }

  return (
    <BankAccountsContext.Provider
      value={{
        accounts,
        setAccounts,
        accountsLoading,
        accountsError,
        refreshAccounts,
        addAccount,
        setDefaultAccount,
        archiveAccount,
      }}
    >
      {children}
    </BankAccountsContext.Provider>
  );
}

export function useBankAccounts() {
  const context = useContext(BankAccountsContext);

  if (!context) {
    throw new Error(
      "useBankAccounts must be used inside BankAccountsProvider"
    );
  }

  return context;
}

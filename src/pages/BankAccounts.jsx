
import { useEffect, useState } from "react";
import { Landmark, Plus, X, Star, Trash2 } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useBankAccounts } from "../context/BankAccountsContext";
import { useNotifications } from "../context/NotificationContext";
import SensitiveDataGate from "../components/SensitiveDataGate";

function BankAccounts() {
  const { isUnlocked, lock } = useAuth();

  const {
    accounts,
    accountsLoading,
    accountsError,
    refreshAccounts,
    addAccount,
    setDefaultAccount,
    archiveAccount,
  } = useBankAccounts();

  const { addNotification } = useNotifications();

  const [showForm, setShowForm] = useState(false);
  const [activeGate, setActiveGate] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [actionAccountId, setActionAccountId] = useState(null);

  const [formData, setFormData] = useState({
    accountNumber: "",
    accountType: "SAVINGS",
    ifscCode: "",
    branchName: "",
  });

  useEffect(() => {
    refreshAccounts().catch(() => {});
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: name === "ifscCode" ? value.toUpperCase() : value,
    }));
  }

  async function handleAddAccount(event) {
    event.preventDefault();
    setFormError("");

    if (!/^[0-9]{8,20}$/.test(formData.accountNumber)) {
      setFormError("Account number must contain 8 to 20 digits.");
      return;
    }

    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.ifscCode)) {
      setFormError("Please enter a valid IFSC code.");
      return;
    }

    setFormLoading(true);

    try {
      const newAccount = await addAccount(formData);

      addNotification({
        title: "Bank Account Linked",
        message: `${newAccount.bank} account ending in ${newAccount.last4} has been linked successfully.`,
        type: "success",
      });

      setFormData({
        accountNumber: "",
        accountType: "SAVINGS",
        ifscCode: "",
        branchName: "",
      });

      setShowForm(false);
    } catch (error) {
      setFormError(error.message || "Unable to link bank account.");
    } finally {
      setFormLoading(false);
    }
  }

  async function handleSetDefault(account) {
    setActionAccountId(account.id);

    try {
      await setDefaultAccount(account.id);

      addNotification({
        title: "Default Account Updated",
        message: `${account.bank} account ending in ${account.last4} is now your default account.`,
        type: "success",
      });
    } catch (error) {
      addNotification({
        title: "Unable to Update Default",
        message: error.message || "Please try again.",
        type: "error",
      });
    } finally {
      setActionAccountId(null);
    }
  }

  async function handleArchiveAccount(account) {
    const confirmed = window.confirm(
      `Remove ${account.bank} account ending in ${account.last4} from your linked accounts? Transaction history will be preserved.`
    );

    if (!confirmed) return;

    setActionAccountId(account.id);

    try {
      await archiveAccount(account.id);

      if (activeGate === account.id) {
        setActiveGate(null);
      }

      lock(account.id);

      addNotification({
        title: "Bank Account Removed",
        message: `${account.bank} account ending in ${account.last4} has been removed. Its transaction history is preserved.`,
        type: "success",
      });
    } catch (error) {
      addNotification({
        title: "Unable to Remove Account",
        message: error.message || "Please try again.",
        type: "error",
      });
    } finally {
      setActionAccountId(null);
    }
  }

  const totalBalance = accounts.reduce(
    (total, account) => total + account.balance,
    0
  );

  return (
    <div className="bank-accounts-page">
      <div className="page-heading">
        <div>
          <h1>Bank Accounts</h1>
          <p>Manage your linked bank accounts.</p>
        </div>

        <div className="bank-page-actions">
          <button
            className="add-account-btn"
            onClick={() => {
              setShowForm(!showForm);
              setFormError("");
            }}
          >
            {showForm ? <X size={18} /> : <Plus size={18} />}
            {showForm ? "Cancel" : "Add Account"}
          </button>
        </div>
      </div>

      <div className="accounts-summary">
        <span>Total linked accounts</span>
        <h2>{accounts.length}</h2>

        <p>
          Amount in all accounts:{" "}
          {isUnlocked("combined")
            ? `₹${totalBalance.toLocaleString("en-IN")}`
            : "••••••"}
        </p>

        {!isUnlocked("combined") ? (
          activeGate === "combined" ? (
            <div>
              <SensitiveDataGate itemId="combined" />

              <button
                className="account-action-btn"
                onClick={() => setActiveGate(null)}
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              className="account-action-btn"
              onClick={() => setActiveGate("combined")}
            >
              Amount in all accounts
            </button>
          )
        ) : (
          <button
            className="account-action-btn"
            onClick={() => {
              lock("combined");
              setActiveGate(null);
            }}
          >
            Hide Combined Balance
          </button>
        )}
      </div>

      {showForm && (
        <form className="add-account-form" onSubmit={handleAddAccount}>
          <h2>Link a Bank Account</h2>

          <div className="account-form-grid">
            <div className="account-form-field">
              <label htmlFor="accountNumber">Account Number</label>
              <input
                id="accountNumber"
                name="accountNumber"
                type="text"
                inputMode="numeric"
                maxLength={20}
                placeholder="Enter demo account number"
                value={formData.accountNumber}
                onChange={handleChange}
                required
              />
            </div>

            <div className="account-form-field">
              <label htmlFor="accountType">Account Type</label>
              <select
                id="accountType"
                name="accountType"
                value={formData.accountType}
                onChange={handleChange}
              >
                <option value="SAVINGS">Savings Account</option>
                <option value="CURRENT">Current Account</option>
              </select>
            </div>

            <div className="account-form-field">
              <label htmlFor="ifscCode">IFSC Code</label>
              <input
                id="ifscCode"
                name="ifscCode"
                type="text"
                maxLength={11}
                placeholder="e.g. HDFC0001234"
                value={formData.ifscCode}
                onChange={handleChange}
                required
              />
            </div>

            <div className="account-form-field">
              <label htmlFor="branchName">Branch Name</label>
              <input
                id="branchName"
                name="branchName"
                type="text"
                placeholder="e.g. Ahmedabad Main"
                value={formData.branchName}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {formError && <p className="auth-error">{formError}</p>}

          <button
            type="submit"
            className="save-account-btn"
            disabled={formLoading}
          >
            {formLoading ? "Linking Account..." : "Link Demo Account"}
          </button>

          <p className="demo-notice">
            Demo only. This does not connect to a real bank or move real money.
          </p>
        </form>
      )}

      {accountsError && (
        <div className="auth-error">
          {accountsError}
          <button
            className="account-action-btn"
            onClick={() => refreshAccounts().catch(() => {})}
          >
            Retry
          </button>
        </div>
      )}

      {accountsLoading ? (
        <p>Loading your bank accounts...</p>
      ) : (
        <>
          <div className="bank-account-list">
            {accounts.map((account) => (
              <div className="bank-account-card" key={account.id}>
                <div className="bank-account-top">
                  <div className="bank-account-icon">
                    <Landmark size={24} />
                  </div>

                  <div className="bank-account-title">
                    <h2>{account.bank}</h2>

                    {account.isDefault && (
                      <p>
                        <Star size={14} fill="currentColor" />
                        {" "}Default Account
                      </p>
                    )}

                    <p>{account.type} Account</p>
                    <p>Account ending in {account.last4}</p>
                    <p>Branch: {account.branchName}</p>
                    <p>IFSC: {account.ifscCode}</p>
                  </div>
                </div>

                <div className="account-balance-section">
                  <span>Demo Balance</span>

                  <h3>
                    {isUnlocked(account.id)
                      ? `₹${account.balance.toLocaleString("en-IN")}`
                      : "••••••"}
                  </h3>

                  {!isUnlocked(account.id) ? (
                    activeGate === account.id ? (
                      <div>
                        <SensitiveDataGate itemId={account.id} />

                        <button
                          className="account-action-btn"
                          onClick={() => setActiveGate(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        className="account-action-btn"
                        onClick={() => setActiveGate(account.id)}
                      >
                        Check Balance
                      </button>
                    )
                  ) : (
                    <button
                      className="account-action-btn"
                      onClick={() => {
                        lock(account.id);
                        setActiveGate(null);
                      }}
                    >
                      Hide Balance
                    </button>
                  )}
                </div>

                <div className="bank-account-actions">
                  {!account.isDefault && (
                    <button
                      className="account-action-btn"
                      disabled={actionAccountId !== null}
                      onClick={() => handleSetDefault(account)}
                    >
                      <Star size={15} />
                      {actionAccountId === account.id
                        ? "Updating..."
                        : "Set Default"}
                    </button>
                  )}

                  <button
                    className="account-action-btn"
                    disabled={actionAccountId !== null}
                    onClick={() => handleArchiveAccount(account)}
                  >
                    <Trash2 size={15} />
                    {actionAccountId === account.id
                      ? "Processing..."
                      : "Remove Account"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {accounts.length === 0 && (
            <div className="no-bank-accounts">
              <Landmark size={36} />
              <h2>No bank accounts linked</h2>
              <p>Add a bank account to get started.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default BankAccounts;

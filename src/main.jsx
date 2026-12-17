
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App.jsx";
import { BankAccountsProvider } from "./context/BankAccountsContext";
import { AuthProvider } from "./context/AuthContext";
import { TransactionProvider } from "./context/TransactionContext";
import { NotificationProvider } from "./context/NotificationContext";

import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <BankAccountsProvider>
        <AuthProvider>
          <TransactionProvider>
            <NotificationProvider>
              <App />
            </NotificationProvider>
          </TransactionProvider>
        </AuthProvider>
      </BankAccountsProvider>
    </BrowserRouter>
  </StrictMode>
);

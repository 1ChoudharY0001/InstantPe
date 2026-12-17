
import { useEffect, useRef, useState } from "react";

import {
  LayoutDashboard,
  Wallet,
  History,
  UserRound,
  Settings,
  Bell,
  Landmark,
  CheckCircle,
  XCircle,
  Trash2,
  CheckCheck,
  LogOut,
} from "lucide-react";

import { useNotifications } from "./context/NotificationContext";
import { useAuth } from "./context/AuthContext";

import {
  NavLink,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Payments from "./pages/Payment";
import WalletPage from "./pages/Wallet";
import Transactions from "./pages/Transactions";
import Profile from "./pages/Profile";
import SettingsPage from "./pages/Setting";
import BankAccounts from "./pages/BankAccounts";
import ReceiveMoney from "./pages/ReceiveMoney";
import ScanPay from "./pages/ScanPay";
import BankTransfer from "./pages/BankTransfer";

import Login from "./pages/Login";
import Register from "./pages/Register";

import "./App.css";

function ProtectedRoute({ children }) {
  const { isAuthenticated, authLoading } = useAuth();

  if (authLoading) {
    return <div className="auth-loading">Loading your account...</div>;
  }

  return isAuthenticated
    ? children
    : <Navigate to="/login" replace />;
}

function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const notificationRef = useRef(null);

  const [showNotifications, setShowNotifications] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const {
    user,
    isAuthenticated,
    authLoading,
    logout,
  } = useAuth();

  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  useEffect(() => {
    setShowNotifications(false);
  }, [location.pathname]);

  const pageTitles = {
    "/dashboard": "Dashboard",
    "/payments": "Payments",
    "/wallet": "My Wallet",
    "/transactions": "Transactions",
    "/profile": "My Profile",
    "/settings": "Settings",
    "/bank-accounts": "Bank Accounts",
    "/receive-money": "Receive Money",
    "/scan-pay": "Scan & Pay",
    "/bank-transfer": "Bank Transfer",
  };

  const pageTitle = pageTitles[location.pathname] || "Dashboard";

  async function handleLogout() {
    try {
      setLoggingOut(true);
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  const userName = user?.fullName || "User";
  const userInitial = userName.charAt(0).toUpperCase();

  if (location.pathname === "/login" || location.pathname === "/register") {
    if (authLoading) {
      return <div className="auth-loading">Loading your account...</div>;
    }

    if (isAuthenticated) {
      return <Navigate to="/dashboard" replace />;
    }

    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    );
  }

  if (authLoading) {
    return <div className="auth-loading">Loading your account...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-container">
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">
            <Wallet size={24} />
          </div>
          <span>InstantPe</span>
        </div>

        <p className="menu-label">MENU</p>

        <nav className="navigation">

          <NavLink to="/dashboard" end className="nav-item">
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink to="/wallet" className="nav-item">
            <Wallet size={20} />
            <span>My Wallet</span>
          </NavLink>

          <NavLink to="/bank-accounts" className="nav-item">
            <Landmark size={20} />
            <span>Bank Accounts</span>
          </NavLink>

          <NavLink to="/transactions" className="nav-item">
            <History size={20} />
            <span>Transactions</span>
          </NavLink>

          <NavLink to="/profile" className="nav-item">
            <UserRound size={20} />
            <span>My Profile</span>
          </NavLink>

        </nav>

        <div className="sidebar-bottom">

          <NavLink to="/settings" className="nav-item">
            <Settings size={20} />
            <span>Settings</span>
          </NavLink>

          <div className="user-profile">
            <div className="avatar">{userInitial}</div>

            <div className="user-details">
              <p className="user-name">{userName}</p>
              <p className="user-role">Personal Account</p>
            </div>

            <button
              className="logout-button"
              onClick={handleLogout}
              disabled={loggingOut}
              title="Logout"
              aria-label="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>

        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">

          <div>
            <h2>{pageTitle}</h2>
            <p className="topbar-subtitle">
              Welcome back to your banking account
            </p>
          </div>

          <div className="topbar-actions">

            <div className="notification-wrapper" ref={notificationRef}>

              <button
                className="icon-button notification-button"
                aria-label="Notifications"
                onClick={() => {
                  const shouldOpen = !showNotifications;

                  setShowNotifications(shouldOpen);

                  if (shouldOpen) {
                    markAllAsRead();
                  }
                }}
              >
                <Bell size={20} />

                {unreadCount > 0 && (
                  <span className="notification-count">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="notification-panel">

                  <div className="notification-panel-header">

                    <div>
                      <h3>Notifications</h3>
                      <p>{unreadCount} unread notifications</p>
                    </div>

                    {unreadCount > 0 && (
                      <button
                        className="mark-all-button"
                        onClick={markAllAsRead}
                      >
                        <CheckCheck size={16} />
                        Mark all read
                      </button>
                    )}

                  </div>

                  <div className="notification-list">

                    {notifications.length === 0 ? (
                      <div className="empty-notifications">
                        <Bell size={32} />
                        <h4>No notifications yet</h4>
                        <p>
                          Your payment and account alerts will appear here.
                        </p>
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`notification-item ${
                            notification.isRead ? "read" : "unread"
                          }`}
                        >

                          <div
                            className={`notification-type-icon ${notification.type}`}
                          >
                            {notification.type === "success" ? (
                              <CheckCircle size={20} />
                            ) : notification.type === "failed" ? (
                              <XCircle size={20} />
                            ) : (
                              <Bell size={20} />
                            )}
                          </div>

                          <div
                            className="notification-content"
                            onClick={() => markAsRead(notification.id)}
                          >
                            <h4>{notification.title}</h4>
                            <p>{notification.message}</p>
                            <span>{notification.date}</span>
                          </div>

                          <div className="notification-actions">

                            {!notification.isRead && (
                              <span className="unread-indicator"></span>
                            )}

                            <button
                              aria-label="Delete notification"
                              title="Delete notification"
                              onClick={() =>
                                deleteNotification(notification.id)
                              }
                            >
                              <Trash2 size={16} />
                            </button>

                          </div>

                        </div>
                      ))
                    )}

                  </div>
                </div>
              )}

            </div>

            <button
              className="avatar"
              onClick={() => navigate("/profile")}
              aria-label="Open My Profile"
              title="My Profile"
            >
              {userInitial}
            </button>

          </div>
        </header>

        <Routes>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/payments" element={<ProtectedRoute><Payments /></ProtectedRoute>} />
          <Route path="/wallet" element={<ProtectedRoute><WalletPage /></ProtectedRoute>} />
          <Route path="/transactions" element={<ProtectedRoute><Transactions /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="/bank-accounts" element={<ProtectedRoute><BankAccounts /></ProtectedRoute>} />
          <Route path="/receive-money" element={<ProtectedRoute><ReceiveMoney /></ProtectedRoute>} />
          <Route path="/scan-pay" element={<ProtectedRoute><ScanPay /></ProtectedRoute>} />
          <Route path="/bank-transfer" element={<ProtectedRoute><BankTransfer /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />

        </Routes>

      </main>
    </div>
  );
}

export default App;

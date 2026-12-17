
import { useEffect, useState } from "react";
import {
  Bell,
  Moon,
  Globe,
  ShieldCheck,
  LockKeyhole,
} from "lucide-react";

function SettingsPage() {
  const [settings, setSettings] = useState(() => {
  try {
    const savedSettings = localStorage.getItem("appSettings");

    return savedSettings
      ? { ...{
          notifications: true,
          paymentAlerts: true,
          darkMode: false,
          language: "English",
          biometricLogin: false,
        }, ...JSON.parse(savedSettings) }
      : {
          notifications: true,
          paymentAlerts: true,
          darkMode: false,
          language: "English",
          biometricLogin: false,
        };
  } catch {
    return {
      notifications: true,
      paymentAlerts: true,
      darkMode: false,
      language: "English",
      biometricLogin: false,
    };
  }
});
useEffect(() => {
  localStorage.setItem(
    "appSettings",
    JSON.stringify(settings)
  );
}, [settings]);
useEffect(() => {
  document.documentElement.classList.toggle(
    "dark-mode",
    settings.darkMode
  );
}, [settings.darkMode]);

  function handleToggle(settingName) {
    setSettings({
      ...settings,
      [settingName]: !settings[settingName],
    });
  }

  function handleLanguageChange(event) {
    setSettings({
      ...settings,
      language: event.target.value,
    });
  }

  return (
    <div className="settings-page">
      <div className="page-heading">
        <div>
          <h1>Settings</h1>
          <p>Manage your app preferences and security.</p>
        </div>
      </div>

      <div className="settings-card">
        <h2>Preferences</h2>

        <div className="setting-row">
          <div className="setting-info">
            <Bell size={20} />
            <div>
              <h3>Notifications</h3>
              <p>Receive important account notifications.</p>
            </div>
          </div>

          <button
            className={`toggle-switch ${
              settings.notifications ? "active" : ""
            }`}
            onClick={() => handleToggle("notifications")}
            aria-label="Toggle notifications"
            aria-pressed={settings.notifications}
          >
            <span />
          </button>
        </div>

        <div className="setting-row">
          <div className="setting-info">
            <Bell size={20} />
            <div>
              <h3>Payment Alerts</h3>
              <p>Get notified about money sent and received.</p>
            </div>
          </div>

          <button
            className={`toggle-switch ${
              settings.paymentAlerts ? "active" : ""
            }`}
            onClick={() => handleToggle("paymentAlerts")}
            aria-label="Toggle payment alerts"
            aria-pressed={settings.paymentAlerts}
          >
            <span />
          </button>
        </div>

        <div className="setting-row">
          <div className="setting-info">
            <Moon size={20} />
            <div>
              <h3>Dark Mode</h3>
              <p>Use a darker appearance for the app.</p>
            </div>
          </div>

          <button
            className={`toggle-switch ${
              settings.darkMode ? "active" : ""
            }`}
            onClick={() => handleToggle("darkMode")}
            aria-label="Toggle dark mode"
            aria-pressed={settings.darkMode}
          >
            <span />
          </button>
        </div>

        <div className="setting-row">
          <div className="setting-info">
            <Globe size={20} />
            <div>
              <h3>Language</h3>
              <p>Select your preferred language.</p>
            </div>
          </div>

          <select
            className="language-select"
            value={settings.language}
            onChange={handleLanguageChange}
          >
            <option value="English">English</option>
            <option value="Hindi">Hindi</option>
            <option value="Gujarati">Gujarati</option>
            <option value="Marathi">Marathi</option>
            <option value="Bengali">Bengali</option>
            <option value="Tamil">Tamil</option>
            <option value="Telugu">Telugu</option>
            <option value="Kannada">Kannada</option>
            <option value="Malayalam">Malayalam</option>
          </select>
        </div>
      </div>

      <div className="settings-card">
        <h2>Security</h2>

        <div className="setting-row">
          <div className="setting-info">
            <ShieldCheck size={20} />
            <div>
              <h3>Biometric Login</h3>
              <p>Use biometric authentication on supported devices.</p>
            </div>
          </div>

          <button
            className={`toggle-switch ${
              settings.biometricLogin ? "active" : ""
            }`}
            onClick={() => handleToggle("biometricLogin")}
            aria-label="Toggle biometric login"
            aria-pressed={settings.biometricLogin}
          >
            <span />
          </button>
        </div>

        <div className="setting-row">
          <div className="setting-info">
            <LockKeyhole size={20} />
            <div>
              <h3>Change Password</h3>
              <p>Update your account password.</p>
            </div>
          </div>

          <button
            className="change-password-btn"
            onClick={() =>
              alert("Password change will be connected to the backend later.")
            }
          >
            Change
          </button>
        </div>
      </div>
    </div>
  );
}

export default SettingsPage;

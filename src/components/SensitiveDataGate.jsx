
import { useState } from "react";
import { Fingerprint, LockKeyhole } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function SensitiveDataGate({ itemId }) {
  const { unlock } = useAuth();

  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const handlePinChange = (event) => {
    const value = event.target.value
      .replace(/\D/g, "")
      .slice(0, 4);

    setPin(value);
    setError("");
  };

  const handlePinUnlock = () => {
    // Demo only. Replace with secure authentication later.
    if (pin === "1234") {
      unlock(itemId);
      setPin("");
      setError("");
    } else {
      setError("Incorrect demo PIN. Try 1234.");
    }
  };

  const handleBiometricUnlock = () => {
    // Demo only. This does not use real device biometrics.
    unlock(itemId);
  };

  return (
    <div className="sensitive-data-gate">
      <div className="gate-icon">
        <LockKeyhole size={28} />
      </div>

      <h3>Account details are protected</h3>

      <p>
        Unlock to view your account balance
        and sensitive details.
      </p>

      <div className="gate-pin-section">
        <label htmlFor="app-pin">Enter app PIN</label>

        <input
          id="app-pin"
          type="password"
          inputMode="numeric"
          maxLength={4}
          value={pin}
          onChange={handlePinChange}
          placeholder="4-digit PIN"
        />

        <button
          className="gate-unlock-button"
          onClick={handlePinUnlock}
          disabled={pin.length !== 4}
        >
          Unlock with PIN
        </button>

        {error && (
          <p className="gate-error">{error}</p>
        )}
      </div>

      <div className="gate-divider">OR</div>

      <button
        className="gate-biometric-button"
        onClick={handleBiometricUnlock}
      >
        <Fingerprint size={20} />
        Unlock with Biometrics
      </button>

      <small className="gate-demo-note">
        Demo authentication only. PIN: 1234.
        Biometric unlock is simulated.
      </small>
    </div>
  );
}

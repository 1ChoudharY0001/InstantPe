
import { useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { useEffect } from "react";
import { ScanLine, IndianRupee } from "lucide-react";

function ScanPay() {
  const [scannedData, setScannedData] = useState("");
  const [recipient, setRecipient] = useState(null);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (recipient) return;

    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      {
        fps: 10,
        qrbox: { width: 220, height: 220 },
      },
      false
    );

    scanner.render(
      (decodedText) => {
        setScannedData(decodedText);

        try {
          const url = new URL(decodedText);

          if (url.protocol !== "upi:" || url.hostname !== "pay") {
            setError("This is not a valid UPI payment QR code.");
            return;
          }

          const upiId = url.searchParams.get("pa");

          if (!upiId || !upiId.includes("@")) {
            setError("UPI ID not found in this QR code.");
            return;
          }

          setRecipient({
            upiId,
            name: url.searchParams.get("pn") || "Unknown Recipient",
          });

          setError("");
          scanner.clear().catch(() => {});
        } catch {
          setError("Unable to read this QR code.");
        }
      },
      () => {}
    );

    return () => {
      scanner.clear().catch(() => {});
    };
  }, [recipient]);

  function handlePayment() {
    alert(
      `Payment Review\nRecipient: ${recipient.upiId}\nName: ${recipient.name}\nAmount: ₹${amount}`
    );
  }

  return (
    <section className="scan-pay-page">
      <div className="page-heading">
        <div>
          <h1>Scan & Pay</h1>
          <p>Scan a UPI QR code to make a payment.</p>
        </div>
      </div>

      <div className="scan-pay-card">
        {!recipient ? (
          <>
            <ScanLine size={32} />
            <h2>Scan QR Code</h2>
            <p>Position the payment QR code inside the scanner.</p>

            <div id="qr-reader"></div>

            {error && <p className="scan-error">{error}</p>}
          </>
        ) : (
          <>
            <h2>Recipient Details</h2>

            <p><strong>Name:</strong> {recipient.name}</p>
            <p><strong>UPI ID:</strong> {recipient.upiId}</p>

            <div className="form-group">
              <label htmlFor="scanAmount">Amount</label>
              <div className="input-with-icon">
                <IndianRupee size={18} />
                <input
                  id="scanAmount"
                  type="number"
                  min="1"
                  step="0.01"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  required
                />
              </div>
            </div>

            <button
              className="payment-submit-button"
              onClick={handlePayment}
              disabled={!amount || Number(amount) <= 0}
            >
              Continue
            </button>

            <button
              className="account-action-btn"
              onClick={() => {
                setRecipient(null);
                setScannedData("");
                setAmount("");
                setError("");
              }}
            >
              Scan Again
            </button>
          </>
        )}
      </div>
    </section>
  );
}

export default ScanPay;

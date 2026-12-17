
import { useEffect, useState } from "react";
import { useNotifications } from "../context/NotificationContext";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";
import {
  UserRound,
  Phone,
  ShieldCheck,
  Pencil,
  X,
  LockKeyhole,
} from "lucide-react";

function Profile() {
  const { addNotification } = useNotifications();
  const { user, updateUser } = useAuth();

  const [profile, setProfile] = useState({
    fullName: "",
    mobileNumber: "",
  });

  const [formData, setFormData] = useState({
    fullName: "",
    mobileNumber: "",
  });

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");

  useEffect(() => {
    async function loadProfile() {
      setLoading(true);
      setError("");

      try {
        const data = await apiRequest("/api/profile");

        const nextProfile = {
          fullName: data.fullName || "",
          mobileNumber: data.mobileNumber || "",
        };

        setProfile(nextProfile);
        setFormData(nextProfile);
      } catch (err) {
        setError(err.message || "Unable to load profile.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  function handleEdit() {
    setFormData(profile);
    setError("");
    setIsEditing(true);
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!/^[6-9][0-9]{9}$/.test(formData.mobileNumber)) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    setSaving(true);

    try {
      const updated = await apiRequest("/api/profile", {
        method: "PUT",
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          mobileNumber: formData.mobileNumber,
        }),
      });

      const nextProfile = {
        fullName: updated.fullName,
        mobileNumber: updated.mobileNumber,
      };

      setProfile(nextProfile);
      setFormData(nextProfile);
      updateUser(updated);
      setIsEditing(false);

      addNotification({
        title: "Profile Updated",
        message: "Your profile information has been updated successfully.",
        type: "success",
      });
    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordChange(event) {
    event.preventDefault();
    setPasswordMessage("");

    if (passwordData.newPassword.length < 8) {
      setPasswordMessage(
        "New password must contain at least 8 characters."
      );
      return;
    }

    setPasswordLoading(true);

    try {
      const result = await apiRequest("/api/profile/password", {
        method: "PATCH",
        body: JSON.stringify(passwordData),
      });

      setPasswordMessage(
        result.message || "Password changed successfully."
      );

      setPasswordData({
        currentPassword: "",
        newPassword: "",
      });

      setShowPasswordForm(false);

      addNotification({
        title: "Password Changed",
        message: "Your password was changed successfully.",
        type: "success",
      });
    } catch (err) {
      setPasswordMessage(
        err.message || "Unable to change password."
      );
    } finally {
      setPasswordLoading(false);
    }
  }

  if (loading) {
    return <div className="profile-page">Loading profile...</div>;
  }

  if (error && !profile.fullName) {
    return (
      <div className="profile-page">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="page-heading">
        <div>
          <h1>My Profile</h1>
          <p>Manage your personal information.</p>
        </div>

        {!isEditing && (
          <button className="edit-profile-btn" onClick={handleEdit}>
            <Pencil size={16} />
            Edit Profile
          </button>
        )}
      </div>

      <div className="profile-card">
        <div className="profile-header">
          <div className="profile-avatar">
            <UserRound size={36} />
          </div>

          <div>
            <h2>{profile.fullName}</h2>
            <p>Banking Account Holder</p>
          </div>
        </div>

        {isEditing ? (
          <form className="profile-form" onSubmit={handleSubmit}>
            <div className="profile-field">
              <label htmlFor="fullName">Full Name</label>
              <input
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                minLength={3}
                maxLength={100}
                required
              />
            </div>

            <div className="profile-field">
              <label htmlFor="mobileNumber">Mobile Number</label>
              <input
                id="mobileNumber"
                name="mobileNumber"
                type="tel"
                value={formData.mobileNumber}
                onChange={handleChange}
                maxLength={10}
                required
              />
            </div>

            {error && <p className="profile-error">{error}</p>}

            <div className="profile-form-actions">
              <button
                type="button"
                className="cancel-profile-btn"
                onClick={() => {
                  setIsEditing(false);
                  setError("");
                }}
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="submit"
                className="save-profile-btn"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        ) : (
          <div className="profile-details">
            <div className="profile-detail-row">
              <Phone size={20} />
              <div>
                <span>Phone Number</span>
                <strong>{profile.mobileNumber}</strong>
              </div>
            </div>

            <div className="profile-detail-row">
              <ShieldCheck size={20} />
              <div>
                <span>Account Status</span>
                <strong className="profile-verified">
                  Active
                </strong>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="profile-card">
        <div className="profile-header">
          <div className="profile-avatar">
            <LockKeyhole size={30} />
          </div>

          <div>
            <h2>Security</h2>
            <p>Keep your account secure.</p>
          </div>
        </div>

        {!showPasswordForm ? (
          <button
            className="edit-profile-btn"
            onClick={() => {
              setPasswordMessage("");
              setShowPasswordForm(true);
            }}
          >
            Change Password
          </button>
        ) : (
          <form
            className="profile-form"
            onSubmit={handlePasswordChange}
          >
            <div className="profile-field">
              <label htmlFor="currentPassword">Current Password</label>
              <input
                id="currentPassword"
                type="password"
                value={passwordData.currentPassword}
                onChange={(event) =>
                  setPasswordData((previous) => ({
                    ...previous,
                    currentPassword: event.target.value,
                  }))
                }
                required
              />
            </div>

            <div className="profile-field">
              <label htmlFor="newPassword">New Password</label>
              <input
                id="newPassword"
                type="password"
                minLength={8}
                value={passwordData.newPassword}
                onChange={(event) =>
                  setPasswordData((previous) => ({
                    ...previous,
                    newPassword: event.target.value,
                  }))
                }
                required
              />
            </div>

            {passwordMessage && (
              <p className="profile-error">{passwordMessage}</p>
            )}

            <div className="profile-form-actions">
              <button
                type="button"
                className="cancel-profile-btn"
                onClick={() => setShowPasswordForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="save-profile-btn"
                disabled={passwordLoading}
              >
                {passwordLoading ? "Updating..." : "Update Password"}
              </button>
            </div>
          </form>
        )}
      </div>

      <p className="profile-muted">
        Signed in as {user?.fullName || profile.fullName}
      </p>
    </div>
  );
}

export default Profile;

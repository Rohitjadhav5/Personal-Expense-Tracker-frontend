
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  Save,
  Wallet,
  Palette,
  LogOut,
  Trash2,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import DashboardLayout from "../../components/dashboard/DashboardLayout";
import { authApi, getApiError } from "../../lib/api";

const showMessage = (type, message) => ({ type, message });

const FeedbackMessage = ({ message }) => {
  if (!message) return null;

  const isSuccess = message.type === "success";

  return (
    <div
      role={isSuccess ? "status" : "alert"}
      className={`mb-5 flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
        isSuccess
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-red-200 bg-red-50 text-red-700"
      }`}
    >
      <div className="flex items-start gap-2">
        {isSuccess ? (
          <CheckCircle size={18} className="mt-0.5 shrink-0" />
        ) : (
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
        )}
        <p>{message.message}</p>
      </div>
    </div>
  );
};

const ProfilePage = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState({
    fullName: "",
    userName: "",
    email: "",
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [currency, setCurrency] = useState("INR");
  const [theme, setTheme] = useState("light");
  const [loading, setLoading] = useState(true);
  const [profileMessage, setProfileMessage] = useState(null);
  const [passwordMessage, setPasswordMessage] = useState(null);
  const [preferencesMessage, setPreferencesMessage] = useState(null);
  const [accountMessage, setAccountMessage] = useState(null);

  useEffect(() => {
    let active = true;
    authApi.currentUser()
      .then(({ data }) => {
        if (!active) return;
        setProfile({
          fullName: data.data.fullName,
          userName: data.data.userName,
          email: data.data.email,
        });
        const preferredCurrency = data.data.preferences?.currency || "INR";
        setCurrency(preferredCurrency);
        window.localStorage.setItem("MoneyMap.currency", preferredCurrency);
        setTheme(data.data.preferences?.theme || "light");
      })
      .catch((error) => {
        if (active) {
          setProfileMessage(showMessage("error", getApiError(error, "Unable to load your profile.")));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });

    setProfileMessage(null);
  };

  const handlePasswordChange = (e) => {
    setPasswords({
      ...passwords,
      [e.target.name]: e.target.value,
    });

    setPasswordMessage(null);
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await authApi.updateProfile(profile);
      setProfile({
        fullName: data.data.fullName,
        userName: data.data.userName,
        email: data.data.email,
      });
      setProfileMessage(showMessage("success", data.message));
    } catch (error) {
      setProfileMessage(showMessage("error", getApiError(error, "Unable to update your profile.")));
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (passwords.newPassword.length < 8 || passwords.newPassword.length > 72) {
      setPasswordMessage(
        showMessage(
          "error",
          "New password must contain 8-72 characters."
        )
      );
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordMessage(
        showMessage(
          "error",
          "New password and confirm password do not match."
        )
      );
      return;
    }

    try {
      const { data } = await authApi.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      navigate("/login", { replace: true, state: { message: data.message } });
    } catch (error) {
      setPasswordMessage(showMessage("error", getApiError(error, "Unable to change your password.")));
    }
  };

  const handlePreferencesSave = async () => {
    try {
      await authApi.updatePreferences({ currency, theme });
      window.localStorage.setItem("MoneyMap.currency", currency);
      window.localStorage.setItem("MoneyMap.theme", theme);
      setPreferencesMessage(showMessage("success", "Preferences updated successfully!"));
    } catch (error) {
      setPreferencesMessage(showMessage("error", getApiError(error, "Unable to save preferences.")));
    }
  };

  const handleLogout = async () => {
    try {
      await authApi.logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setAccountMessage(showMessage("error", getApiError(error, "Unable to log out.")));
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm("This permanently deletes your account and all of its data. Continue?")) {
      return;
    }
    const password = window.prompt("Enter your password to confirm account deletion.");
    if (!password) return;
    try {
      await authApi.deleteAccount(password);
      navigate("/", { replace: true });
    } catch (error) {
      setAccountMessage(showMessage("error", getApiError(error, "Unable to delete your account.")));
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {loading && (
          <p className="text-sm text-gray-500">Loading profile...</p>
        )}

        {/* Page Heading */}
        <section>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Profile & Settings
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage your personal information and application preferences.
          </p>
        </section>

        {/* Profile Header */}
        <section className="rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 p-6 text-white shadow-lg">
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white/30 bg-white/20 text-3xl font-bold">
              {profile.fullName.charAt(0).toUpperCase()}
            </div>

            <div className="text-center sm:text-left">
              <h2 className="text-xl font-bold">{profile.fullName}</h2>
              <p className="mt-1 text-sm text-violet-100">
                @{profile.userName}
              </p>
              <p className="mt-1 text-sm text-violet-100">
                {profile.email}
              </p>
            </div>

            <div className="sm:ml-auto">
              <span className="rounded-full bg-white/20 px-4 py-2 text-xs font-semibold">
                Personal Account
              </span>
            </div>
          </div>
        </section>

        {/* Profile Information */}
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
              <User size={21} />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">
                Personal Information
              </h2>
              <p className="text-sm text-gray-500">
                Update your basic account details.
              </p>
            </div>
          </div>

          <FeedbackMessage message={profileMessage} />

          <form onSubmit={handleProfileSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Full Name
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={profile.fullName}
                  onChange={handleProfileChange}
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Username
                </label>
                <input
                  type="text"
                  name="userName"
                  value={profile.userName}
                  onChange={handleProfileChange}
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleProfileChange}
                    required
                    className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                </div>
              </div>

            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
              >
                <Save size={17} />
                Save Changes
              </button>
            </div>
          </form>
        </section>

        {/* Change Password */}
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <ShieldCheck size={21} />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">Security</h2>
              <p className="text-sm text-gray-500">
                Change your account password.
              </p>
            </div>
          </div>

          <FeedbackMessage message={passwordMessage} />

          <form onSubmit={handlePasswordSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              {[
                {
                  label: "Current Password",
                  name: "currentPassword",
                },
                {
                  label: "New Password",
                  name: "newPassword",
                },
                {
                  label: "Confirm New Password",
                  name: "confirmPassword",
                },
              ].map((field) => (
                <div key={field.name}>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    {field.label}
                  </label>
                  <div className="relative">
                    <Lock
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="password"
                      name={field.name}
                      value={passwords[field.name]}
                      onChange={handlePasswordChange}
                      required
                      className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                      placeholder={field.label}
                    />
                  </div>
                </div>
              ))}

            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <Lock size={16} />
                Update Password
              </button>
            </div>
          </form>
        </section>

        {/* Preferences */}
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="font-bold text-gray-900">Preferences</h2>
            <p className="mt-1 text-sm text-gray-500">
              Customize your MoneyMap experience.
            </p>
          </div>

          <FeedbackMessage message={preferencesMessage} />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                <Wallet size={17} className="text-violet-600" />
                Preferred Currency
              </label>
              <select
                value={currency}
                onChange={(e) => {
                  setCurrency(e.target.value);
                  setPreferencesMessage(null);
                }}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
              >
                <option value="INR">INR - Indian Rupee (₹)</option>
                <option value="USD">USD - US Dollar ($)</option>
                <option value="EUR">EUR - Euro (€)</option>
                <option value="GBP">GBP - British Pound (£)</option>
              </select>
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                <Palette size={17} className="text-violet-600" />
                Dashboard Theme
              </label>
              <select
                value={theme}
                onChange={(e) => {
                  setTheme(e.target.value);
                  setPreferencesMessage(null);
                }}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="system">System Default</option>
              </select>
            </div>

          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={handlePreferencesSave}
              className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
            >
              <Save size={17} />
              Save Preferences
            </button>
          </div>
        </section>

        {/* Account Actions */}
        <section className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-gray-900">Account Actions</h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage your MoneyMap account session.
          </p>

          <FeedbackMessage message={accountMessage} />

          <div className="mt-6 flex flex-col gap-4 sm:flex-row">

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              <LogOut size={17} />
              Log Out
            </button>

            <button
              type="button"
              onClick={handleDeleteAccount}
              className="flex items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              <Trash2 size={17} />
              Delete Account
            </button>

          </div>
        </section>

      </div>
    </DashboardLayout>
  );
};

export default ProfilePage;

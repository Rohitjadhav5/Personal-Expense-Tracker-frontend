
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";

import AuthLayout from "../components/auth/AuthLayout";
import { authApi, getApiError } from "../lib/api";

const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setErrorMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};

    if (!formData.password) {
      newErrors.password = "New password is required.";
    } else if (formData.password.length < 8 || formData.password.length > 72) {
      newErrors.password = "Password must contain at least 8 characters.";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password.";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(newErrors);

    if (!token) {
      setErrorMessage("This reset link is invalid or missing. Request a new link.");
      return;
    }

    if (Object.keys(newErrors).length === 0) {
      setSubmitting(true);
      try {
        const { data } = await authApi.resetPassword(token, formData.password);
        navigate("/login", { replace: true, state: { message: data.message } });
      } catch (error) {
        setErrorMessage(getApiError(error, "Unable to reset your password."));
      } finally {
        setSubmitting(false);
      }
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Create a new password for your MoneyMap account."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
          {!token && (
            <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
              This reset link is invalid or missing. Request a new link.
            </p>
          )}
          {errorMessage && (
            <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
              {errorMessage}
            </p>
          )}

          {/* New Password */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              New Password
            </label>

            <div className="relative">
              <Lock
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter new password"
                className={`w-full rounded-xl border ${
                  errors.password ? "border-red-500" : "border-white/10"
                } bg-white/5 py-3.5 pl-11 pr-12 text-white outline-none focus:border-violet-500`}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {errors.password && (
              <p className="mt-2 text-sm text-red-400">{errors.password}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Confirm New Password
            </label>

            <div className="relative">
              <Lock
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm new password"
                className={`w-full rounded-xl border ${
                  errors.confirmPassword ? "border-red-500" : "border-white/10"
                } bg-white/5 py-3.5 pl-11 pr-12 text-white outline-none focus:border-violet-500`}
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {errors.confirmPassword && (
              <p className="mt-2 text-sm text-red-400">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting || !token}
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3.5 font-semibold text-white transition hover:bg-violet-500"
          >
            {submitting ? "Updating..." : "Reset Password"}
            <ArrowRight size={18} className="transition group-hover:translate-x-1" />
          </button>
      </form>

      <Link
          to="/login"
          className="mt-8 flex items-center justify-center gap-2 text-sm font-medium text-gray-400 transition hover:text-violet-400"
        >
          <ArrowLeft size={16} />
          Back to Login
      </Link>
    </AuthLayout>
  );
};

export default ResetPasswordPage;

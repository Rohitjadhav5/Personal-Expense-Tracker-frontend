
import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowRight, ArrowLeft, CheckCircle } from "lucide-react";

import AuthLayout from "../components/auth/AuthLayout";
import { authApi, getApiError } from "../lib/api";

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setError("Email address is required.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const { data } = await authApi.requestPasswordReset(trimmedEmail);
      setEmail(trimmedEmail);
      setSuccessMessage(data.message);
      setSuccess(true);
    } catch (requestError) {
      setError(getApiError(requestError, "Unable to request a password reset."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setEmail(e.target.value);
    setError("");
    setSuccess(false);
    setSuccessMessage("");
  };

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="No worries! Enter your email address and we'll help you reset it."
    >
      {success ? (
        <div className="rounded-2xl border border-green-500/20 bg-green-500/10 p-6 text-center">
          <CheckCircle
            size={48}
            className="mx-auto text-green-400"
          />

          <h3 className="mt-4 text-xl font-semibold text-white">
            Request submitted!
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-gray-400">
            {successMessage}
          </p>

          <button
            type="button"
            onClick={() => {
              setSuccess(false);
              setEmail("");
              setError("");
            }}
            className="mt-5 text-sm font-semibold text-violet-400 hover:text-violet-300"
          >
            Try another email
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="forgot-email"
              className="mb-2 block text-sm font-medium text-gray-300"
            >
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <input
                id="forgot-email"
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={handleChange}
                placeholder="you@example.com"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "forgot-email-error" : undefined}
                className={`w-full rounded-xl border ${
                  error ? "border-red-500" : "border-white/10"
                } bg-white/5 py-3.5 pl-11 pr-4 text-white outline-none transition placeholder:text-gray-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20`}
              />
            </div>

            {error && (
              <p
                id="forgot-email-error"
                className="mt-2 text-sm text-red-400"
              >
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3.5 font-semibold text-white transition hover:bg-violet-500"
          >
            {submitting ? "Sending..." : "Send Reset Link"}

            <ArrowRight
              size={18}
              className="transition group-hover:translate-x-1"
            />
          </button>
        </form>
      )}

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

export default ForgotPasswordPage;

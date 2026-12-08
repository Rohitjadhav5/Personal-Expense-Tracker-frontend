const locales = {
  INR: "en-IN",
  USD: "en-US",
  EUR: "de-DE",
  GBP: "en-GB",
};

export const getPreferredCurrency = () =>
  (typeof window !== "undefined" && window.localStorage.getItem("MoneyMap.currency")) || "INR";

export const formatCurrency = (amount, currency = getPreferredCurrency()) =>
  new Intl.NumberFormat(locales[currency] || "en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

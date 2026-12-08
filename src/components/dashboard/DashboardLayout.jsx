
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Wallet,
  Menu,
  X,
  Bell,
  User,
  Settings,
  ArrowLeft,
  LogOut,
} from "lucide-react";
import { authApi, getApiError } from "../../lib/api";

const navigation = [
  { name: "Dashboard", path: "/dashboard", icon: "▦" },
  { name: "Transactions", path: "/transactions", icon: "⇄" },
  { name: "Categories", path: "/categories", icon: "◈" },
  { name: "Budgets", path: "/budgets", icon: "◎" },
  { name: "Savings Goals", path: "/savings-goals", icon: "◉" },
  { name: "Reports", path: "/reports", icon: "▤" },
];

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const navigate = useNavigate();

  const unreadCount = notifications.filter(
    (item) => !item.isRead
  ).length;

  const handleMarkAllRead = () => {
    setNotifications((prev) =>
      prev.map((item) => ({
        ...item,
        isRead: true,
      }))
    );
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    setLogoutError("");
    try {
      await authApi.logout();
      setLogoutOpen(false);
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(getApiError(error, "Unable to log out. Please try again."));
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f6fa] text-gray-800">

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#080b18] text-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-7">
          <Link
            to="/dashboard"
            className="flex items-center gap-3"
            onClick={() => setSidebarOpen(false)}
          >
            <div className="rounded-xl bg-violet-600 p-2">
              <Wallet size={23} />
            </div>

            <span className="text-2xl font-bold tracking-tight">
              Money<span className="text-violet-400">Map</span>
            </span>
          </Link>

          <button
            onClick={() => setSidebarOpen(false)}
            className="text-gray-400 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={23} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-4 px-4 text-xs font-semibold uppercase tracking-widest text-gray-500">
            Workspace
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-4 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-violet-600 text-white shadow-lg shadow-violet-600/20"
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  }`
                }
              >
                <span className="text-lg">{item.icon}</span>
                {item.name}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-white/10 p-4">
          <NavLink
            to="/profile"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                isActive
                  ? "bg-violet-600 text-white"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`
            }
          >
            <Settings size={19} />
            Settings & Profile
          </NavLink>

          <Link
            to="/"
            onClick={() => setSidebarOpen(false)}
            className="mt-2 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-400 transition hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft size={19} />
            Back to Website
          </Link>

          <button
            onClick={() => {
              setSidebarOpen(false);
              setLogoutOpen(true);
            }}
            className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="min-h-screen lg:ml-72">

        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-200 bg-white/90 px-5 backdrop-blur-xl sm:px-8">

          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={24} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-gray-800">
                Welcome to MoneyMap
              </h2>

              <p className="hidden text-xs text-gray-500 sm:block">
                Manage your finances with confidence
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotificationOpen((prev) => !prev)}
                className="relative rounded-full bg-gray-100 p-2.5 text-gray-600 transition hover:bg-gray-200"
                aria-label="Notifications"
                aria-expanded={notificationOpen}
              >
                <Bell size={20} />

                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-violet-600" />
                )}
              </button>

              {notificationOpen && (
                <div className="fixed left-3 right-3 top-[76px] z-[60] max-h-[calc(100vh-90px)] overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-14 sm:max-h-none sm:w-96">

                  <div className="flex items-center justify-between border-b border-gray-100 p-4">
                    <div>
                      <h3 className="font-bold text-gray-900">
                        Notifications
                      </h3>

                      <p className="text-xs text-gray-500">
                        {unreadCount} unread notifications
                      </p>
                    </div>

                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-xs font-semibold text-violet-600 hover:text-violet-700"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length > 0 ? (
                      notifications.map((item) => (
                        <div
                          key={item.id}
                          className={`border-b border-gray-50 p-4 transition hover:bg-gray-50 ${
                            item.isRead ? "opacity-60" : ""
                          }`}
                        >
                          <div className="flex gap-3">
                            {!item.isRead && (
                              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-violet-600" />
                            )}

                            <div>
                              <h4 className="text-sm font-semibold text-gray-800">
                                {item.title}
                              </h4>

                              <p className="mt-1 text-xs leading-relaxed text-gray-500">
                                {item.message}
                              </p>

                              <p className="mt-2 text-[11px] text-gray-400">
                                {item.time}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center">
                        <Bell
                          size={28}
                          className="mx-auto text-gray-300"
                        />

                        <p className="mt-3 text-sm font-semibold text-gray-700">
                          You're all caught up!
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          No new notifications.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar */}
            <button
              onClick={() => navigate("/profile")}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-blue-500 text-sm font-bold text-white shadow-md transition hover:scale-105"
              aria-label="Open profile"
              title="Settings & Profile"
            >
              <User size={19} />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main
          className="p-5 sm:p-8"
          onClick={() => {
            if (notificationOpen) {
              setNotificationOpen(false);
            }
          }}
        >
          {children}
        </main>
      </div>

      {/* Logout Confirmation Dialog */}
      {logoutOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
              <LogOut size={25} />
            </div>

            <h3
              id="logout-title"
              className="mt-4 text-center text-xl font-bold text-gray-900"
            >
              Logout from MoneyMap?
            </h3>

            <p className="mt-2 text-center text-sm text-gray-500">
              Are you sure you want to leave your dashboard?
            </p>

            {logoutError && (
              <p role="alert" className="mt-4 text-center text-sm text-red-600">
                {logoutError}
              </p>
            )}

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setLogoutOpen(false)}
                disabled={loggingOut}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex-1 rounded-xl bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-600"
              >
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardLayout;

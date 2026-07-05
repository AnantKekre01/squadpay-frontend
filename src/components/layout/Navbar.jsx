import { motion } from "framer-motion";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { usePendingSplitsCount } from "../../hooks/usePendingSplitsCount";
import Avatar from "../ui/Avatar";

const LINKS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/wallet", label: "Wallet" },
  { to: "/my-splits", label: "My Splits", badge: true },
];

function PendingBadge({ count }) {
  if (!count) return null;
  return (
    <span className="ml-1.5 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-amber-500 px-1.5 text-[10px] font-bold text-white">
      {count > 99 ? "99+" : count}
    </span>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const pendingCount = usePendingSplitsCount();

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-40 border-b border-white/5 bg-canvas/70 backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-2 cursor-pointer"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-accent-pink text-sm font-black text-white shadow-lg shadow-brand-900/40">
            S
          </div>
          <span className="text-lg font-extrabold tracking-tight text-white">
            Squad<span className="text-gradient">Pay</span>
          </span>
        </button>

        <nav className="hidden items-center gap-1 sm:flex">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-white/60 hover:text-white hover:bg-white/5"
                }`
              }
            >
              {link.label}
              {link.badge && <PendingBadge count={pendingCount} />}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden text-sm font-medium text-white/70 sm:block">
            {user?.name}
          </span>
          <Avatar name={user?.name} size="sm" />
          <button
            onClick={logout}
            className="rounded-lg px-2.5 py-2 text-sm text-white/50 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
            title="Log out"
          >
            ⏻
          </button>
        </div>
      </div>
      <nav className="flex items-center gap-1 border-t border-white/5 px-4 py-1.5 sm:hidden">
        {LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                isActive ? "bg-white/10 text-white" : "text-white/60"
              }`
            }
          >
            {link.label}
            {link.badge && <PendingBadge count={pendingCount} />}
          </NavLink>
        ))}
      </nav>
    </motion.header>
  );
}

import { motion } from "framer-motion";

const VARIANTS = {
  primary:
    "bg-gradient-to-r from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-900/40 hover:shadow-brand-700/50",
  secondary:
    "glass text-white hover:bg-white/10",
  ghost:
    "text-brand-200 hover:bg-white/5",
  danger:
    "bg-gradient-to-r from-rose-500 to-rose-600 text-white shadow-lg shadow-rose-900/30",
};

const SIZES = {
  sm: "px-3 py-1.5 text-sm rounded-lg",
  md: "px-5 py-2.5 text-sm rounded-xl",
  lg: "px-7 py-3.5 text-base rounded-2xl",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  disabled = false,
  loading = false,
  type = "button",
  icon = null,
  ...props
}) {
  return (
    <motion.button
      type={type}
      whileHover={disabled || loading ? {} : { scale: 1.03 }}
      whileTap={disabled || loading ? {} : { scale: 0.96 }}
      transition={{ type: "spring", stiffness: 500, damping: 25 }}
      disabled={disabled || loading}
      className={`relative inline-flex items-center justify-center gap-2 font-semibold
        transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed
        cursor-pointer select-none
        ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
      ) : (
        icon
      )}
      {children}
    </motion.button>
  );
}

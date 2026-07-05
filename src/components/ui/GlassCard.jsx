import { motion } from "framer-motion";

export default function GlassCard({
  children,
  className = "",
  hover = false,
  strong = false,
  as: Component = motion.div,
  ...props
}) {
  return (
    <Component
      className={`${strong ? "glass-strong" : "glass"} rounded-2xl ${
        hover ? "transition-transform duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-brand-900/30" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}

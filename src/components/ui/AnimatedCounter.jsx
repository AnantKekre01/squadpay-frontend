import { useCountUp } from "../../hooks/useCountUp";
import { formatCurrency } from "../../utils/format";

export default function AnimatedCounter({ value, className = "", duration = 1200 }) {
  const animated = useCountUp(value, { duration, decimals: 2 });
  return <span className={className}>{formatCurrency(animated)}</span>;
}

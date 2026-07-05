import { initials, avatarGradient } from "../../utils/format";

const SIZES = {
  sm: "h-8 w-8 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-16 w-16 text-lg",
};

export default function Avatar({ name, size = "md", ring = false, className = "" }) {
  const [from, to] = avatarGradient(name);
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full font-bold text-white
        ${SIZES[size]} ${ring ? "ring-2 ring-canvas ring-offset-2 ring-offset-canvas" : ""} ${className}`}
      style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
    >
      {initials(name)}
    </div>
  );
}

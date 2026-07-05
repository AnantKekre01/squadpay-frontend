import toast from "react-hot-toast";

const baseStyle = {
  background: "rgba(22, 16, 31, 0.95)",
  color: "#f3f0f7",
  border: "1px solid rgba(255,255,255,0.1)",
  backdropFilter: "blur(20px)",
  padding: "12px 16px",
  fontSize: "14px",
  fontWeight: 500,
};

export const notify = {
  success: (msg) =>
    toast.success(msg, {
      style: baseStyle,
      iconTheme: { primary: "#34d399", secondary: "#16101f" },
    }),
  error: (msg) =>
    toast.error(msg, {
      style: baseStyle,
      iconTheme: { primary: "#fb7185", secondary: "#16101f" },
    }),
  loading: (msg) => toast.loading(msg, { style: baseStyle }),
  dismiss: (id) => toast.dismiss(id),
};

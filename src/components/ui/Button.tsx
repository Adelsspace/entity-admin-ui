import React from "react";

type Variant = "default" | "primary" | "danger" | "ghost";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  compact?: boolean;
};

export default function Button({
  variant = "default",
  compact = false,
  className = "",
  children,
  disabled,
  ...rest
}: Props) {
  const base =
    "inline-flex items-center justify-center rounded select-none transition focus:outline-none focus:ring-2 focus:ring-offset-1 cursor-pointer";

  const size = compact ? "px-2 py-0.5 text-sm" : "px-3 py-1";

  const variants: Record<Variant, string> = {
    default: `border bg-white text-gray-800 ${size}`,
    primary: `bg-blue-600 text-white ${size}`,
    danger: `bg-red-600 text-white ${size}`,
    ghost: `bg-gray-200 text-gray-800 ${size}`,
  };

  const disabledCls = disabled
    ? "opacity-50 cursor-not-allowed"
    : "hover:brightness-95";

  const cls = [base, variants[variant], disabledCls, className]
    .filter(Boolean)
    .join(" ");

  return (
    <button className={cls} disabled={disabled} {...rest}>
      {children}
    </button>
  );
}

import { LucideIcon } from "lucide-react";
import { motion, HTMLMotionProps } from "motion/react";
import { ReactNode } from "react";

interface NeonButtonProps extends HTMLMotionProps<"button"> {
  children?: ReactNode;
  icon?: LucideIcon;
  variant?: "primary" | "secondary" | "accent";
  className?: string;
  glow?: boolean;
}

export function NeonButton({
  children,
  icon: Icon,
  variant = "primary",
  className = "",
  glow = true,
  ...props
}: NeonButtonProps) {
  const baseStyle =
    "relative flex items-center justify-center gap-2 px-4 py-2 rounded-md font-bold uppercase tracking-wider transition-colors duration-200";

  const variants = {
    primary: `bg-[var(--primary)] text-white ${
      glow ? "hover:box-glow-primary" : ""
    } hover:bg-[#d0008b]`,
    secondary: `bg-transparent border border-[var(--secondary)] text-[var(--secondary)] ${
      glow ? "hover:box-glow-secondary hover:text-white" : ""
    } hover:border-white`,
    accent: `bg-transparent border border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white`,
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`${baseStyle} ${variants[variant]} ${className}`}
      {...props}
    >
      {Icon && <Icon size={18} />}
      {children}
    </motion.button>
  );
}

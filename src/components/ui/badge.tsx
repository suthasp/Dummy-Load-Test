import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
  {
    variants: {
      variant: {
        default:
          "bg-scada-blue-500/15 text-scada-blue-400 border border-scada-blue-500/30 light:bg-scada-blue-500/10 light:text-scada-blue-600 light:border-scada-blue-500/40",
        success:
          "bg-scada-green-500/15 text-scada-green-400 border border-scada-green-500/30 light:bg-scada-green-500/10 light:text-emerald-700 light:border-scada-green-500/40",
        warning:
          "bg-scada-yellow-400/15 text-scada-yellow-400 border border-scada-yellow-400/30 light:bg-scada-yellow-400/15 light:text-amber-700 light:border-scada-yellow-400/50",
        destructive:
          "bg-scada-red-500/15 text-scada-red-500 border border-scada-red-500/30 light:bg-scada-red-500/10 light:text-scada-red-600 light:border-scada-red-500/40",
        neutral:
          "bg-slate-700/30 text-slate-300 border border-slate-700/50 light:bg-slate-200 light:text-slate-700 light:border-slate-300",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, className }))} {...props} />;
}

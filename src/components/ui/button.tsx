import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scada-blue-400/50 disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-scada-blue-500 text-white hover:bg-scada-blue-400 shadow-sm",
        success: "bg-scada-green-500 text-white hover:bg-scada-green-400 shadow-sm",
        destructive: "bg-scada-red-600 text-white hover:bg-scada-red-500 shadow-sm",
        warning: "bg-scada-yellow-400 text-slate-950 hover:bg-amber-300 shadow-sm",
        outline:
          "border border-slate-700 bg-transparent hover:bg-slate-800/60 text-slate-200 light:border-slate-300 light:text-slate-700 light:hover:bg-slate-100",
        ghost: "hover:bg-slate-800/60 text-slate-300 light:text-slate-600 light:hover:bg-slate-100",
        subtle:
          "bg-slate-800/70 text-slate-200 hover:bg-slate-700/70 light:bg-slate-200 light:text-slate-700 light:hover:bg-slate-300",
        // for icon buttons sitting on bars that stay dark in both themes (top nav, SOP wizard bar)
        navGhost: "hover:bg-white/10 text-slate-300 hover:text-white",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-11 rounded-lg px-6 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };

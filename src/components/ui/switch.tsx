import * as SwitchPrimitive from "@radix-ui/react-switch";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

export function Switch({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        "peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center border border-(--border) bg-(--surface) p-0.5 transition-colors data-[state=checked]:border-(--accent) data-[state=checked]:bg-(--accent-soft)",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="pointer-events-none block h-3.5 w-3.5 bg-(--dim) transition-transform data-[state=checked]:translate-x-4 data-[state=checked]:bg-(--accent)" />
    </SwitchPrimitive.Root>
  );
}

import * as React from "react";

import { cn } from "./utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "resize-none flex min-h-16 w-full rounded-md px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm bg-[#1a1b20] border-[#2a2b30] text-white placeholder:text-gray-500",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };


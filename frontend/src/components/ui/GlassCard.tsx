import * as React from "react";
import { cn } from "./utils";
import { CardHeader, CardFooter, CardTitle, CardDescription, CardContent } from "./Card";

function GlassCard({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="glass-card"
            className={cn(
                "glass-card flex flex-col gap-6",
                className
            )}
            {...props}
        />
    );
}

export {
    GlassCard,
    CardHeader,
    CardFooter,
    CardTitle,
    CardDescription,
    CardContent,
};


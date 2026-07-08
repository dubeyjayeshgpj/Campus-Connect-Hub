import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function LoadingSkeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-muted", className)}
      {...props}
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card text-card-foreground p-6 shadow-sm">
      <div className="space-y-3">
        <LoadingSkeleton className="h-6 w-1/3" />
        <LoadingSkeleton className="h-4 w-full" />
        <LoadingSkeleton className="h-4 w-5/6" />
      </div>
      <div className="mt-6 flex items-center justify-between">
        <LoadingSkeleton className="h-8 w-24 rounded-full" />
        <LoadingSkeleton className="h-4 w-16" />
      </div>
    </div>
  );
}

export function ListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

"use client"

import { cn } from "@/lib/utils"

interface StatusBadgeProps {
  status: "pending" | "approved" | "rejected" | "completed"
  className?: string
}

const statusConfig = {
  pending: {
    bg: "bg-yellow-100/50",
    text: "text-yellow-700",
    label: "Pending",
  },
  approved: {
    bg: "bg-green-100/50",
    text: "text-green-700",
    label: "Approved",
  },
  rejected: {
    bg: "bg-red-100/50",
    text: "text-red-700",
    label: "Rejected",
  },
  completed: {
    bg: "bg-blue-100/50",
    text: "text-blue-700",
    label: "Completed",
  },
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status]
  return (
    <span
      className={cn(
        "inline-flex items-center px-3 py-1 rounded-full text-sm font-medium",
        config.bg,
        config.text,
        className,
      )}
    >
      {config.label}
    </span>
  )
}

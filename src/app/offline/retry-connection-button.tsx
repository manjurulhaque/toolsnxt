"use client"

import { RotateCcwIcon } from "@/components/icons"
import { Button } from "@/components/ui/button"

export function RetryConnectionButton() {
  return (
    <Button variant="secondary" icon={<RotateCcwIcon />} onClick={() => window.location.reload()}>
      Retry Connection
    </Button>
  )
}

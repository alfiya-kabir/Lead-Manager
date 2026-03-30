"use client"

import * as React from "react"
import { DayPicker, type DayPickerProps } from "react-day-picker"
import "react-day-picker/dist/style.css" // safe to keep here too

export type CalendarProps = DayPickerProps

export function Calendar(props: CalendarProps) {
  return (
    <div className="inline-block rounded-md border bg-background p-3 shadow-sm">
      <DayPicker {...props} />
    </div>
  )
}

"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0 justify-center",
        month: "space-y-4",
        caption: "flex items-center justify-between relative h-10 mb-4 px-1",
        caption_label: "hidden", 
        caption_dropdowns: "flex flex-1 items-center justify-center gap-2 mx-2",
        nav: "flex items-center gap-1",
        nav_button: cn(
          buttonVariants({ variant: "outline" }),
          "h-8 w-8 bg-white p-0 opacity-70 hover:opacity-100 shadow-sm border-slate-200 rounded-lg flex-shrink-0"
        ),
        nav_button_previous: "", 
        nav_button_next: "",     
        table: "w-full border-collapse space-y-1",
        head_row: "flex justify-center",
        head_cell:
          "text-slate-400 rounded-md w-9 font-bold text-[0.75rem] uppercase tracking-widest",
        row: "flex w-full mt-2 justify-center",
        cell: "h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-outside)]:bg-accent/50 [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
        day: cn(
          buttonVariants({ variant: "ghost" }),
          "h-9 w-9 p-0 font-bold text-slate-700 aria-selected:opacity-100 rounded-lg hover:bg-primary/10 hover:text-primary transition-colors"
        ),
        day_range_end: "day-range-end",
        day_selected:
          "bg-primary text-white hover:bg-primary-dark hover:text-white focus:bg-primary focus:text-white shadow-md",
        day_today: "bg-slate-100 text-slate-900 border border-slate-200",
        day_outside:
          "day-outside text-slate-300 opacity-50 aria-selected:bg-accent/50 aria-selected:text-slate-400 aria-selected:opacity-30",
        day_disabled: "text-slate-200 opacity-50 cursor-not-allowed",
        day_range_middle:
          "aria-selected:bg-accent aria-selected:text-accent-foreground",
        day_hidden: "invisible",
        dropdown: "rdp-dropdown bg-white border border-slate-200 rounded-xl p-1.5 text-[10px] font-black uppercase tracking-tight focus:ring-2 ring-primary/20 outline-none cursor-pointer hover:bg-slate-50 shadow-sm transition-all",
        dropdown_month: "min-w-[85px]",
        dropdown_year: "min-w-[70px]",
        ...classNames,
      }}
      components={{
        IconLeft: ({ ...props }) => <ChevronLeft className="h-4 w-4 text-slate-500" />,
        IconRight: ({ ...props }) => <ChevronRight className="h-4 w-4 text-slate-500" />,
      }}
      {...props}
    />
  );
}
Calendar.displayName = "Calendar";

export { Calendar };
import { useState, type Ref } from "react";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatMonth } from "@/lib/date";
import { cn } from "@/lib/utils";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

interface MonthPickerProps {
  id?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

export function MonthPicker({ id, label, value, onChange, className, ref }: MonthPickerProps) {
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(() => Number(value.slice(0, 4)));
  const display = formatMonth(value);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setYear(Number(value.slice(0, 4)));
        setOpen(next);
      }}
    >
      <PopoverTrigger
        id={id}
        ref={ref}
        aria-label={`${label}, ${display}`}
        render={<Button variant="outline" className={cn("h-11 justify-start gap-2.5 px-3 text-base", className)} />}
      >
        <CalendarDays className="size-4 text-muted-foreground" />
        {display}
        <ChevronDown className="ml-auto size-4 text-muted-foreground" />
      </PopoverTrigger>

      <PopoverContent align="start" sideOffset={8} className="p-3" aria-label={`${label} picker`}>
        <div className="flex items-center justify-between">
          <Button type="button" variant="ghost" size="icon" aria-label="Previous year" disabled={year <= 0} onClick={() => setYear(year - 1)}>
            <ChevronLeft />
          </Button>
          <span className="text-base font-semibold tabular-nums" aria-live="polite">{year}</span>
          <Button type="button" variant="ghost" size="icon" aria-label="Next year" disabled={year >= 9999} onClick={() => setYear(year + 1)}>
            <ChevronRight />
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-1">
          {MONTHS.map((month, index) => {
            const option = `${String(year).padStart(4, "0")}-${String(index + 1).padStart(2, "0")}`;

            return (
              <Button
                key={month}
                type="button"
                variant={option === value ? "default" : "ghost"}
                className="h-9"
                aria-label={formatMonth(option)}
                aria-pressed={option === value}
                onClick={() => {
                  onChange(option);
                  setOpen(false);
                }}
              >
                {month}
              </Button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

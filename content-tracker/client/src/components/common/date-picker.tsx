import { useState, type Ref } from "react";
import { format, parseISO } from "date-fns";
import { CalendarDays, ChevronDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface DatePickerProps {
  id: string;
  label: string;
  value: string;
  month: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function DatePicker({ id, label, value, month, onChange, invalid, ref }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const selected = value ? parseISO(value) : undefined;
  const display = selected ? format(selected, "d MMM yyyy") : "Pick a date";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        id={id}
        ref={ref}
        aria-label={`${label}, ${display}`}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        render={<Button variant="outline" className="h-11 w-full justify-start gap-2.5 px-3 text-base" />}
      >
        <CalendarDays className="size-4 text-muted-foreground" />
        <span className={cn(!selected && "text-muted-foreground")}>{display}</span>
        <ChevronDown className="ml-auto size-4 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="start" sideOffset={8} className="w-auto p-2" aria-label={`${label} calendar`}>
        <Calendar
          mode="single"
          required
          selected={selected}
          defaultMonth={selected ?? parseISO(`${month}-01`)}
          className="[--cell-size:--spacing(8)] sm:[--cell-size:--spacing(9)]"
          onSelect={(date) => {
            onChange(format(date, "uuuu-MM-dd"));
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

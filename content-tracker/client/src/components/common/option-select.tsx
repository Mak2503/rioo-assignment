import type { ComponentProps } from "react";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface OptionSelectProps<Value extends string>
  extends Omit<ComponentProps<typeof SelectTrigger>, "children" | "value" | "onChange"> {
  items: readonly { value: Value; label: string }[];
  value: Value | null;
  onValueChange: (value: Value | null) => void;
  placeholder?: string;
}

export function OptionSelect<Value extends string>({
  items,
  value,
  onValueChange,
  name,
  disabled,
  placeholder,
  className,
  ...triggerProps
}: OptionSelectProps<Value>) {
  return (
    <Select items={items} value={value} onValueChange={onValueChange} name={name} disabled={disabled}>
      <SelectTrigger
        {...triggerProps}
        className={cn("w-full min-w-0 bg-background px-3 text-base data-[size=default]:h-11", className)}
      >
        <SelectValue className="min-w-0 truncate" placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} align="start" sideOffset={6}>
        <SelectGroup>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value} className="min-h-9 px-2 pr-8 text-base">
              <span className="whitespace-normal wrap-anywhere">{item.label}</span>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

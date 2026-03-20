"use client";

import * as React from "react";
import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface DateTimePickerFieldProps {
  value?: string; // ISO string format: "YYYY-MM-DDTHH:MM:00.000Z"
  onChange?: (isoString: string) => void;
  onBlur?: () => void;
}

export function DateTimePickerField({ value, onChange }: DateTimePickerFieldProps) {
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(
    value ? new Date(value) : undefined
  );
  const [currentMonth, setCurrentMonth] = React.useState(
    value ? new Date(value) : new Date()
  );
  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false);

  const handleDateSelect = (day: number) => {
    const newDate = new Date(currentMonth);
    newDate.setDate(day);
    newDate.setHours(0, 0, 0, 0);

    if (selectedDate) {
      newDate.setHours(selectedDate.getHours(), selectedDate.getMinutes());
    }

    setSelectedDate(newDate);
    const isoString = newDate.toISOString();
    onChange?.(isoString);
    setIsCalendarOpen(false);
  };

  const handleHourChange = (hour: string) => {
    if (!selectedDate) return;
    const newDate = new Date(selectedDate);
    const hour12 = Number.parseInt(hour, 10);
    const currentHour24 = newDate.getHours();
    const isPM = currentHour24 >= 12;

    let hour24 = hour12;
    if (isPM && hour12 !== 12) {
      hour24 = hour12 + 12;
    } else if (!isPM && hour12 === 12) {
      hour24 = 0;
    }

    newDate.setHours(hour24);
    setSelectedDate(newDate);
    onChange?.(newDate.toISOString());
  };

  const handleMinuteChange = (minute: string) => {
    if (!selectedDate) return;
    const newDate = new Date(selectedDate);
    const minuteValue = Number.parseInt(minute, 10);
    if (!Number.isNaN(minuteValue)) {
      newDate.setMinutes(minuteValue);
      setSelectedDate(newDate);
      onChange?.(newDate.toISOString());
    }
  };

  const handlePeriodChange = (period: string) => {
    if (!selectedDate) return;
    const newDate = new Date(selectedDate);
    const currentHour = newDate.getHours();

    if (period === "PM" && currentHour < 12) {
      newDate.setHours(currentHour + 12);
    } else if (period === "AM" && currentHour >= 12) {
      newDate.setHours(currentHour - 12);
    }

    setSelectedDate(newDate);
    onChange?.(newDate.toISOString());
  };

  const changeMonth = (offset: number) => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(newMonth.getMonth() + offset);
    setCurrentMonth(newMonth);
  };

  const changeYear = (year: string) => {
    const newMonth = new Date(currentMonth);
    newMonth.setFullYear(Number.parseInt(year));
    setCurrentMonth(newMonth);
  };

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const monthNames = [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
  ];

  const daysInMonth = getDaysInMonth(currentMonth);
  const firstDay = getFirstDayOfMonth(currentMonth);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDay }, (_, i) => i);

  const hours = Array.from({ length: 12 }, (_, i) => i + 1);
  const minutes = Array.from({ length: 60 }, (_, i) => i);
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 21 }, (_, i) => currentYear - 10 + i);

  const get12HourFormat = (date?: Date) => {
    if (!date) return { hour: "", period: "AM" as const };
    const hour24 = date.getHours();
    const hour12 = hour24 % 12 || 12;
    const period = hour24 >= 12 ? ("PM" as const) : ("AM" as const);
    return { hour: hour12.toString(), period };
  };

  const { hour: currentHour12, period: currentPeriod } = get12HourFormat(
    selectedDate
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Campo de Fecha */}
      <div>
        <label className="text-sm font-medium mb-2 block text-foreground">
          Fecha
        </label>
        <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-start text-left font-normal bg-transparent h-12 border-2"
            >
              <Calendar className="mr-2 h-4 w-4" />
              {selectedDate
                ? selectedDate.toLocaleDateString("es-ES", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })
                : "Selecciona una fecha"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Card className="p-4">
              <div className="flex items-center justify-between mb-4 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => changeMonth(-1)}
                  className="h-8 w-8 p-0"
                >
                  ←
                </Button>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm">
                    {monthNames[currentMonth.getMonth()]}
                  </span>
                  <Select
                    value={currentMonth.getFullYear().toString()}
                    onValueChange={changeYear}
                  >
                    <SelectTrigger className="w-[90px] h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="max-h-60">
                      {years.map((year) => (
                        <SelectItem key={year} value={year.toString()}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => changeMonth(1)}
                  className="h-8 w-8 p-0"
                >
                  →
                </Button>
              </div>

              <div className="grid grid-cols-7 gap-1">
                {["D", "L", "M", "X", "J", "V", "S"].map((day) => (
                  <div
                    key={day}
                    className="text-center text-sm font-medium text-muted-foreground p-2"
                  >
                    {day}
                  </div>
                ))}

                {emptyDays.map((_, i) => (
                  <div key={`empty-${i}`} className="h-9 w-9" />
                ))}

                {days.map((day) => {
                  const isSelected =
                    selectedDate &&
                    selectedDate.getDate() === day &&
                    selectedDate.getMonth() === currentMonth.getMonth() &&
                    selectedDate.getFullYear() === currentMonth.getFullYear();

                  return (
                    <Button
                      key={day}
                      variant={isSelected ? "default" : "ghost"}
                      size="sm"
                      onClick={() => handleDateSelect(day)}
                      className="h-9 w-9 p-0"
                    >
                      {day}
                    </Button>
                  );
                })}

                {Array.from({
                  length: 42 - (firstDay + daysInMonth),
                }).map((_, i) => (
                  <div key={`end-empty-${i}`} className="h-9 w-9" />
                ))}
              </div>
            </Card>
          </PopoverContent>
        </Popover>
      </div>

      {/* Campo de Hora */}
      <div>
        <label className="text-sm font-medium mb-2 block text-foreground">
          Hora
        </label>
        <div className="flex gap-2">
          <Select 
            value={currentHour12 || ""} 
            onValueChange={handleHourChange}
            disabled={!selectedDate}
          >
            <SelectTrigger className="h-12 flex-1 text-base border-2">
              <SelectValue placeholder="Hora" />
            </SelectTrigger>
            <SelectContent className="max-h-60">
              {hours.map((hour) => (
                <SelectItem key={hour} value={hour.toString()} className="text-base">
                  {hour.toString().padStart(2, "0")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex items-center text-2xl font-bold text-muted-foreground px-1">
            :
          </div>

          <Select
            value={selectedDate ? selectedDate.getMinutes().toString() : ""}
            onValueChange={handleMinuteChange}
            disabled={!selectedDate}
          >
            <SelectTrigger className="h-12 flex-1 text-base border-2">
              <SelectValue placeholder="Min" />
            </SelectTrigger>
            <SelectContent className="max-h-60">
              {minutes.map((minute) => (
                <SelectItem
                  key={minute}
                  value={minute.toString()}
                  className="text-base"
                >
                  {minute.toString().padStart(2, "0")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select 
            value={currentPeriod} 
            onValueChange={handlePeriodChange}
            disabled={!selectedDate}
          >
            <SelectTrigger className="h-12 w-20 text-base font-semibold border-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="AM" className="text-base font-semibold">
                AM
              </SelectItem>
              <SelectItem value="PM" className="text-base font-semibold">
                PM
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Preview */}
      {selectedDate && (
        <div className="p-3 bg-muted rounded-lg text-center">
          <p className="text-sm text-muted-foreground mb-1">
            Fecha y hora seleccionada:
          </p>
          <p className="text-base font-semibold text-foreground">
            {selectedDate.toLocaleString("es-ES", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
      )}
    </div>
  );
}

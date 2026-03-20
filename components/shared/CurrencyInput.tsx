"use client";

import { forwardRef, type InputHTMLAttributes } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface CurrencyInputProps
    extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type" | "inputMode"> {
    value: number | null | undefined;
    onValueChange: (value: number | null | undefined) => void;
    locale?: string;
    currency?: string;
    emptyValue?: number | null | undefined;
}

const formatCurrency = (value: number, locale: string, currency: string) =>
    value.toLocaleString(locale, {
        style: "currency",
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

const parseToNumber = (input: string, emptyValue: number | null | undefined) => {
    const digits = input.replace(/\D/g, "");
    if (!digits) return emptyValue;
    return parseInt(digits, 10) / 100;
};

export const CurrencyInput = forwardRef<HTMLInputElement, CurrencyInputProps>(
    (
        {
            value,
            onValueChange,
            locale = "es-MX",
            currency = "MXN",
            emptyValue = null,
            className,
            ...rest
        },
        ref
    ) => {
        const displayValue = value === null || value === undefined ? "" : formatCurrency(value, locale, currency);

        return (
            <Input
                ref={ref}
                type="text"
                inputMode="numeric"
                className={cn("text-right", className)}
                value={displayValue}
                onChange={(e) => onValueChange(parseToNumber(e.target.value, emptyValue))}
                {...rest}
            />
        );
    }
);

CurrencyInput.displayName = "CurrencyInput";

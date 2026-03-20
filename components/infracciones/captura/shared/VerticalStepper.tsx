"use client";

import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Step {
  id: number;
  title: string;
  description?: string;
}

interface VerticalStepperProps {
  steps: Step[];
  currentStep: number;
  completedSteps: number[];
  onStepClick?: (stepId: number) => void;
}

export function VerticalStepper({ steps, currentStep, completedSteps, onStepClick }: VerticalStepperProps) {
  return (
    <div className="flex flex-col space-y-4">
      {steps.map((step, index) => {
        const isCompleted = completedSteps.includes(step.id);
        const isCurrent = currentStep === step.id;
        const isLast = index === steps.length - 1;

        return (
          <React.Fragment key={step.id}>
            <div className="flex items-start space-x-3">
              {/* Circle */}
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-200 flex-shrink-0",
                  "cursor-pointer hover:scale-105 active:scale-95",
                  isCompleted && "bg-green-600 border-green-600 text-white hover:bg-green-700",
                  isCurrent && !isCompleted && "border-primary text-primary bg-primary/10 hover:bg-primary/20",
                  !isCurrent && !isCompleted && "border-muted-foreground/30 text-muted-foreground hover:border-muted-foreground/50"
                )}
                onClick={() => onStepClick?.(step.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onStepClick?.(step.id);
                  }
                }}
                title={`Ir a ${step.title}`}
              >
                {isCompleted ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <span className="text-sm font-semibold">{step.id}</span>
                )}
              </div>

              {/* Text */}
              <div 
                className="flex-1 cursor-pointer"
                onClick={() => onStepClick?.(step.id)}
              >
                <p
                  className={cn(
                    "text-sm font-medium transition-colors hover:opacity-80 leading-tight",
                    isCurrent && "text-primary",
                    !isCurrent && "text-muted-foreground"
                  )}
                >
                  {step.title}
                </p>
                {step.description && (
                  <p className="text-xs text-muted-foreground mt-0.5 leading-tight hover:opacity-80">
                    {step.description}
                  </p>
                )}
              </div>
            </div>

            {/* Connector Line */}
            {!isLast && (
              <div className="ml-4 w-0.5 h-4 bg-muted-foreground/20 relative">
                <div
                  className={cn(
                    "w-full transition-all duration-300",
                    isCompleted && "bg-primary"
                  )}
                  style={{
                    height: isCompleted ? "100%" : "0%",
                  }}
                />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
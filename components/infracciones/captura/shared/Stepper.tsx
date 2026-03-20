"use client";

import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Step {
  id: number;
  title: string;
  description?: string;
}

interface StepperProps {
  steps: Step[];
  currentStep: number;
  completedSteps: number[];
  onStepClick?: (stepId: number) => void;
}

export function Stepper({ steps, currentStep, completedSteps, onStepClick }: StepperProps) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = completedSteps.includes(step.id);
          const isCurrent = currentStep === step.id;
          const isLast = index === steps.length - 1;

          return (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center flex-1">
                {/* Circle */}
                <div
                  className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300",
                    "cursor-pointer hover:scale-105 active:scale-95",
                    isCompleted && "bg-green-600 border-white text-white hover:bg-green-700 hover:shadow-lg",
                    isCurrent && !isCompleted && "border-primary text-primary hover:border-primary/80 hover:bg-primary/5",
                    !isCurrent && !isCompleted && "border-muted-foreground/30 text-muted-foreground hover:border-muted-foreground/50 hover:bg-muted/20"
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
                    <Check className="w-6 h-6" />
                  ) : (
                    <span className="text-lg font-semibold">{step.id}</span>
                  )}
                </div>

                {/* Text */}
                <div 
                  className="mt-3 text-center cursor-pointer"
                  onClick={() => onStepClick?.(step.id)}
                >
                  <p
                    className={cn(
                      "text-sm font-medium transition-colors hover:opacity-80",
                      isCurrent && "text-primary",
                      !isCurrent && "text-muted-foreground"
                    )}
                  >
                    {step.title}
                  </p>
                  {step.description && (
                    <p className="text-xs text-muted-foreground mt-1 hidden md:block hover:opacity-80">
                      {step.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Connector Line */}
              {!isLast && (
                <div className="flex-1 h-0.5 bg-muted-foreground/20 mx-2 mt-[-60px] hidden sm:block">
                  <div
                    className={cn(
                      "h-full transition-all duration-300",
                      isCompleted && "bg-primary"
                    )}
                    style={{
                      width: isCompleted ? "100%" : "0%",
                    }}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

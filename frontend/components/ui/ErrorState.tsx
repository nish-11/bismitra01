"use client";

import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";
import { WarliIllustration } from "./WarliIllustration";
import { Button } from "./Button";

export interface ErrorStateProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  illustration?: "kitchen" | "kirana-shop" | "workshop" | "lab" | "home" | "farm" | "school" | "office" | "question" | "standard" | "certificate" | "search";
  retryAction?: {
    label: string;
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
  };
  dismissAction?: {
    label: string;
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
  };
  size?: "sm" | "md" | "lg";
  variant?: "error" | "warning" | "offline";
}

const sizeClasses = {
  sm: "py-8 px-4",
  md: "py-12 px-6",
  lg: "py-16 px-8",
};

const variantStyles = {
  error: "bg-kumkum-pale border border-kumkum/30",
  warning: "bg-turmeric-pale border border-turmeric/30",
  offline: "bg-indigo-pale border border-indigo/30",
};

const variantIcons: Record<"error" | "warning" | "offline", "indigo" | "terracotta" | "turmeric" | "leaf" | "muted" | "kumkum" | "white"> = {
  error: "kumkum",
  warning: "turmeric",
  offline: "indigo",
};

export const ErrorState = forwardRef<HTMLDivElement, ErrorStateProps>(
  ({
    className,
    title,
    description,
    illustration = "question",
    retryAction,
    dismissAction,
    size = "md",
    variant = "error",
    children,
    ...props
  }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "error-state flex flex-col items-center justify-center text-center",
          "card-paper rounded-[0.75rem_1rem_0.5rem_0.75rem]",
          variantStyles[variant],
          sizeClasses[size],
          className
        )}
        role="alert"
        {...props}
      >
        <WarliIllustration
          scene={illustration}
          size={size === "sm" ? "md" : size === "md" ? "lg" : "xl"}
          color={variantIcons[variant]}
          className="mb-4 md:mb-6"
          title=""
          aria-hidden="true"
        />
        <h3 className="error-state-title font-heading text-xl md:text-2xl text-foreground mb-2">
          {title}
        </h3>
        {description && (
          <p className="error-state-text font-body text-muted-foreground max-w-sm mb-6">
            {description}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {retryAction && (
            <Button variant="primary" onClick={retryAction.onClick} className="min-w-[140px]">
              {retryAction.label}
            </Button>
          )}
          {dismissAction && (
            <Button variant="ghost" onClick={dismissAction.onClick} className="min-w-[140px]">
              {dismissAction.label}
            </Button>
          )}
        </div>
        {children}
      </div>
    );
  }
);

ErrorState.displayName = "ErrorState";

/* Specific error states for common scenarios */
export const ErrorStates = {
  networkError: (onRetry: (event: React.MouseEvent<HTMLButtonElement>) => void) => (
    <ErrorState
      title="नेटवर्क त्रुटि"
      description="इंटरनेट कनेक्शन जाँचें और फिर से कोशिश करें।"
      illustration="question"
      variant="error"
      retryAction={{ label: "पुनः प्रयास करें", onClick: onRetry }}
    />
  ),

  serverError: (onRetry: (event: React.MouseEvent<HTMLButtonElement>) => void) => (
    <ErrorState
      title="सर्वर त्रुटि"
      description="हमारे सर्वर में कुछ समस्या है। कृपया कुछ देर बाद कोशिश करें।"
      illustration="question"
      variant="error"
      retryAction={{ label: "फिर से कोशिश करें", onClick: onRetry }}
    />
  ),

  offlineError: (onRetry: (event: React.MouseEvent<HTMLButtonElement>) => void) => (
    <ErrorState
      title="आप ऑफ़लाइन हैं"
      description="इंटरनेट कनेक्शन बहाल होने पर यह पेज अपने आप अपडेट हो जाएगा।"
      illustration="home"
      variant="offline"
      retryAction={{ label: "अब पुनः प्रयास करें", onClick: onRetry }}
    />
  ),

  notFound: (onGoHome: (event: React.MouseEvent<HTMLButtonElement>) => void) => (
    <ErrorState
      title="पेज नहीं मिला"
      description="आप जिस पेज को ढूंढ रहे हैं वह मौजूद नहीं है या स्थानांतरित हो गया है।"
      illustration="search"
      variant="warning"
      retryAction={{ label: "होम पर जाएँ", onClick: onGoHome }}
    />
  ),

  unauthorized: (onLogin: (event: React.MouseEvent<HTMLButtonElement>) => void) => (
    <ErrorState
      title="लॉगिन आवश्यक"
      description="इस सुविधा का उपयोग करने के लिए कृपया लॉगिन करें।"
      illustration="office"
      variant="warning"
      retryAction={{ label: "लॉगिन करें", onClick: onLogin }}
    />
  ),

  ocrFailed: (
    onRetry: (event: React.MouseEvent<HTMLButtonElement>) => void,
    onManual: (event: React.MouseEvent<HTMLButtonElement>) => void
  ) => (
    <ErrorState
      title="लेबल पढ़ने में असमर्थ"
      description="छवि स्पष्ट नहीं है या लेबल क्षतिग्रस्त है। कृपया बेहतर फोटो लें या विवरण मैन्युअल दर्ज करें।"
      illustration="question"
      variant="error"
      retryAction={{ label: "फिर से स्कैन करें", onClick: onRetry }}
      dismissAction={{ label: "मैन्युअल दर्ज करें", onClick: onManual }}
    />
  ),

  apiError: (message: string, onRetry: (event: React.MouseEvent<HTMLButtonElement>) => void) => (
    <ErrorState
      title="सेवा अनुपलब्ध"
      description={message}
      illustration="question"
      variant="error"
      retryAction={{ label: "पुनः प्रयास करें", onClick: onRetry }}
    />
  ),
};
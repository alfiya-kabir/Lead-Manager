import React from "react";
import { CircleAlert } from "lucide-react";

interface ErrorBannerProps {
  message?: string;
  className?: string;
}

const ErrorBanner: React.FC<ErrorBannerProps> = ({ message, className }) => {
  if (!message) return null;

  return (
    <div
      className={`flex items-center gap-2 p-4 text-destructive bg-destructive/10 rounded-lg border border-destructive/20 transition-all duration-300 ${className || ""}`}
    >
      <CircleAlert size={16} />
      <p className="text-xs font-medium">{message}</p>
    </div>
  );
};

export default ErrorBanner;
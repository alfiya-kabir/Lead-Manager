import React from "react";
import { Badge } from "@/components/ui/Badge";

interface InfoBannerProps {
  message: string;
  badgeText?: string; // optional
}

const InfoBanner: React.FC<InfoBannerProps> = ({ message, badgeText }) => {
  return (
    <div className="flex items-center gap-3 px-4 py-2 bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800 rounded-lg text-xs text-blue-800 dark:text-blue-200 mt-4 mb-4">
      <div className="flex items-center gap-2">
        {badgeText && (
          <Badge className="bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/10 dark:text-blue-200 dark:border-blue-800 text-[10px] font-bold px-2 py-0 rounded-full">
            {badgeText}
          </Badge>
        )}

        <span className="text-gray-600 dark:text-gray-400">
          {message}
        </span>
      </div>
    </div>
  );
};

export default InfoBanner;

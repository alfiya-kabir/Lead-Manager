import React from 'react'
import type { LucideIcon } from 'lucide-react'

interface EmailBannerProps {
  value: string
  icon?: LucideIcon
  className?: string
  iconClassName?: string
  textClassName?: string
}

const EmailBanner: React.FC<EmailBannerProps> = ({
  value,
  icon: Icon,
  className = '',
  iconClassName = '',
  textClassName = '',
}) => {
  return (
    <div
      className={`flex items-center gap-3 bg-gray-100 dark:bg-gray-800 px-4 py-3 rounded-xl ${className}`}
    >
      {Icon && (
        <Icon className={`w-4 h-4 text-gray-500 ${iconClassName}`} />
      )}

      <span
        className={`text-sm text-gray-600 dark:text-gray-300 truncate ${textClassName}`}
      >
        {value}
      </span>
    </div>
  )
}

export default EmailBanner

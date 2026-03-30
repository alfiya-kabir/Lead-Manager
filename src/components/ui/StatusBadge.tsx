import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { ShieldCheck, ShieldAlert, Rocket } from 'lucide-react';
import { formatLabel } from '@/utils/stringUtils';

interface StatusBadgeProps {
  status?: string | boolean;
  type: 'status' | 'provisioning' | 'industry' | 'userRole';
}

export const StatusBadge = ({ status, type }: StatusBadgeProps) => {
  if (status === undefined || status === null) return null;

  let effectiveStatusString: string;

  if (typeof status === 'boolean') {
    effectiveStatusString = status ? 'active' : 'inactive';
  } else if (typeof status === 'string') {
    const lowerInput = status.toLowerCase();
    if (lowerInput === 'true') {
      effectiveStatusString = 'active';
    } else if (lowerInput === 'false') {
      effectiveStatusString = 'inactive';
    } else {
      effectiveStatusString = lowerInput;
    }
  } else {
    effectiveStatusString = String(status).toLowerCase();
  }

  const lowerCaseStatus = effectiveStatusString;

  if (type === 'status') {
    const isDeleted = lowerCaseStatus === 'deleted';
    const isActive = lowerCaseStatus === 'active' || lowerCaseStatus === 'deployed' || lowerCaseStatus === 'deploy' || lowerCaseStatus === 'published';
    const isArchived = lowerCaseStatus === 'archived';
    return (
      <Badge
        className={cn(
          'flex items-center gap-1 font-normal',
          isArchived
            ? 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800'
            : isDeleted || lowerCaseStatus === 'inactive' || lowerCaseStatus === 'draft'
            ? 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/20 dark:text-gray-400 dark:border-gray-800'
            : isActive
            ? 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800'
            : 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800'
        )}
      >
        {isActive ? (
          <ShieldCheck className="w-3 h-3" />
        ) : (
          <ShieldAlert className="w-3 h-3" />
        )}
        <div className="capitalize">{lowerCaseStatus}</div>
      </Badge>
    );
  }

  if (type === 'provisioning') {
    const isStarted = lowerCaseStatus === 'started';
    return (
      <div className="relative">
        <Badge
          variant="outline"
          className="relative font-normal bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800 flex items-center gap-1"
        >
          <Rocket className="w-3 h-3" />
          <div className="capitalize">{lowerCaseStatus}</div>
        </Badge>
        {isStarted && (
          <span className="absolute -top-1 -right-1 flex size-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-purple-400 opacity-75"></span>
            <span className="relative inline-flex size-3 rounded-full bg-purple-500"></span>
          </span>
        )}
      </div>
    );
  }

  if (type === 'industry') {
    const isStarted = lowerCaseStatus === 'started';
    return (
      <Badge
        variant="outline"
        className="font-normal bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800"
      >
        <div className="capitalize">{lowerCaseStatus.replace('-', ' ')}</div>
      </Badge>
    );
  }
  if (type === 'userRole') {
    return (
      <Badge
        variant="outline"
        className="font-normal bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800"
      >
        <div className="capitalize font-normal">{formatLabel(lowerCaseStatus)}</div>
      </Badge>
    );
  }

  return null;
};

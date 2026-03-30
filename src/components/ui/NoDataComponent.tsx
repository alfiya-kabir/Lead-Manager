import type { ReactNode } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './Card';
import { Button } from './Button';
import { Plus } from 'lucide-react';

interface NoDataComponentProps {
  icon: ReactNode;
  title: string;
  description: string;
  buttonText?: string;
  onAction?: () => void;
  buttonIcon?: ReactNode;
  buttonVariant?: 'default' | 'outline' | 'destructive' | 'secondary' | 'ghost' | 'link';
  className?: string;
  showButton?: boolean;
}

export const NoDataComponent = ({
  icon,
  title,
  description,
  buttonText,
  onAction,
  buttonIcon = <Plus className="mr-2 h-4 w-4" />,
  buttonVariant = 'default',
  className = '',
  showButton = true,
}: NoDataComponentProps) => {
  return (
    <div className={`pt-16 ${className}`}>
      <Card className="rounded-2xl shadow-2xl pb-8 pt-5">
        <CardHeader className="text-center space-y-4 border-none">
          <div className="mx-auto flex h-12 w-12 items-center justify-center text-primary">
            {icon}
          </div>

          <CardTitle className="text-lg font-medium text-gray-700 dark:text-gray-300">
            {title}
          </CardTitle>

          <CardDescription className="text-gray-500 dark:text-gray-400 tracking-wide max-w-md mx-auto">
            {description}
          </CardDescription>
        </CardHeader>

        {showButton && buttonText && onAction && (
          <CardContent className="flex justify-center">
            <Button 
              onClick={onAction}
              variant={buttonVariant}
              className="bg-gradient-to-r from-blue-500 to-purple-600 
                       hover:from-blue-600 hover:to-purple-700 
                       text-white font-medium rounded-md 
                       px-6 py-3 shadow-md hover:shadow-lg"
            >
              {buttonIcon}
              {buttonText}
            </Button>
          </CardContent>
        )}
      </Card>
    </div>
  );
};

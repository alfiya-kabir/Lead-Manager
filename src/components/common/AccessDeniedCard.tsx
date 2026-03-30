import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

interface AccessDeniedProps {
  title: string;
  message: string;
  userRole?: string;
  className?: string;
}

export const AccessDenied = ({ 
  title, 
  message, 
  userRole,
  className
}: AccessDeniedProps) => {
  return (
    <div className={cn("min-h-screen flex items-start justify-center pt-10 bg-gray-50 dark:bg-gray-900 px-4", className)}>
      <div className="w-full max-w-4xl">
        <Card className="rounded-2xl shadow-lg py-8 px-6 border-red-200 dark:border-red-900/50">
          <CardHeader className="text-center space-y-4 border-none">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 dark:bg-red-900/20">
              <ShieldAlert className="h-10 w-10 text-red-500 dark:text-red-400" />
            </div>
            <CardTitle className="text-2xl font-bold text-red-600 dark:text-red-400">
              {title}
            </CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-400 text-base">
              {message}
            </CardDescription>
            
            {userRole && (
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-500">
                  Your role: <span className="font-medium text-gray-700 dark:text-gray-300">{userRole}</span>
                </p>
              </div>
            )}
          </CardHeader>
        </Card>
      </div>
    </div>
  );
};
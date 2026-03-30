
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { LucideIcon } from "lucide-react";


interface ErrorCardProps {
  title: string;
  message: string;
  buttonText: string;
  onAction: () => void;
  Icon: LucideIcon;
}

export const ErrorCard = ({ title, message, buttonText, onAction, Icon }: ErrorCardProps) => (
  <div className="pt-16">
    <Card className="rounded-2xl shadow-2xl pb-8 pt-5">
      <CardHeader className="text-center space-y-4 border-none">
        <div className="mx-auto flex h-12 w-12 items-center justify-center text-red-500">
          <Icon size={52} />
        </div>
        <CardTitle className="text-lg font-medium text-red-600">
          {title}
        </CardTitle>
        <CardDescription className="text-red-500 tracking-wide max-w-md mx-auto">
          {message}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex justify-center">
        <Button onClick={onAction}
          className="bg-gradient-to-r from-blue-500 to-purple-600 
                       hover:from-blue-600 hover:to-purple-700 
                       text-white font-medium rounded-md 
                       px-6 py-3 shadow-md hover:shadow-lg"
        >
          {buttonText}
        </Button>
      </CardContent>
    </Card>
  </div>
);

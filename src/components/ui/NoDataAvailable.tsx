import React from 'react';
import { Card } from '@/components/ui/Card';
import noDataImage from '@/assets/no-record-found.png';

interface NoDataAvailableProps {
  title?: string;
  message?: string;
}

export const NoDataAvailable: React.FC<NoDataAvailableProps> = ({
  title = "No Results Found",
  message = "We couldn't find any data matching your search or filter criteria."
}) => {
  return (
    <Card className="col-span-full flex flex-col items-center justify-center text-center p-8 border-dashed">
      <img 
        src={noDataImage} 
        alt="No record found" 
        className="w-64 h-auto"
      />
      {/* <h3 className="text-xl font-semibold text-foreground mt-4">{title}</h3> */}
      <p className="text-muted-foreground mt-2 max-w-md">{message}</p>
    </Card>
  );
};

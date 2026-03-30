import React from "react";

const SpinnerLoader: React.FC = () => {

  return (
    <div className="h-full flex items-center justify-center p-8">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
        <p className="mt-2 text-sm text-muted-foreground">
          loading
        </p>
      </div>
    </div>
  );
};

export default SpinnerLoader;

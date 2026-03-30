import React from "react";

interface InfoContainerProps {
  children: React.ReactNode;
}

const InfoContainer: React.FC<InfoContainerProps> = ({ children }) => {
  return (
    <div className="rounded-r-md border-l-4 border-blue-500 bg-blue-50 p-4 dark:bg-blue-900/20">
      <div className="text-sm text-blue-700 dark:text-blue-300">
        {children}
      </div>
    </div>
  );
};

export default InfoContainer;
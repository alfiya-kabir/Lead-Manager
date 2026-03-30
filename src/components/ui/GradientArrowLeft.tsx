import React from "react";

const GradientArrowLeft = ({ className = "h-6 w-6" }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="url(#bluePurpleGradient)"
      strokeWidth={2}
    >
      <defs>
        <linearGradient id="bluePurpleGradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3b82f6" /> 
          <stop offset="100%" stopColor="#9333ea" />
        </linearGradient>
      </defs>
      {/* Left arrow with line */}
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19 12H5m7-7l-7 7 7 7"
      />
    </svg>
  );
};

export default GradientArrowLeft;

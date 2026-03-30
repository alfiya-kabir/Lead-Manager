import React from 'react';

const FileLoadingAnimation: React.FC = () => {
  return (
    <div className="flex items-center justify-center w-full h-full min-h-[200px]">
      <svg
        width="300"
        height="300"
        viewBox="0 0 300 300"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="file-loading-svg"
      >
        <style>
          {`
            @keyframes fileSearchLeft {
              0% {
                transform: translate(120px, 0) scale(0.75);
                opacity: 0;
              }
              30% {
                transform: translate(60px, 0) scale(0.8);
                opacity: 0.25;
              }
              50% {
                transform: translate(0, 0) scale(1.1);
                opacity: 1;
              }
              70% {
                transform: translate(-60px, 0) scale(0.8);
                opacity: 0.25;
              }
              100% {
                transform: translate(-120px, 0) scale(0.75);
                opacity: 0;
              }
            }

            @keyframes fileSearchCenter {
              0% {
                transform: translate(120px, 0) scale(0.75);
                opacity: 0;
              }
              30% {
                transform: translate(60px, 0) scale(0.8);
                opacity: 0.25;
              }
              50% {
                transform: translate(0, 0) scale(1.1);
                opacity: 1;
              }
              70% {
                transform: translate(-60px, 0) scale(0.8);
                opacity: 0.25;
              }
              100% {
                transform: translate(-120px, 0) scale(0.75);
                opacity: 0;
              }
            }

            @keyframes fileSearchRight {
              0% {
                transform: translate(120px, 0) scale(0.75);
                opacity: 0;
              }
              30% {
                transform: translate(60px, 0) scale(0.8);
                opacity: 0.25;
              }
              50% {
                transform: translate(0, 0) scale(1.1);
                opacity: 1;
              }
              70% {
                transform: translate(-60px, 0) scale(0.8);
                opacity: 0.25;
              }
              100% {
                transform: translate(-120px, 0) scale(0.75);
                opacity: 0;
              }
            }
            
            @keyframes magnifierRotate {
              0%, 100% {
                transform: translate(150px, 150px) rotate(-8deg);
              }
              50% {
                transform: translate(150px, 150px) rotate(8deg);
              }
            }

            @keyframes magnifierPulse {
              0%, 100% {
                opacity: 0.9;
              }
              50% {
                opacity: 1;
              }
            }

            .file-left {
              animation: fileSearchLeft 3s ease-in-out infinite;
              transform-origin: center;
            }

            .file-center {
              animation: fileSearchCenter 3s ease-in-out infinite 1s;
              transform-origin: center;
            }

            .file-right {
              animation: fileSearchRight 3s ease-in-out infinite 2s;
              transform-origin: center;
            }
            
            .magnifier-group {
              animation: magnifierRotate 3s ease-in-out infinite, magnifierPulse 3s ease-in-out infinite;
              transform-origin: center;
            }

            .file-color {
              color: #6B7280;
            }

            .magnifier-color {
              color: #374151;
            }
          `}
        </style>

        {/* Files Layer */}
        <g>
          {/* File 1 (Left) */}
          <g className="file-left file-color" transform="translate(150, 150)">
            <path
              d="M-30 -45 L-30 -37 C-30 -34.7909 -28.2091 -33 -26 -33 L4 -33 L14 -23 L14 35 C14 37.2091 12.2091 39 10 39 L-26 39 C-28.2091 39 -30 37.2091 -30 35 Z"
              fill="currentColor"
              opacity="0.15"
            />
            <path
              d="M-30 -45 L-30 -37 C-30 -34.7909 -28.2091 -33 -26 -33 L4 -33 L14 -23 L14 -20 L-30 -20 Z"
              fill="currentColor"
              opacity="0.3"
            />
            <path
              d="M4 -33 L14 -23 L9 -23 C6.23858 -23 4 -25.2386 4 -28 Z"
              fill="currentColor"
              opacity="0.25"
            />
            <rect x="-22" y="-10" width="28" height="2.5" rx="1.25" fill="currentColor" opacity="0.2"/>
            <rect x="-22" y="-3" width="28" height="2.5" rx="1.25" fill="currentColor" opacity="0.2"/>
            <rect x="-22" y="4" width="22" height="2.5" rx="1.25" fill="currentColor" opacity="0.2"/>
            <rect x="-22" y="11" width="25" height="2.5" rx="1.25" fill="currentColor" opacity="0.2"/>
            <rect x="-22" y="18" width="20" height="2.5" rx="1.25" fill="currentColor" opacity="0.2"/>
          </g>

          {/* File 2 (Center) */}
          <g className="file-center file-color" transform="translate(150, 150)">
            <path
              d="M-30 -45 L-30 -37 C-30 -34.7909 -28.2091 -33 -26 -33 L4 -33 L14 -23 L14 35 C14 37.2091 12.2091 39 10 39 L-26 39 C-28.2091 39 -30 37.2091 -30 35 Z"
              fill="currentColor"
              opacity="0.15"
            />
            <path
              d="M-30 -45 L-30 -37 C-30 -34.7909 -28.2091 -33 -26 -33 L4 -33 L14 -23 L14 -20 L-30 -20 Z"
              fill="currentColor"
              opacity="0.3"
            />
            <path
              d="M4 -33 L14 -23 L9 -23 C6.23858 -23 4 -25.2386 4 -28 Z"
              fill="currentColor"
              opacity="0.25"
            />
            <rect x="-22" y="-10" width="28" height="2.5" rx="1.25" fill="currentColor" opacity="0.2"/>
            <rect x="-22" y="-3" width="28" height="2.5" rx="1.25" fill="currentColor" opacity="0.2"/>
            <rect x="-22" y="4" width="22" height="2.5" rx="1.25" fill="currentColor" opacity="0.2"/>
            <rect x="-22" y="11" width="25" height="2.5" rx="1.25" fill="currentColor" opacity="0.2"/>
            <rect x="-22" y="18" width="20" height="2.5" rx="1.25" fill="currentColor" opacity="0.2"/>
          </g>

          {/* File 3 (Right) */}
          <g className="file-right file-color" transform="translate(150, 150)">
            <path
              d="M-30 -45 L-30 -37 C-30 -34.7909 -28.2091 -33 -26 -33 L4 -33 L14 -23 L14 35 C14 37.2091 12.2091 39 10 39 L-26 39 C-28.2091 39 -30 37.2091 -30 35 Z"
              fill="currentColor"
              opacity="0.15"
            />
            <path
              d="M-30 -45 L-30 -37 C-30 -34.7909 -28.2091 -33 -26 -33 L4 -33 L14 -23 L14 -20 L-30 -20 Z"
              fill="currentColor"
              opacity="0.3"
            />
            <path
              d="M4 -33 L14 -23 L9 -23 C6.23858 -23 4 -25.2386 4 -28 Z"
              fill="currentColor"
              opacity="0.25"
            />
            <rect x="-22" y="-10" width="28" height="2.5" rx="1.25" fill="currentColor" opacity="0.2"/>
            <rect x="-22" y="-3" width="28" height="2.5" rx="1.25" fill="currentColor" opacity="0.2"/>
            <rect x="-22" y="4" width="22" height="2.5" rx="1.25" fill="currentColor" opacity="0.2"/>
            <rect x="-22" y="11" width="25" height="2.5" rx="1.25" fill="currentColor" opacity="0.2"/>
            <rect x="-22" y="18" width="20" height="2.5" rx="1.25" fill="currentColor" opacity="0.2"/>
          </g>
        </g>

        {/* Magnifying Glass - Always on top and centered */}
        <g className="magnifier-group magnifier-color">
          {/* Glass lens */}
          <circle 
            cx="0" 
            cy="0" 
            r="45" 
            stroke="currentColor" 
            strokeWidth="5" 
            fill="none"
            opacity="0.85"
          />
          
          {/* Inner highlight circle */}
          <circle 
            cx="0" 
            cy="0" 
            r="40" 
            stroke="currentColor" 
            strokeWidth="2.5" 
            fill="none"
            opacity="0.25"
          />
          
          {/* Glass reflection effect */}
          <path
            d="M-20 -25 Q-15 -30 -10 -25"
            stroke="currentColor"
            strokeWidth="2.5"
            fill="none"
            opacity="0.3"
            strokeLinecap="round"
          />
          
          {/* Handle base */}
          <line 
            x1="32" 
            y1="32" 
            x2="52" 
            y2="52" 
            stroke="currentColor" 
            strokeWidth="7" 
            strokeLinecap="round"
            opacity="0.85"
          />
          
          {/* Handle shadow/depth */}
          <line 
            x1="33" 
            y1="33" 
            x2="51" 
            y2="51" 
            stroke="currentColor" 
            strokeWidth="4" 
            strokeLinecap="round"
            opacity="0.4"
          />
          
          {/* Handle end grip */}
          <circle 
            cx="52" 
            cy="52" 
            r="5" 
            fill="currentColor"
            opacity="0.85"
          />
        </g>
      </svg>
    </div>
  );
};

export default FileLoadingAnimation;
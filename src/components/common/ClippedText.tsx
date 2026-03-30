import { useRef, useState, useEffect } from "react";
import { Tooltip } from "@/components/ui/Tooltip";

interface ClippedTextProps {
  text: string;
  maxWidth?: string;
  className?: string;
}

export default function ClippedText({
  text,
  maxWidth = "150px",
  className = "",
}: ClippedTextProps) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const [isClipped, setIsClipped] = useState(false);

  useEffect(() => {
    const element = spanRef.current;
    if (!element) return;

    const checkClipping = () => {
      const hasOverflow = element.scrollWidth > element.clientWidth;
      setIsClipped(hasOverflow);
    };

    const resizeObserver = new ResizeObserver(checkClipping);
    resizeObserver.observe(element);

    // Initial check
    checkClipping();

    window.addEventListener('resize', checkClipping);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', checkClipping);
    };
  }, [text, maxWidth]); // Removed isClipped from dependencies to prevent loops

  return (
    <Tooltip
      content={text}
      side="top"
      className="max-w-[200px] break-words"
      disabled={!isClipped}
      wrapperStyle={{
        maxWidth,
        display: 'inline-block', // default but being explicit
        verticalAlign: 'bottom',
      }}
    >
      <span
        ref={spanRef}
        style={{
          display: "block",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          maxWidth: '100%',
        }}
        className={className}
      >
        {text}
      </span>
    </Tooltip>
  );
}
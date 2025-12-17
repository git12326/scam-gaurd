import { useState } from 'react';
import { Eye, EyeOff, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BlurredTextProps {
  text: string;
  isBlurred: boolean;
  onToggle?: () => void;
  className?: string;
}

export function BlurredText({ text, isBlurred, onToggle, className }: BlurredTextProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <span
      className={cn(
        'relative inline-flex items-center gap-1 px-1 rounded',
        isBlurred && 'bg-blur-overlay/20 border border-dashed border-blur-overlay',
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {isBlurred && (
        <AlertTriangle className="w-3 h-3 text-warning inline-block flex-shrink-0" />
      )}
      <span
        className={cn(
          'transition-all duration-300',
          isBlurred && 'blur-text',
          !isBlurred && 'blur-text-revealed'
        )}
        onClick={onToggle}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            onToggle?.();
          }
        }}
        role="button"
        tabIndex={0}
      >
        {text}
      </span>
      {isBlurred && isHovered && onToggle && (
        <button
          type="button"
          onClick={onToggle}
          className="ml-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Reveal text"
        >
          <Eye className="w-3 h-3" />
        </button>
      )}
      {!isBlurred && onToggle && (
        <button
          type="button"
          onClick={onToggle}
          className="ml-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Hide text"
        >
          <EyeOff className="w-3 h-3" />
        </button>
      )}
    </span>
  );
}

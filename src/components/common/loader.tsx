import { cn } from "@/lib/utils";

interface LoaderProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  className?: string;
  fullScreen?: boolean;
}

export function Loader({ 
  size = 'md', 
  text = 'Loading...', 
  className,
  fullScreen = false 
}: LoaderProps) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8', 
    lg: 'h-12 w-12'
  };

  const content = (
    <div className="text-center">
      <div 
        className={cn(
          "animate-spin rounded-full border-b-2 border-primary mx-auto mb-4",
          sizeClasses[size]
        )}
      />
      {text && <p className="text-sm text-muted-foreground">{text}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className={cn(
        "min-h-screen flex items-center justify-center",
        className
      )}>
        {content}
      </div>
    );
  }

  return (
    <div className={cn("flex items-center justify-center p-4", className)}>
      {content}
    </div>
  );
}

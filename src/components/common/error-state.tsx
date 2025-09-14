import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorState({ 
  title = "Error", 
  message, 
  onRetry, 
  retryLabel = "Try Again" 
}: ErrorStateProps) {
  return (
    <div className="w-full max-w-none">
      <div className="text-center py-8 sm:py-12">
        <h1 className="text-xl sm:text-2xl font-bold text-red-600 mb-4">{title}</h1>
        <p className="text-sm sm:text-base text-muted-foreground mb-4">{message}</p>
        {onRetry && (
          <Button onClick={onRetry} className="cursor-pointer">
            {retryLabel}
          </Button>
        )}
      </div>
    </div>
  );
}

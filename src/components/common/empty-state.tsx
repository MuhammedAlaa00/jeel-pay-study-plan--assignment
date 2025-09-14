import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export function EmptyState({ 
  title, 
  description, 
  actionLabel, 
  onAction, 
  icon 
}: EmptyStateProps) {
  return (
    <div className="text-center py-8 sm:py-12">
      {icon && <div className="mb-4 flex justify-center">{icon}</div>}
      <h2 className="text-lg sm:text-xl font-semibold mb-2">{title}</h2>
      <p className="text-sm sm:text-base text-muted-foreground mb-4">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button onClick={onAction} className="cursor-pointer">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

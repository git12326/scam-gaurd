import { useEffect } from 'react';
import { AlertTriangle, ShieldAlert, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Message } from '@/types';
import { cn } from '@/lib/utils';

interface ThreatNotificationProps {
  message: Message;
  onBlock: () => void;
  onDismiss: () => void;
  autoHide?: boolean;
  autoHideDelay?: number;
}

export function ThreatNotification({
  message,
  onBlock,
  onDismiss,
  autoHide = false,
  autoHideDelay = 10000,
}: ThreatNotificationProps) {
  useEffect(() => {
    if (autoHide) {
      const timer = setTimeout(onDismiss, autoHideDelay);
      return () => clearTimeout(timer);
    }
  }, [autoHide, autoHideDelay, onDismiss]);

  const isHarmful = message.classification === 'harmful';
  const Icon = isHarmful ? ShieldAlert : AlertTriangle;

  return (
    <Card
      className={cn(
        'fixed top-4 right-4 w-96 z-50 shadow-2xl animate-slide-in',
        isHarmful ? 'border-destructive bg-destructive/5' : 'border-warning bg-warning/5'
      )}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <Icon
              className={cn(
                'w-5 h-5',
                isHarmful ? 'text-destructive' : 'text-warning'
              )}
            />
            <CardTitle className="text-base">
              {isHarmful ? 'Harmful Message Detected' : 'Suspicious Message Detected'}
            </CardTitle>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={onDismiss}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <p className="text-sm font-medium">From: {message.sender}</p>
          <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
            {message.content}
          </p>
        </div>

        {message.blurred_phrases && message.blurred_phrases.length > 0 && (
          <div className="text-xs text-muted-foreground">
            <span className="font-medium">{message.blurred_phrases.length}</span> suspicious
            {message.blurred_phrases.length === 1 ? ' phrase' : ' phrases'} detected
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <Button
            variant="destructive"
            size="sm"
            onClick={onBlock}
            className="flex-1"
          >
            Block Sender
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onDismiss}
            className="flex-1"
          >
            Dismiss
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

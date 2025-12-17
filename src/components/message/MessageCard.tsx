import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Ban, Check, Paperclip, ExternalLink } from 'lucide-react';
import type { Message } from '@/types';
import { ThreatBadge } from './ThreatBadge';
import { MessageContent } from './MessageContent';
import { ImageViewer } from './ImageViewer';
import { messagesApi } from '@/db/api';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface MessageCardProps {
  message: Message;
  onActionTaken?: () => void;
  compact?: boolean;
}

export function MessageCard({ message, onActionTaken, compact = false }: MessageCardProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [actionTaken, setActionTaken] = useState(message.action_taken);

  const handleBlock = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const success = await messagesApi.updateAction(message.id, 'blocked');
    if (success) {
      setActionTaken('blocked');
      toast({
        title: 'Sender Blocked',
        description: `Messages from ${message.sender} will be blocked.`,
      });
      onActionTaken?.();
    } else {
      toast({
        title: 'Error',
        description: 'Failed to block sender.',
        variant: 'destructive',
      });
    }
  };

  const handleAllow = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const success = await messagesApi.updateAction(message.id, 'allowed');
    if (success) {
      setActionTaken('allowed');
      toast({
        title: 'Message Allowed',
        description: 'This message has been marked as safe.',
      });
      onActionTaken?.();
    } else {
      toast({
        title: 'Error',
        description: 'Failed to allow message.',
        variant: 'destructive',
      });
    }
  };

  const handleCardClick = () => {
    if (!compact) {
      navigate(`/message/${message.id}`);
    }
  };

  const timestamp = new Date(message.timestamp).toLocaleString();
  const hasImages = message.attachments?.some(att => att.imageUrl);

  return (
    <Card
      className={cn(
        'transition-all hover:shadow-lg cursor-pointer animate-fade-in',
        message.classification === 'harmful' && 'border-destructive/50',
        message.classification === 'suspicious' && 'border-warning/50',
        actionTaken === 'blocked' && 'opacity-60'
      )}
      onClick={handleCardClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-lg truncate">{message.sender}</h3>
              <ThreatBadge classification={message.classification} />
            </div>
            <p className="text-sm text-muted-foreground">{timestamp}</p>
          </div>
          {message.attachments && message.attachments.length > 0 && (
            <div className="flex items-center gap-1 text-muted-foreground">
              <Paperclip className="w-4 h-4" />
              <span className="text-sm">{message.attachments.length}</span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className={cn(compact && 'line-clamp-2')}>
          <MessageContent
            content={message.content}
            blurredPhrases={message.blurred_phrases || []}
          />
        </div>

        {hasImages && (
          <div className="space-y-3">
            {message.attachments
              ?.filter(att => att.imageUrl)
              .map((attachment, index) => (
                <ImageViewer
                  key={index}
                  attachment={attachment}
                />
              ))}
          </div>
        )}

        {message.threat_score > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Threat Score:</span>
            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
              <div
                className={cn(
                  'h-full transition-all',
                  message.threat_score >= 0.6 && 'bg-destructive',
                  message.threat_score >= 0.3 && message.threat_score < 0.6 && 'bg-warning',
                  message.threat_score < 0.3 && 'bg-success'
                )}
                style={{ width: `${message.threat_score * 100}%` }}
              />
            </div>
            <span className="text-sm font-medium">
              {(message.threat_score * 100).toFixed(0)}%
            </span>
          </div>
        )}

        {!actionTaken && message.classification !== 'safe' && (
          <div className="flex gap-2 pt-2">
            <Button
              variant="destructive"
              size="sm"
              onClick={handleBlock}
              className="flex-1"
            >
              <Ban className="w-4 h-4 mr-2" />
              Block
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleAllow}
              className="flex-1"
            >
              <Check className="w-4 h-4 mr-2" />
              Allow
            </Button>
          </div>
        )}

        {actionTaken && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground pt-2">
            {actionTaken === 'blocked' ? (
              <>
                <Ban className="w-4 h-4" />
                <span>Sender blocked</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>Message allowed</span>
              </>
            )}
          </div>
        )}

        {!compact && (
          <Button
            variant="ghost"
            size="sm"
            className="w-full"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/message/${message.id}`);
            }}
          >
            View Details
            <ExternalLink className="w-4 h-4 ml-2" />
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

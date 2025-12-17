import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Ban, Check, Paperclip, Shield, AlertTriangle, ShieldAlert, Trash2 } from 'lucide-react';
import { ThreatBadge } from '@/components/message/ThreatBadge';
import { MessageContent } from '@/components/message/MessageContent';
import { ImageViewer } from '@/components/message/ImageViewer';
import type { Message } from '@/types';
import { messagesApi, settingsApi } from '@/db/api';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export default function MessageDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [message, setMessage] = useState<Message | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadMessage(id);
    }
  }, [id]);

  const loadMessage = async (messageId: string) => {
    setLoading(true);
    const data = await messagesApi.getById(messageId);
    setMessage(data);
    setLoading(false);
  };

  const handleBlock = async () => {
    if (!message) return;
    
    const success = await messagesApi.updateAction(message.id, 'blocked');
    if (success) {
      await settingsApi.addBlockedSender(message.sender);
      toast({
        title: 'Sender Blocked',
        description: `Messages from ${message.sender} will be blocked.`,
      });
      setMessage({ ...message, action_taken: 'blocked' });
    } else {
      toast({
        title: 'Error',
        description: 'Failed to block sender.',
        variant: 'destructive',
      });
    }
  };

  const handleAllow = async () => {
    if (!message) return;
    
    const success = await messagesApi.updateAction(message.id, 'allowed');
    if (success) {
      toast({
        title: 'Message Allowed',
        description: 'This message has been marked as safe.',
      });
      setMessage({ ...message, action_taken: 'allowed' });
    } else {
      toast({
        title: 'Error',
        description: 'Failed to allow message.',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async () => {
    if (!message) return;
    
    const success = await messagesApi.delete(message.id);
    if (success) {
      toast({
        title: 'Message Deleted',
        description: 'The message has been removed.',
      });
      navigate('/history');
    } else {
      toast({
        title: 'Error',
        description: 'Failed to delete message.',
        variant: 'destructive',
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto p-6 space-y-6">
          <Skeleton className="h-10 w-48 bg-muted" />
          <Card>
            <CardHeader>
              <Skeleton className="h-8 w-64 bg-muted" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-32 w-full bg-muted" />
              <Skeleton className="h-20 w-full bg-muted" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!message) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto p-6">
          <div className="text-center py-12">
            <AlertTriangle className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-2xl font-bold mb-2">Message Not Found</h2>
            <p className="text-muted-foreground mb-4">
              The message you're looking for doesn't exist.
            </p>
            <Button onClick={() => navigate('/')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const timestamp = new Date(message.timestamp).toLocaleString();

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        <Button variant="ghost" onClick={() => navigate('/')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <CardTitle className="text-2xl">{message.sender}</CardTitle>
                  <ThreatBadge classification={message.classification} />
                </div>
                <p className="text-sm text-muted-foreground">{timestamp}</p>
              </div>
              <div className="flex gap-2">
                {!message.action_taken && message.classification !== 'safe' && (
                  <>
                    <Button variant="destructive" onClick={handleBlock}>
                      <Ban className="w-4 h-4 mr-2" />
                      Block
                    </Button>
                    <Button variant="outline" onClick={handleAllow}>
                      <Check className="w-4 h-4 mr-2" />
                      Allow
                    </Button>
                  </>
                )}
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" size="icon">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Message</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete this message? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2">Message Content</h3>
              <div className="p-4 bg-muted/50 rounded-lg">
                <MessageContent
                  content={message.content}
                  blurredPhrases={message.blurred_phrases || []}
                />
              </div>
            </div>

            <Separator />

            <div className="grid gap-6 xl:grid-cols-2">
              <div>
                <h3 className="font-semibold mb-3">Threat Analysis</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Classification</span>
                    <ThreatBadge classification={message.classification} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Threat Score</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full ${
                            message.threat_score >= 0.6
                              ? 'bg-destructive'
                              : message.threat_score >= 0.3
                                ? 'bg-warning'
                                : 'bg-success'
                          }`}
                          style={{ width: `${message.threat_score * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium">
                        {(message.threat_score * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  {message.action_taken && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Action Taken</span>
                      <Badge variant={message.action_taken === 'blocked' ? 'destructive' : 'default'}>
                        {message.action_taken}
                      </Badge>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-3">Detection Details</h3>
                <div className="space-y-3">
                  {message.keyword_matches && message.keyword_matches.length > 0 && (
                    <div>
                      <span className="text-sm text-muted-foreground block mb-2">
                        Suspicious Keywords ({message.keyword_matches.length})
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {message.keyword_matches.map((keyword, index) => (
                          <Badge key={index} variant="outline">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {message.blurred_phrases && message.blurred_phrases.length > 0 && (
                    <div>
                      <span className="text-sm text-muted-foreground block mb-2">
                        Blurred Phrases ({message.blurred_phrases.length})
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {message.blurred_phrases.map((phrase, index) => (
                          <Badge key={index} variant="secondary">
                            {phrase.phrase}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {message.attachments && message.attachments.length > 0 && (
              <>
                <Separator />
                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Paperclip className="w-4 h-4" />
                    Attachments ({message.attachments.length})
                  </h3>
                  <div className="space-y-4">
                    {message.attachments.map((attachment, index) => (
                      attachment.imageUrl ? (
                        <ImageViewer
                          key={index}
                          attachment={attachment}
                        />
                      ) : (
                        <Card key={index}>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-medium">{attachment.filename}</p>
                                <p className="text-sm text-muted-foreground">
                                  {attachment.fileType} • {(attachment.fileSize / 1024).toFixed(2)} KB
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                {attachment.isSafe !== undefined && (
                                  <Badge
                                    variant={attachment.isSafe ? 'default' : 'destructive'}
                                  >
                                    {attachment.isSafe ? (
                                      <>
                                        <Shield className="w-3 h-3 mr-1" />
                                        Safe
                                      </>
                                    ) : (
                                      <>
                                        <AlertTriangle className="w-3 h-3 mr-1" />
                                        Suspicious
                                      </>
                                    )}
                                  </Badge>
                                )}
                                {attachment.hash && (
                                  <Badge variant="outline" className="font-mono text-xs">
                                    {attachment.hash.substring(0, 8)}...
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      )
                    ))}
                  </div>
                </div>
              </>
            )}

            {message.virustotal_results && (
              <>
                <Separator />
                <div>
                  <h3 className="font-semibold mb-3">VirusTotal Scan Results</h3>
                  <div className="grid gap-4 xl:grid-cols-4">
                    <Card>
                      <CardContent className="p-4 text-center">
                        <ShieldAlert className="w-8 h-8 mx-auto mb-2 text-destructive" />
                        <p className="text-2xl font-bold">{message.virustotal_results.malicious}</p>
                        <p className="text-sm text-muted-foreground">Malicious</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4 text-center">
                        <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-warning" />
                        <p className="text-2xl font-bold">{message.virustotal_results.suspicious}</p>
                        <p className="text-sm text-muted-foreground">Suspicious</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4 text-center">
                        <Shield className="w-8 h-8 mx-auto mb-2 text-success" />
                        <p className="text-2xl font-bold">{message.virustotal_results.harmless}</p>
                        <p className="text-sm text-muted-foreground">Harmless</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4 text-center">
                        <Shield className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                        <p className="text-2xl font-bold">{message.virustotal_results.undetected}</p>
                        <p className="text-sm text-muted-foreground">Undetected</p>
                      </CardContent>
                    </Card>
                  </div>
                  {message.virustotal_results.engines.length > 0 && (
                    <div className="mt-4">
                      <p className="text-sm text-muted-foreground mb-2">
                        Flagged by {message.virustotal_results.engines.length} security engines:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {message.virustotal_results.engines.map((engine, index) => (
                          <Badge key={index} variant="destructive">
                            {engine}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

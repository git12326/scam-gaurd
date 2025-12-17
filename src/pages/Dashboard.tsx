import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Scan, History, Settings as SettingsIcon, Shield, AlertTriangle, ShieldAlert, Eye, Play, Pause } from 'lucide-react';
import { MessageCard } from '@/components/message/MessageCard';
import { StatCard } from '@/components/message/StatCard';
import { ThreatNotification } from '@/components/message/ThreatNotification';
import type { Message, MessageStats } from '@/types';
import { messagesApi, settingsApi } from '@/db/api';
import { generateRandomMessage } from '@/services/messageGenerator';
import { analyzeThreat, extractUrls } from '@/services/threatAnalysis';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

export default function Dashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [stats, setStats] = useState<MessageStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [notification, setNotification] = useState<Message | null>(null);
  const [activeTab, setActiveTab] = useState('all');
  const [autoGenerate, setAutoGenerate] = useState(false);
  const [generationInterval, setGenerationInterval] = useState(5000);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (autoGenerate) {
      intervalRef.current = setInterval(() => {
        handleGenerateMessage();
      }, generationInterval);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [autoGenerate, generationInterval]);

  const loadData = async () => {
    setLoading(true);
    const [messagesData, statsData] = await Promise.all([
      messagesApi.getAll(20),
      messagesApi.getStats(),
    ]);
    setMessages(messagesData);
    setStats(statsData);
    setLoading(false);
  };

  const handleGenerateMessage = async () => {
    if (generating) return;
    
    setGenerating(true);
    try {
      const generated = generateRandomMessage();
      const urls = extractUrls(generated.content);
      
      const analysis = await analyzeThreat(
        generated.content,
        generated.attachments,
        urls
      );

      const newMessage: Omit<Message, 'id' | 'created_at'> = {
        sender: generated.sender,
        content: generated.content,
        attachments: generated.attachments,
        classification: analysis.classification,
        threat_score: analysis.threatScore,
        blurred_phrases: analysis.blurredPhrases,
        action_taken: null,
        virustotal_results: analysis.virusTotalResult,
        keyword_matches: analysis.keywordMatches,
        timestamp: new Date().toISOString(),
      };

      const created = await messagesApi.create(newMessage);
      
      if (created) {
        setMessages(prev => [created, ...prev.slice(0, 19)]);
        
        if (created.classification !== 'safe') {
          setNotification(created);
        }

        if (!autoGenerate) {
          toast({
            title: 'Message Scanned',
            description: `Classification: ${created.classification.toUpperCase()}`,
          });
        }

        await loadData();
      }
    } catch (error) {
      console.error('Error generating message:', error);
      if (!autoGenerate) {
        toast({
          title: 'Error',
          description: 'Failed to generate and scan message.',
          variant: 'destructive',
        });
      }
    } finally {
      setGenerating(false);
    }
  };

  const handleBlockFromNotification = async () => {
    if (notification) {
      await messagesApi.updateAction(notification.id, 'blocked');
      await settingsApi.addBlockedSender(notification.sender);
      toast({
        title: 'Sender Blocked',
        description: `${notification.sender} has been blocked.`,
      });
      setNotification(null);
      await loadData();
    }
  };

  const toggleAutoGenerate = () => {
    const newValue = !autoGenerate;
    setAutoGenerate(newValue);
    if (newValue) {
      toast({
        title: 'Auto-Generation Started',
        description: `Generating messages every ${generationInterval / 1000} seconds`,
      });
    } else {
      toast({
        title: 'Auto-Generation Stopped',
        description: 'Manual generation only',
      });
    }
  };

  const filteredMessages = messages.filter(msg => {
    if (activeTab === 'all') return true;
    return msg.classification === activeTab;
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">Message Security Scanner</h1>
            <p className="text-muted-foreground mt-2">
              Real-time threat detection and message analysis
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => navigate('/history')}
            >
              <History className="w-4 h-4 mr-2" />
              History
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/settings')}
            >
              <SettingsIcon className="w-4 h-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 xl:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <Skeleton className="h-4 w-24 bg-muted" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-16 bg-muted" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : stats ? (
          <div className="grid gap-6 xl:grid-cols-4">
            <StatCard
              title="Total Scanned"
              value={stats.totalScanned}
              icon={Scan}
              description="Messages analyzed"
            />
            <StatCard
              title="Threats Detected"
              value={stats.threatsDetected}
              icon={AlertTriangle}
              description="Suspicious or harmful"
            />
            <StatCard
              title="Actions Blocked"
              value={stats.actionsBlocked}
              icon={ShieldAlert}
              description="Senders blocked"
            />
            <StatCard
              title="Phrases Blurred"
              value={stats.phrasesBlurred}
              icon={Eye}
              description="Suspicious content hidden"
            />
          </div>
        ) : null}

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <CardTitle>Message Feed</CardTitle>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Switch
                    id="auto-generate"
                    checked={autoGenerate}
                    onCheckedChange={toggleAutoGenerate}
                  />
                  <Label htmlFor="auto-generate" className="flex items-center gap-2 cursor-pointer">
                    {autoGenerate ? (
                      <>
                        <Pause className="w-4 h-4" />
                        Auto-Generating
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        Auto-Generate
                      </>
                    )}
                  </Label>
                </div>
                <Button
                  onClick={handleGenerateMessage}
                  disabled={generating || autoGenerate}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  {generating ? 'Scanning...' : 'Generate Message'}
                </Button>
              </div>
            </div>
            {autoGenerate && (
              <p className="text-sm text-muted-foreground mt-2">
                Automatically generating messages every {generationInterval / 1000} seconds
              </p>
            )}
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full xl:w-[400px] grid-cols-4">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="safe">
                  <Shield className="w-4 h-4 mr-1" />
                  Safe
                </TabsTrigger>
                <TabsTrigger value="suspicious">
                  <AlertTriangle className="w-4 h-4 mr-1" />
                  Suspicious
                </TabsTrigger>
                <TabsTrigger value="harmful">
                  <ShieldAlert className="w-4 h-4 mr-1" />
                  Harmful
                </TabsTrigger>
              </TabsList>

              <TabsContent value={activeTab} className="mt-6">
                {loading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <Card key={i}>
                        <CardHeader>
                          <Skeleton className="h-6 w-48 bg-muted" />
                        </CardHeader>
                        <CardContent>
                          <Skeleton className="h-20 w-full bg-muted" />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : filteredMessages.length === 0 ? (
                  <div className="text-center py-12">
                    <Shield className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Messages</h3>
                    <p className="text-muted-foreground mb-4">
                      {autoGenerate 
                        ? 'Messages will appear automatically...' 
                        : 'Generate a message to start scanning'}
                    </p>
                    {!autoGenerate && (
                      <Button onClick={handleGenerateMessage} disabled={generating}>
                        <Plus className="w-4 h-4 mr-2" />
                        Generate Message
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredMessages.map(message => (
                      <MessageCard
                        key={message.id}
                        message={message}
                        onActionTaken={loadData}
                        compact
                      />
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {notification && (
        <ThreatNotification
          message={notification}
          onBlock={handleBlockFromNotification}
          onDismiss={() => setNotification(null)}
          autoHide
        />
      )}
    </div>
  );
}

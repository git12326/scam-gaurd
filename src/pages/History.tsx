import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Search, Shield, AlertTriangle, ShieldAlert, Filter } from 'lucide-react';
import { MessageCard } from '@/components/message/MessageCard';
import type { Message } from '@/types';
import { messagesApi } from '@/db/api';
import { Skeleton } from '@/components/ui/skeleton';
import { useDebounce } from '@/hooks/use-debounce';

export default function History() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const debouncedSearch = useDebounce(searchQuery, 300);

  useEffect(() => {
    loadMessages();
  }, []);

  useEffect(() => {
    if (debouncedSearch) {
      handleSearch();
    } else {
      loadMessages();
    }
  }, [debouncedSearch]);

  const loadMessages = async () => {
    setLoading(true);
    const data = await messagesApi.getAll(100);
    setMessages(data);
    setLoading(false);
  };

  const handleSearch = async () => {
    if (!debouncedSearch.trim()) {
      loadMessages();
      return;
    }
    setLoading(true);
    const data = await messagesApi.search(debouncedSearch);
    setMessages(data);
    setLoading(false);
  };

  const filteredMessages = messages.filter(msg => {
    if (activeTab === 'all') return true;
    return msg.classification === activeTab;
  });

  const stats = {
    all: messages.length,
    safe: messages.filter(m => m.classification === 'safe').length,
    suspicious: messages.filter(m => m.classification === 'suspicious').length,
    harmful: messages.filter(m => m.classification === 'harmful').length,
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Button variant="ghost" onClick={() => navigate('/')} className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <h1 className="text-4xl font-bold">Message History</h1>
            <p className="text-muted-foreground mt-2">
              View and search all scanned messages
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search messages by sender or content..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button variant="outline">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full xl:w-[500px] grid-cols-4">
                <TabsTrigger value="all">
                  All ({stats.all})
                </TabsTrigger>
                <TabsTrigger value="safe">
                  <Shield className="w-4 h-4 mr-1" />
                  Safe ({stats.safe})
                </TabsTrigger>
                <TabsTrigger value="suspicious">
                  <AlertTriangle className="w-4 h-4 mr-1" />
                  Suspicious ({stats.suspicious})
                </TabsTrigger>
                <TabsTrigger value="harmful">
                  <ShieldAlert className="w-4 h-4 mr-1" />
                  Harmful ({stats.harmful})
                </TabsTrigger>
              </TabsList>

              <TabsContent value={activeTab} className="mt-6">
                {loading ? (
                  <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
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
                    <h3 className="text-lg font-semibold mb-2">No Messages Found</h3>
                    <p className="text-muted-foreground">
                      {searchQuery
                        ? 'Try adjusting your search query'
                        : 'No messages in this category'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredMessages.map(message => (
                      <MessageCard
                        key={message.id}
                        message={message}
                        onActionTaken={loadMessages}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

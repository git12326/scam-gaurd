import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Save, Plus, X, Eye, Shield, Key } from 'lucide-react';
import type { Settings as SettingsType, SuspiciousKeyword } from '@/types';
import { settingsApi, keywordsApi } from '@/db/api';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export default function Settings() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [settings, setSettings] = useState<SettingsType | null>(null);
  const [keywords, setKeywords] = useState<SuspiciousKeyword[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newKeyword, setNewKeyword] = useState('');
  const [newKeywordWeight, setNewKeywordWeight] = useState(0.15);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [settingsData, keywordsData] = await Promise.all([
      settingsApi.get(),
      keywordsApi.getAll(),
    ]);
    setSettings(settingsData);
    setKeywords(keywordsData);
    setLoading(false);
  };

  const handleSaveSettings = async () => {
    if (!settings) return;
    
    setSaving(true);
    const success = await settingsApi.update({
      threat_threshold: settings.threat_threshold,
      auto_blur_enabled: settings.auto_blur_enabled,
      blur_intensity: settings.blur_intensity,
      virustotal_api_key: settings.virustotal_api_key,
    });

    if (success) {
      toast({
        title: 'Settings Saved',
        description: 'Your settings have been updated successfully.',
      });
    } else {
      toast({
        title: 'Error',
        description: 'Failed to save settings.',
        variant: 'destructive',
      });
    }
    setSaving(false);
  };

  const handleAddKeyword = async () => {
    if (!newKeyword.trim()) return;

    const created = await keywordsApi.create({
      keyword: newKeyword.trim(),
      weight: newKeywordWeight,
      enabled: true,
    });

    if (created) {
      setKeywords([...keywords, created]);
      setNewKeyword('');
      setNewKeywordWeight(0.15);
      setDialogOpen(false);
      toast({
        title: 'Keyword Added',
        description: `"${created.keyword}" has been added to the detection list.`,
      });
    } else {
      toast({
        title: 'Error',
        description: 'Failed to add keyword. It may already exist.',
        variant: 'destructive',
      });
    }
  };

  const handleToggleKeyword = async (id: string, enabled: boolean) => {
    const success = await keywordsApi.toggleEnabled(id, enabled);
    if (success) {
      setKeywords(keywords.map(kw => 
        kw.id === id ? { ...kw, enabled } : kw
      ));
      toast({
        title: enabled ? 'Keyword Enabled' : 'Keyword Disabled',
        description: 'Detection settings updated.',
      });
    }
  };

  const handleDeleteKeyword = async (id: string) => {
    const success = await keywordsApi.delete(id);
    if (success) {
      setKeywords(keywords.filter(kw => kw.id !== id));
      toast({
        title: 'Keyword Deleted',
        description: 'The keyword has been removed.',
      });
    }
  };

  const handleRemoveBlockedSender = async (sender: string) => {
    const success = await settingsApi.removeBlockedSender(sender);
    if (success) {
      if (settings) {
        setSettings({
          ...settings,
          blocked_senders: settings.blocked_senders.filter(s => s !== sender),
        });
      }
      toast({
        title: 'Sender Unblocked',
        description: `${sender} has been unblocked.`,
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
              <Skeleton className="h-20 w-full bg-muted" />
              <Skeleton className="h-20 w-full bg-muted" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto p-6">
          <div className="text-center py-12">
            <Shield className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-2xl font-bold mb-2">Settings Not Available</h2>
            <Button onClick={() => navigate('/')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Button variant="ghost" onClick={() => navigate('/')} className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <h1 className="text-4xl font-bold">Settings</h1>
            <p className="text-muted-foreground mt-2">
              Configure threat detection and scanning preferences
            </p>
          </div>
          <Button onClick={handleSaveSettings} disabled={saving}>
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Threat Detection</CardTitle>
              <CardDescription>
                Configure how messages are analyzed and classified
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="threshold">
                  Threat Threshold: {(settings.threat_threshold * 100).toFixed(0)}%
                </Label>
                <Slider
                  id="threshold"
                  min={0}
                  max={100}
                  step={5}
                  value={[settings.threat_threshold * 100]}
                  onValueChange={(value) =>
                    setSettings({ ...settings, threat_threshold: value[0] / 100 })
                  }
                />
                <p className="text-sm text-muted-foreground">
                  Messages with a threat score above this threshold will be flagged
                </p>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="auto-blur">Automatic Text Blurring</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically blur suspicious phrases in messages
                  </p>
                </div>
                <Switch
                  id="auto-blur"
                  checked={settings.auto_blur_enabled}
                  onCheckedChange={(checked) =>
                    setSettings({ ...settings, auto_blur_enabled: checked })
                  }
                />
              </div>

              {settings.auto_blur_enabled && (
                <div className="space-y-2">
                  <Label htmlFor="blur-intensity">
                    <Eye className="w-4 h-4 inline mr-2" />
                    Blur Intensity: {settings.blur_intensity}
                  </Label>
                  <Slider
                    id="blur-intensity"
                    min={1}
                    max={10}
                    step={1}
                    value={[settings.blur_intensity]}
                    onValueChange={(value) =>
                      setSettings({ ...settings, blur_intensity: value[0] })
                    }
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>VirusTotal Integration</CardTitle>
              <CardDescription>
                Configure VirusTotal API for enhanced threat detection
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="api-key">
                  <Key className="w-4 h-4 inline mr-2" />
                  API Key
                </Label>
                <Input
                  id="api-key"
                  type="password"
                  placeholder="Enter your VirusTotal API key"
                  value={settings.virustotal_api_key || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, virustotal_api_key: e.target.value })
                  }
                />
                <p className="text-sm text-muted-foreground">
                  Get your API key from{' '}
                  <a
                    href="https://www.virustotal.com/gui/my-apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    VirusTotal
                  </a>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Suspicious Keywords</CardTitle>
                <CardDescription>
                  Manage keywords used for threat detection
                </CardDescription>
              </div>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Keyword
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Suspicious Keyword</DialogTitle>
                    <DialogDescription>
                      Add a new keyword or phrase to detect in messages
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="keyword">Keyword or Phrase</Label>
                      <Input
                        id="keyword"
                        placeholder="e.g., urgent, click here"
                        value={newKeyword}
                        onChange={(e) => setNewKeyword(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="weight">
                        Weight: {(newKeywordWeight * 100).toFixed(0)}%
                      </Label>
                      <Slider
                        id="weight"
                        min={5}
                        max={50}
                        step={5}
                        value={[newKeywordWeight * 100]}
                        onValueChange={(value) => setNewKeywordWeight(value[0] / 100)}
                      />
                      <p className="text-sm text-muted-foreground">
                        How much this keyword contributes to the threat score
                      </p>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleAddKeyword}>Add Keyword</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {keywords.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No keywords configured
                </p>
              ) : (
                keywords.map((keyword) => (
                  <div
                    key={keyword.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <Switch
                        checked={keyword.enabled}
                        onCheckedChange={(checked) =>
                          handleToggleKeyword(keyword.id, checked)
                        }
                      />
                      <div className="flex-1">
                        <p className="font-medium">{keyword.keyword}</p>
                        <p className="text-sm text-muted-foreground">
                          Weight: {(keyword.weight * 100).toFixed(0)}%
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteKeyword(keyword.id)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Blocked Senders</CardTitle>
            <CardDescription>
              Manage senders that have been blocked
            </CardDescription>
          </CardHeader>
          <CardContent>
            {settings.blocked_senders.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No blocked senders
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {settings.blocked_senders.map((sender) => (
                  <Badge key={sender} variant="destructive" className="text-sm">
                    {sender}
                    <button
                      type="button"
                      onClick={() => handleRemoveBlockedSender(sender)}
                      className="ml-2 hover:text-destructive-foreground/80"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, Shield, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import type { Attachment } from '@/types';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface ImageViewerProps {
  attachment: Attachment;
  className?: string;
}

export function ImageViewer({ attachment, className }: ImageViewerProps) {
  const { toast } = useToast();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isBlurred, setIsBlurred] = useState(!attachment.isSafe);

  const isImage = attachment.imageUrl && 
    (attachment.fileType === '.jpg' || 
     attachment.fileType === '.jpeg' || 
     attachment.fileType === '.png' || 
     attachment.fileType === '.gif' || 
     attachment.fileType === '.webp');

  const handleDownload = async () => {
    if (!attachment.isSafe) {
      toast({
        title: 'Download Blocked',
        description: 'This file has been flagged as potentially unsafe.',
        variant: 'destructive',
      });
      return;
    }

    if (attachment.imageUrl) {
      try {
        const response = await fetch(attachment.imageUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = attachment.filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        toast({
          title: 'Download Started',
          description: `Downloading ${attachment.filename}`,
        });
      } catch (error) {
        console.error('Download error:', error);
        toast({
          title: 'Download Failed',
          description: 'Failed to download the image.',
          variant: 'destructive',
        });
      }
    }
  };

  if (!isImage) {
    return null;
  }

  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardContent className="p-0">
        <div className="relative">
          <div className="absolute top-2 left-2 z-10 flex gap-2">
            <Badge
              className={cn(
                'shadow-lg',
                attachment.isSafe
                  ? 'bg-success text-success-foreground hover:bg-success/90'
                  : 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
              )}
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
          </div>

          {!attachment.isSafe && (
            <div className="absolute top-2 right-2 z-10">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setIsBlurred(!isBlurred)}
                className="shadow-lg"
              >
                {isBlurred ? (
                  <>
                    <Eye className="w-4 h-4 mr-2" />
                    Reveal
                  </>
                ) : (
                  <>
                    <EyeOff className="w-4 h-4 mr-2" />
                    Hide
                  </>
                )}
              </Button>
            </div>
          )}

          <div className="relative bg-muted">
            {!imageLoaded && !imageError && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            )}
            
            {imageError ? (
              <div className="flex items-center justify-center h-64 text-muted-foreground">
                <div className="text-center">
                  <AlertTriangle className="w-12 h-12 mx-auto mb-2" />
                  <p>Failed to load image</p>
                </div>
              </div>
            ) : (
              <img
                src={attachment.imageUrl}
                alt={attachment.filename}
                className={cn(
                  'w-full h-auto max-h-96 object-contain transition-all duration-300',
                  isBlurred && 'blur-lg scale-105',
                  !imageLoaded && 'opacity-0'
                )}
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageError(true)}
              />
            )}
          </div>

          {isBlurred && !imageError && (
            <div className="absolute inset-0 flex items-center justify-center bg-destructive/10 backdrop-blur-sm">
              <div className="text-center p-6">
                <AlertTriangle className="w-16 h-16 mx-auto mb-4 text-destructive" />
                <h3 className="text-lg font-semibold mb-2">Suspicious Image</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  This image has been flagged as potentially unsafe
                </p>
                <Button
                  variant="outline"
                  onClick={() => setIsBlurred(false)}
                >
                  <Eye className="w-4 h-4 mr-2" />
                  View Anyway
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t">
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{attachment.filename}</p>
              <p className="text-sm text-muted-foreground">
                {attachment.fileType} • {(attachment.fileSize / 1024).toFixed(2)} KB
              </p>
              {attachment.hash && (
                <p className="text-xs text-muted-foreground font-mono mt-1">
                  Hash: {attachment.hash.substring(0, 16)}...
                </p>
              )}
            </div>
            <Button
              variant={attachment.isSafe ? 'default' : 'outline'}
              size="sm"
              onClick={handleDownload}
              disabled={!attachment.isSafe}
              className="ml-4"
            >
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

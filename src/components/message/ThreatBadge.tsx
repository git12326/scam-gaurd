import { Shield, AlertTriangle, ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface ThreatBadgeProps {
  classification: 'safe' | 'suspicious' | 'harmful';
  className?: string;
}

export function ThreatBadge({ classification, className }: ThreatBadgeProps) {
  const config = {
    safe: {
      icon: Shield,
      label: 'Safe',
      variant: 'default' as const,
      className: 'bg-success text-success-foreground hover:bg-success/90',
    },
    suspicious: {
      icon: AlertTriangle,
      label: 'Suspicious',
      variant: 'default' as const,
      className: 'bg-warning text-warning-foreground hover:bg-warning/90',
    },
    harmful: {
      icon: ShieldAlert,
      label: 'Harmful',
      variant: 'destructive' as const,
      className: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
    },
  };

  const { icon: Icon, label, className: badgeClassName } = config[classification];

  return (
    <Badge className={cn(badgeClassName, className)}>
      <Icon className="w-3 h-3 mr-1" />
      {label}
    </Badge>
  );
}

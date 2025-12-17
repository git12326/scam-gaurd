export interface Option {
  label: string;
  value: string;
  icon?: React.ComponentType<{ className?: string }>;
  withCount?: boolean;
}

export interface BlurredPhrase {
  phrase: string;
  startIndex: number;
  endIndex: number;
  isRevealed: boolean;
}

export interface Attachment {
  filename: string;
  fileType: string;
  fileSize: number;
  hash?: string;
  imageUrl?: string;
  isSafe?: boolean;
}

export interface VirusTotalResult {
  malicious: number;
  suspicious: number;
  harmless: number;
  undetected: number;
  engines: string[];
  scanDate: string;
}

export interface Message {
  id: string;
  sender: string;
  content: string;
  attachments: Attachment[];
  classification: 'safe' | 'suspicious' | 'harmful';
  threat_score: number;
  blurred_phrases: BlurredPhrase[];
  action_taken: 'blocked' | 'allowed' | null;
  virustotal_results?: VirusTotalResult;
  keyword_matches: string[];
  timestamp: string;
  created_at: string;
}

export interface Settings {
  id: string;
  threat_threshold: number;
  auto_blur_enabled: boolean;
  blur_intensity: number;
  virustotal_api_key: string | null;
  blocked_senders: string[];
  updated_at: string;
}

export interface SuspiciousKeyword {
  id: string;
  keyword: string;
  weight: number;
  enabled: boolean;
  created_at: string;
}

export interface ThreatAnalysisResult {
  classification: 'safe' | 'suspicious' | 'harmful';
  threatScore: number;
  keywordMatches: string[];
  blurredPhrases: BlurredPhrase[];
  virusTotalResult?: VirusTotalResult;
}

export interface MessageStats {
  totalScanned: number;
  threatsDetected: number;
  actionsBlocked: number;
  phrasesBlurred: number;
  safeMessages: number;
  suspiciousMessages: number;
  harmfulMessages: number;
}

import type { ThreatAnalysisResult, BlurredPhrase, Attachment, SuspiciousKeyword, VirusTotalResult } from '@/types';
import { keywordsApi } from '@/db/api';
import { analyzeFile, scanUrlWithVirusTotal } from './virusTotal';

export async function analyzeThreat(
  content: string,
  attachments: Attachment[] = [],
  urls: string[] = []
): Promise<ThreatAnalysisResult> {
  const keywords = await keywordsApi.getEnabled();
  
  const keywordResult = analyzeKeywords(content, keywords);
  const fileResult = analyzeFiles(attachments);
  const virusTotalResult = await analyzeWithVirusTotal(attachments, urls);

  let totalScore = keywordResult.score + fileResult.score;
  
  if (virusTotalResult) {
    const vtScore = calculateVirusTotalScore(virusTotalResult);
    totalScore += vtScore;
  }

  totalScore = Math.min(totalScore, 1);

  const classification = classifyThreat(totalScore);

  return {
    classification,
    threatScore: totalScore,
    keywordMatches: keywordResult.matches,
    blurredPhrases: keywordResult.blurredPhrases,
    virusTotalResult,
  };
}

function analyzeKeywords(content: string, keywords: SuspiciousKeyword[]): {
  score: number;
  matches: string[];
  blurredPhrases: BlurredPhrase[];
} {
  let score = 0;
  const matches: string[] = [];
  const blurredPhrases: BlurredPhrase[] = [];
  const contentLower = content.toLowerCase();

  for (const kw of keywords) {
    const keywordLower = kw.keyword.toLowerCase();
    let startIndex = 0;

    while (true) {
      const index = contentLower.indexOf(keywordLower, startIndex);
      if (index === -1) break;

      if (!matches.includes(kw.keyword)) {
        matches.push(kw.keyword);
        score += kw.weight;
      }

      blurredPhrases.push({
        phrase: content.substring(index, index + kw.keyword.length),
        startIndex: index,
        endIndex: index + kw.keyword.length,
        isRevealed: false,
      });

      startIndex = index + kw.keyword.length;
    }
  }

  return { score, matches, blurredPhrases };
}

function analyzeFiles(attachments: Attachment[]): { score: number } {
  let score = 0;
  const dangerousExtensions = ['.exe', '.apk', '.bat', '.cmd', '.scr', '.vbs', '.js', '.jar', '.msi'];

  for (const attachment of attachments) {
    const ext = attachment.fileType.toLowerCase();
    if (dangerousExtensions.includes(ext)) {
      score += 0.3;
    }

    if (attachment.fileSize > 50 * 1024 * 1024) {
      score += 0.1;
    }
  }

  return { score: Math.min(score, 0.5) };
}

async function analyzeWithVirusTotal(
  attachments: Attachment[],
  urls: string[]
): Promise<VirusTotalResult | undefined> {
  let combinedResult: VirusTotalResult | undefined;

  for (const attachment of attachments) {
    if (attachment.hash) {
      const result = await analyzeFile(attachment.hash);
      if (result) {
        combinedResult = mergeVirusTotalResults(combinedResult, result);
      }
    }
  }

  for (const url of urls) {
    const result = await scanUrlWithVirusTotal(url);
    if (result) {
      combinedResult = mergeVirusTotalResults(combinedResult, result);
    }
  }

  return combinedResult;
}

function mergeVirusTotalResults(
  existing: VirusTotalResult | undefined,
  newResult: VirusTotalResult
): VirusTotalResult {
  if (!existing) return newResult;

  return {
    malicious: existing.malicious + newResult.malicious,
    suspicious: existing.suspicious + newResult.suspicious,
    harmless: existing.harmless + newResult.harmless,
    undetected: existing.undetected + newResult.undetected,
    engines: [...new Set([...existing.engines, ...newResult.engines])],
    scanDate: newResult.scanDate,
  };
}

function calculateVirusTotalScore(result: VirusTotalResult): number {
  const total = result.malicious + result.suspicious + result.harmless + result.undetected;
  if (total === 0) return 0;

  const maliciousRatio = result.malicious / total;
  const suspiciousRatio = result.suspicious / total;

  return maliciousRatio * 0.4 + suspiciousRatio * 0.2;
}

function classifyThreat(score: number): 'safe' | 'suspicious' | 'harmful' {
  if (score >= 0.6) return 'harmful';
  if (score >= 0.3) return 'suspicious';
  return 'safe';
}

export function extractUrls(text: string): string[] {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const matches = text.match(urlRegex);
  return matches || [];
}

export function calculateHash(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const arrayBuffer = e.target?.result as ArrayBuffer;
        const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        resolve(hashHex);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

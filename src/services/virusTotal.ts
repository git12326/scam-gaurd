import type { VirusTotalResult } from '@/types';
import { settingsApi } from '@/db/api';

const VIRUSTOTAL_API_BASE = 'https://www.virustotal.com/api/v3';

async function getApiKey(): Promise<string | null> {
  const settings = await settingsApi.get();
  return settings?.virustotal_api_key || null;
}

export async function analyzeFile(fileHash: string): Promise<VirusTotalResult | null> {
  const apiKey = await getApiKey();
  if (!apiKey) {
    console.warn('VirusTotal API key not configured');
    return null;
  }

  try {
    const response = await fetch(`${VIRUSTOTAL_API_BASE}/files/${fileHash}`, {
      headers: {
        'x-apikey': apiKey,
      },
    });

    if (!response.ok) {
      if (response.status === 404) {
        console.log('File not found in VirusTotal database');
        return null;
      }
      throw new Error(`VirusTotal API error: ${response.status}`);
    }

    const data = await response.json();
    return parseVirusTotalResponse(data);
  } catch (error) {
    console.error('Error analyzing file with VirusTotal:', error);
    return null;
  }
}

export async function scanUrlWithVirusTotal(url: string): Promise<VirusTotalResult | null> {
  const apiKey = await getApiKey();
  if (!apiKey) {
    console.warn('VirusTotal API key not configured');
    return null;
  }

  try {
    const formData = new FormData();
    formData.append('url', url);

    const response = await fetch(`${VIRUSTOTAL_API_BASE}/urls`, {
      method: 'POST',
      headers: {
        'x-apikey': apiKey,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`VirusTotal API error: ${response.status}`);
    }

    const data = await response.json();
    const analysisId = data.data.id;

    await new Promise(resolve => setTimeout(resolve, 2000));

    const analysisResponse = await fetch(`${VIRUSTOTAL_API_BASE}/analyses/${analysisId}`, {
      headers: {
        'x-apikey': apiKey,
      },
    });

    if (!analysisResponse.ok) {
      throw new Error(`VirusTotal analysis error: ${analysisResponse.status}`);
    }

    const analysisData = await analysisResponse.json();
    return parseVirusTotalResponse(analysisData);
  } catch (error) {
    console.error('Error scanning URL with VirusTotal:', error);
    return null;
  }
}

function parseVirusTotalResponse(data: any): VirusTotalResult {
  const stats = data.data?.attributes?.last_analysis_stats || {};
  const results = data.data?.attributes?.last_analysis_results || {};

  const maliciousEngines: string[] = [];
  for (const [engine, result] of Object.entries(results)) {
    if ((result as any).category === 'malicious') {
      maliciousEngines.push(engine);
    }
  }

  return {
    malicious: stats.malicious || 0,
    suspicious: stats.suspicious || 0,
    harmless: stats.harmless || 0,
    undetected: stats.undetected || 0,
    engines: maliciousEngines,
    scanDate: data.data?.attributes?.last_analysis_date 
      ? new Date(data.data.attributes.last_analysis_date * 1000).toISOString()
      : new Date().toISOString(),
  };
}

export function getMockVirusTotalResult(isMalicious = false): VirusTotalResult {
  if (isMalicious) {
    return {
      malicious: 15,
      suspicious: 3,
      harmless: 45,
      undetected: 7,
      engines: ['Kaspersky', 'McAfee', 'Norton', 'Avast', 'AVG'],
      scanDate: new Date().toISOString(),
    };
  }

  return {
    malicious: 0,
    suspicious: 0,
    harmless: 65,
    undetected: 5,
    engines: [],
    scanDate: new Date().toISOString(),
  };
}

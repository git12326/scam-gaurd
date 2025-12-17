import { useState } from 'react';
import type { BlurredPhrase } from '@/types';
import { BlurredText } from './BlurredText';

interface MessageContentProps {
  content: string;
  blurredPhrases: BlurredPhrase[];
  onPhrasesUpdate?: (phrases: BlurredPhrase[]) => void;
}

export function MessageContent({ content, blurredPhrases, onPhrasesUpdate }: MessageContentProps) {
  const [phrases, setPhrases] = useState<BlurredPhrase[]>(blurredPhrases);

  const togglePhrase = (index: number) => {
    const updated = phrases.map((phrase, i) =>
      i === index ? { ...phrase, isRevealed: !phrase.isRevealed } : phrase
    );
    setPhrases(updated);
    onPhrasesUpdate?.(updated);
  };

  if (phrases.length === 0) {
    return <p className="text-foreground whitespace-pre-wrap">{content}</p>;
  }

  const sortedPhrases = [...phrases].sort((a, b) => a.startIndex - b.startIndex);
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;

  for (let i = 0; i < sortedPhrases.length; i++) {
    const phrase = sortedPhrases[i];

    if (phrase.startIndex > lastIndex) {
      parts.push(
        <span key={`text-${lastIndex}`}>
          {content.substring(lastIndex, phrase.startIndex)}
        </span>
      );
    }

    const phraseIndex = phrases.findIndex(
      p => p.startIndex === phrase.startIndex && p.endIndex === phrase.endIndex
    );

    parts.push(
      <BlurredText
        key={`blur-${phrase.startIndex}`}
        text={phrase.phrase}
        isBlurred={!phrase.isRevealed}
        onToggle={() => togglePhrase(phraseIndex)}
      />
    );

    lastIndex = phrase.endIndex;
  }

  if (lastIndex < content.length) {
    parts.push(
      <span key={`text-${lastIndex}`}>
        {content.substring(lastIndex)}
      </span>
    );
  }

  return <p className="text-foreground whitespace-pre-wrap">{parts}</p>;
}

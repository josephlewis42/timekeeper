import React, { useCallback, useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TimeCardCard } from '@/components/TimeCardCard';

export interface TimeCard {
  title: string;
  description: string;
  duration: number;
}

interface MarkdownEditorProps {
  initialValue: string;
  onChange?: (value: string) => void;
  onCardsChange?: (cards: TimeCard[]) => void;
}

const parseDurationSeconds = (duration: string): number => {
  const regex = /(\d+)(h|m|s)/g;
  let match; 
  let seconds = 0;

  while ((match = regex.exec(duration)) !== null) {
    const amount = Number(match[1]);
    const unit = match[2];

    if (unit === 'h') seconds += amount * 3600;
    if (unit === 'm') seconds += amount * 60;
    if (unit === 's') seconds += amount;
  }

  return seconds;
};

const parseTimeCards = (markdown: string): TimeCard[] => {
  const lines = markdown.split(/\r?\n/);
  const cards: TimeCard[] = [];
  let current: TimeCard | null = null;

  const headingRegex = /^#\s*(.*?)\s*-\s*([0-9hms]+)$/i;

  for (const line of lines) {
    const headingMatch = line.match(headingRegex);

    if (headingMatch) {
      if (current) {
        cards.push(current);
      }

      const rawTitle = headingMatch[1].trim();
      const rawDuration = headingMatch[2].trim();

      current = {
        title: rawTitle,
        description: '',
        duration: parseDurationSeconds(rawDuration),
      };
      continue;
    }

    if (current) {
      if (current.description.length > 0 || line.trim().length > 0) {
        current.description += (current.description.length ? '\n' : '') + line;
      }
    }
  }

  if (current) {
    cards.push(current);
  }

  return cards;
};

export const MarkdownEditor: React.FC<MarkdownEditorProps> = ({
  initialValue,
  onChange,
  onCardsChange,
}) => {
  const [value, setValue] = useState(initialValue);

  const emitCards = React.useCallback((markdownValue: string) => {
    if (onCardsChange) {
      onCardsChange(parseTimeCards(markdownValue));
    }
  }, [onCardsChange]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setValue(newValue);

    onChange?.(newValue);
    emitCards(newValue);
  };

  useEffect(() => {
    emitCards(value);
  }, [value]);

  const cards = parseTimeCards(value);

  return (
    <div className="w-full">
      <Tabs defaultValue="edit" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="edit">Edit</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>
        <TabsContent value="edit" className="mt-4">
          <Textarea
            value={value}
            onChange={handleChange}
            placeholder="Enter your markdown here..."
            className="min-h-[300px] font-mono"
          />
        </TabsContent>
        <TabsContent value="preview" className="mt-4">
          <div className="grid gap-3">
            {cards.length > 0 ? (
              cards.map((card, index) => (
                <TimeCardCard key={`${card.title}-${index}`} card={card} />
              ))
            ) : (
              <div className="rounded border border-dashed border-neutral-300 p-4 text-sm text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
                No time cards parsed yet.
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
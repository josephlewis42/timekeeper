import React from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { TimeCard } from '@/lib/types';
import { Duration } from './Duration';

const formatDuration = (seconds: number): string => {
  let remaining = seconds;
  const hours = Math.floor(remaining / 3600);
  remaining %= 3600;
  const minutes = Math.floor(remaining / 60);
  remaining %= 60;
  const secs = remaining;

  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours.toString().padStart(2, '0')}h`);
  if (minutes > 0) parts.push(`${minutes.toString().padStart(2, '0')}m`);
  if (secs > 0 || parts.length === 0) parts.push(`${secs.toString().padStart(2, '0')}s`);

  return parts.join(' ');
};

interface TimeCardCardProps {
  card: TimeCard;
}

export const TimeCardCard: React.FC<TimeCardCardProps> = ({ card }) => (
    <Card>
        <CardHeader>
            <CardTitle className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">{card.title}</CardTitle>
            <CardAction className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
              <Duration durationSeconds={card.duration} />
            </CardAction>
        </CardHeader>
        <CardContent>
                <ReactMarkdown>{card.description}</ReactMarkdown>
        </CardContent>
    </Card>
);

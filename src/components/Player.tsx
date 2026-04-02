import React, { useEffect, useMemo, useRef, useState } from 'react';
import { TimeCardDeck } from '@/lib/types';
import { TimeCardCard } from './TimeCardCard';

interface PlayerProps {
  deck: TimeCardDeck;
}

const formatSeconds = (seconds: number): string => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  return [hrs, mins, secs].map((n) => n.toString().padStart(2, '0')).join(':');
};

export const Player: React.FC<PlayerProps> = ({ deck }) => {
  const [elapsed, setElapsed] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const totalDuration = useMemo(
    () => deck.cards.reduce((sum, card) => sum + card.duration, 0),
    [deck.cards]
  );

  const currentCardIndex = useMemo(() => {
    let remaining = elapsed;
    for (let i = 0; i < deck.cards.length; i += 1) {
      const card = deck.cards[i];
      if (remaining < card.duration) {
        return i;
      }
      remaining -= card.duration;
    }
    return Math.max(0, deck.cards.length - 1);
  }, [deck.cards, elapsed]);

  const cardElapsed = useMemo(() => {
    let remaining = elapsed;
    for (let i = 0; i < currentCardIndex; i += 1) {
      remaining -= deck.cards[i].duration;
    }
    return Math.min(remaining, deck.cards[currentCardIndex]?.duration ?? 0);
  }, [currentCardIndex, deck.cards, elapsed]);

  const activeCardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isPlaying) return;
    if (totalDuration <= 0) return;

    const timer = window.setInterval(() => {
      setElapsed((current) => {
        if (current >= totalDuration) {
          setIsPlaying(false);
          return totalDuration;
        }
        const next = current + 1;
        if (next >= totalDuration) {
          setIsPlaying(false);
          return totalDuration;
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isPlaying, totalDuration]);

  useEffect(() => {
    if (activeCardRef.current) {
      activeCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [currentCardIndex]);

  const setDeckElapsed = (newElapsed: number) => {
    setElapsed(Math.max(0, Math.min(newElapsed, totalDuration)));
    if (newElapsed >= totalDuration) {
      setIsPlaying(false);
    }
  };

  const gotoCard = (index: number) => {
    const clamped = Math.max(0, Math.min(index, deck.cards.length - 1));
    const offset = deck.cards.slice(0, clamped).reduce((sum, card) => sum + card.duration, 0);
    setDeckElapsed(offset);
  };

  const togglePlayPause = () => {
    if (elapsed >= totalDuration) {
      setElapsed(0);
    }
    setIsPlaying((v) => !v);
  };

  const skipBack = () => gotoCard(Math.max(0, currentCardIndex - 1));
  const skipForward = () => gotoCard(Math.min(deck.cards.length - 1, currentCardIndex + 1));
  const restart = () => {
    setElapsed(0);
    setIsPlaying(false);
  };

  if (deck.cards.length === 0) {
    return <div className="rounded border border-dashed border-neutral-300 p-4 text-sm text-neutral-500">No cards in deck to play.</div>;
  }

  const currentCard = deck.cards[currentCardIndex];

  return (
    <div className="space-y-4 rounded-lg border border-neutral-200 p-4 shadow-sm dark:border-neutral-700 dark:bg-neutral-900">
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={restart} className="rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100 dark:border-neutral-700">
          Restart
        </button>
        <button onClick={skipBack} className="rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100 dark:border-neutral-700">
          Back
        </button>
        <button onClick={togglePlayPause} className="rounded bg-blue-600 px-3 py-1 text-sm font-semibold text-white hover:bg-blue-700">
          {isPlaying ? 'Pause' : 'Play'}
        </button>
        <button onClick={skipForward} className="rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100 dark:border-neutral-700">
          Forward
        </button>
        <div className="ml-auto text-sm text-neutral-600 dark:text-neutral-300">
          {formatSeconds(elapsed)} / {formatSeconds(totalDuration)}
        </div>
      </div>

      <div className="space-y-2">
        <input
          type="range"
          min={0}
          max={totalDuration}
          value={elapsed}
          onChange={(event) => setDeckElapsed(Number(event.target.value))}
          className="w-full"
        />
        <div className="text-xs text-neutral-500 dark:text-neutral-400">
          Card {currentCardIndex + 1}/{deck.cards.length} • {currentCard.title} • {formatSeconds(cardElapsed)}/{formatSeconds(currentCard.duration)}
        </div>
      </div>

      <div className="h-64 overflow-y-auto rounded border border-neutral-200 p-2 dark:border-neutral-700">
        {deck.cards.map((card, index) => {
          return (
            <TimeCardCard key={`${card.title}-${index}`} card={card} />
          );
        })}
      </div>
    </div>
  );
};

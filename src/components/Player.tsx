import React, { useEffect, useMemo, useRef, useState } from 'react';
import { TimeCardDeck } from '@/lib/types';
import { TimeCardCard } from './TimeCardCard';
import { Play, Pause, SkipForward, SkipBack } from 'lucide-react';
import { Duration } from './Duration';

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
      activeCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

  if (deck.cards.length === 0) {
    return <div className="rounded border border-dashed border-neutral-300 p-4 text-sm text-neutral-500">No cards in deck to play.</div>;
  }

  const currentCard = deck.cards[currentCardIndex];

  return (
    <div className="flex flex-col">
      {/* Progress Numeric Value */}
      <div className="grow overflow-y-auto rounded border border-neutral-200 p-2 dark:border-neutral-700">
          {deck.cards.map((card, index) => {
              const active = index === currentCardIndex;

              if (active) {
                  return <div ref={activeCardRef} key={`${card.title}-${index}`}><TimeCardCard  card={card} /></div>;
              }

              return (
                  <TimeCardCard key={`${card.title}-${index}`} card={card} />
              );
          })}

          <div style={{ height: '100%' }} />
      </div>


      <div className="space-y-0">
        <div className="flex h-5 w-full overflow-hidden border border-neutral-300 dark:border-neutral-700">
          {deck.cards.map((card, index) => {
            const width = totalDuration > 0 ? (card.duration / totalDuration) * 100 : 0;
            const active = index === currentCardIndex;

            return (
              <button
                key={`${card.title}-${index}`}
                type="button"
                onClick={() => gotoCard(index)}
                className={`relative flex items-center text-xs font-medium text-neutral-700 hover:text-neutral-900 dark:text-neutral-200 dark:hover:text-white ${active ? 'bg-blue-100 dark:bg-blue-900/30 border-blue-500' : 'bg-neutral-100 dark:bg-neutral-800'} border-r border-neutral-200 dark:border-neutral-700`}
                style={{
                  width: `${width}%`,
                  minWidth: '50px',
                }}
              >
                <span className="max-w-full overflow-hidden text-ellipsis whitespace-nowrap px-2">
                  {card.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Play Bar */}
        <input
          type="range"
          min={0}
          max={totalDuration}
          value={elapsed}
          onChange={(event) => setDeckElapsed(Number(event.target.value))}
          className="w-full"
        />
        {/* Play Buttons */}
        <div className="flex">
          <div className="ml-auto text-sm text-neutral-600 dark:text-neutral-300">
            <Duration durationSeconds={elapsed} />
          </div>

          <div className="grow">
            <div className="flex justify-center gap-2">
              <button onClick={skipBack} className="rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100 dark:border-neutral-700">
                <SkipBack />
              </button>
              <button onClick={togglePlayPause} className="rounded border border-blue-500 px-3 py-1 text-sm font-semibold text-blue-600 hover:bg-neutral-100">
                {isPlaying ? <Pause /> : <Play />}
              </button>
              <button onClick={skipForward} className="rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100 dark:border-neutral-700">
                <SkipForward />
              </button>
            </div>
          </div>

          <div className="ml-auto text-sm text-neutral-600 dark:text-neutral-300">
            <Duration durationSeconds={totalDuration} />
          </div>
        </div>
      </div>

    </div>
  );
};

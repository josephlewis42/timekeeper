'use client';

import { MarkdownEditor } from "@/components/MarkdownEditor";
import { TimeCardCard } from "@/components/TimeCardCard";
import { TimeCardDeck } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEffect, useRef, useState } from "react";

import {gzip, ungzip} from 'pako';

const DEFAULT_DECK = new TimeCardDeck('Default Deck', '# Card 1 - 1m\n\nFoo\n\n# Card 2 - 1m\n\nBar');

const deckFromJson = (json: string): TimeCardDeck => {
  const parsed = JSON.parse(json) as { name: string; cardMarkdown: string };
  return new TimeCardDeck(parsed.name, parsed.cardMarkdown);
};

const deckFromParam = (param: string | null): TimeCardDeck | null => {
  if (!param) return null;

  try {
    const normalized = param.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
    const decoded = atob(padded);
    const bytes = new Uint8Array(decoded.length);

    for (let i = 0; i < decoded.length; i++) {
      bytes[i] = decoded.charCodeAt(i);
    }

    const decompressed = ungzip(bytes, { to: 'string' });
    return deckFromJson(decompressed);
  } catch (error) {
    console.warn('Invalid deck URL param', error);
    return null;
  }
};

const deckToParam = (deck: TimeCardDeck): string => {
  const payload = JSON.stringify({ name: deck.name, cardMarkdown: deck.cardMarkdown });
  const compressed = gzip(payload);

  let binary = '';
  for (let i = 0; i < compressed.length; i++) {
    binary += String.fromCharCode(compressed[i]);
  }

  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=*$/, '');
};

const getInitialDeck = (): TimeCardDeck => {
  if (typeof window === 'undefined') return DEFAULT_DECK;

  const params = new URLSearchParams(window.location.search);
  const deckParam = params.get('deck');
  const maybeDeck = deckFromParam(deckParam);
  return maybeDeck ?? DEFAULT_DECK;
};

export default function Home() {
  const [deck, setDeck] = useState<TimeCardDeck>(getInitialDeck);
  const isHydrated = useRef(false);

  useEffect(() => {
    isHydrated.current = true;
  }, []);

  useEffect(() => {
    if (!isHydrated.current) return;

    const params = new URLSearchParams(window.location.search);
    params.set('deck', deckToParam(deck));
    window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}`);
  }, [deck]);

  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">

        <div className="w-full">
          <Tabs defaultValue="edit" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="edit">Edit</TabsTrigger>
              <TabsTrigger value="preview">Play</TabsTrigger>
            </TabsList>
            <TabsContent value="edit" className="mt-4">
              <MarkdownEditor
                deck={deck}
                onDeckChange={setDeck}
              />
            </TabsContent>
            <TabsContent value="preview" className="mt-4">
              <div className="grid gap-3">
                {deck.cards.length > 0 ? (
                  deck.cards.map((card, index) => (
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
      </main>
    </div>
  );
}

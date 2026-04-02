'use client';

import { MarkdownEditor } from "@/components/MarkdownEditor";
import { TimeCardCard } from "@/components/TimeCardCard";
import { TimeCardDeck, TimeCard } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";

export default function Home() {
  const [deck, setDeck] = useState<TimeCardDeck>(
    new TimeCardDeck('Default Deck', '# Card 1 - 1m\n\nFoo\n\n# Card 2 - 1m\n\nBar')
  );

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

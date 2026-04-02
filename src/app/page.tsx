'use client';

import { MarkdownEditor, TimeCard } from "@/components/MarkdownEditor";
import { TimeCardCard } from "@/components/TimeCardCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";

export default function Home() {
  const [cards, setCards] = useState<TimeCard[]>([]);

  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">

        <div className="w-full">
          <Tabs defaultValue="edit" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="edit">Edit</TabsTrigger>
              <TabsTrigger value="preview">Preview</TabsTrigger>
            </TabsList>
            <TabsContent value="edit" className="mt-4">
              <MarkdownEditor
                initialValue={cards}
                onCardsChange={setCards}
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


      </main>
    </div>
  );
}

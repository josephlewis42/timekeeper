'use client';

import { MarkdownEditor, TimeCard } from "@/components/MarkdownEditor";
import { TimeCardCard } from "@/components/TimeCardCard";
import { useState } from "react";

export default function Home() {
  const [markdown, setMarkdown] = useState('# Card 1 - 5m30s\n\nCard 1 body\n\n# Card 2 - 3h0m30s\n\nCard 2 body');
  const [cards, setCards] = useState<TimeCard[]>([]);

  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">

        <MarkdownEditor
          initialValue={markdown}
          onChange={setMarkdown}
          onCardsChange={setCards}
        />

      </main>
    </div>
  );
}

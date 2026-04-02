import React, { useEffect, useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { TimeCardDeck } from '@/lib/types';

interface MarkdownEditorProps {
    deck: TimeCardDeck;
    onDeckChange?: (deck: TimeCardDeck) => void;
}

export const MarkdownEditor: React.FC<MarkdownEditorProps> = ({
    deck,
    onDeckChange,
}) => {
    const [title, setTitle] = useState(deck.name);
    const [content, setContent] = useState(deck.cardMarkdown);


    useEffect(() => {
        if (!onDeckChange) return;

        onDeckChange(new TimeCardDeck(title, content));
    }, [content, title, onDeckChange]);

    return (
        <div className="space-y-3">
            <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Deck title"
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            />

            <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Enter your markdown here..."
                className="min-h-[300px] font-mono"
            />
        </div>
    );
};
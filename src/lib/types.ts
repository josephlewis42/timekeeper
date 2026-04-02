export class TimeCardDeck {
    name: string;
    cards: TimeCard[];

    constructor(name: string, cards: TimeCard[] = []) {
        this.name = name;
        this.cards = cards;
    }

    toMarkdown(): string {
        return this.cards.map(card => card.toMarkdown()).join('\n\n');
    }
}

export class TimeCard {
  title: string;
  description: string;
  duration: number;

  constructor(title: string, description: string, duration: number) {
    this.title = title;
    this.description = description;
    this.duration = duration;
  }

  formatDuration(): string {
    let remaining = this.duration;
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
  }

  toMarkdown(): string {
    return `# ${this.title} - ${this.formatDuration()}\n\n${this.description}`;
  }
}

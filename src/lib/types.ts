export class TimeCardDeck {
    name: string;
    cardMarkdown: string;

    constructor(name: string, cardMarkdown: string = '') {
        this.name = name;
        this.cardMarkdown = cardMarkdown;
    }

    get cards(): TimeCard[] {
        const lines = this.cardMarkdown.split(/\r?\n/);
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

            current = new TimeCard(rawTitle, '', parseDurationSeconds(rawDuration));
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

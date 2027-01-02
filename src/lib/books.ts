import { ALICE_CHAPTERS } from "@/data/alice-chapters";

export type Chapter = {
  title: string;
  paragraphs: string[];
};

export type Book = {
  id: string;
  title: string;
  author: string;
  /** Cover colour used for the cover tile and the explainer backdrop. */
  color: string;
  chapters: Chapter[];
};

export type BookPage = {
  number: number;
  chapterIndex: number;
  chapterTitle: string;
  /** True on the first page of a chapter, where the chapter heading is printed. */
  showChapter: boolean;
  /** Paragraph-sized blocks of text printed on this page. */
  blocks: string[];
};

/** Separator used to join blocks into the text that is read aloud. */
export const BLOCK_SEPARATOR = "\n\n";

export const SAMPLE_BOOK: Book = {
  id: "sample-lantern",
  title: "The Lantern Keeper",
  author: "Sample Author",
  color: "#7a4a2e",
  chapters: [
    {
      title: "The Quiet Harbour",
      paragraphs: [
        "Before the town woke, Mara walked down to the harbour with a lantern that no longer needed oil. It glowed the way a memory glows, steady and a little warm, and it had done so since the winter her grandfather left it on the pier.",
        "The boats were still tied up. Their masts tapped against one another in the breeze, a sound so familiar that she only noticed it when it stopped. Today it had stopped, and the silence felt deliberate, as though the water were waiting to tell her something.",
        "She set the lantern on a barrel and sat down to listen. Gulls argued overhead. Somewhere behind her a shutter banged open, and a woman began to sing a song Mara did not know, though it seemed to know her.",
        "Her grandfather had once told her that harbours keep every conversation ever held beside them. You only need patience to hear the old ones. She had thought him poetic then. Now she suspected he had simply been meticulous about paying attention.",
      ],
    },
    {
      title: "The Ledger of Tides",
      paragraphs: [
        "In the back room of the chandlery hung a ledger bound in cracked leather. Every tide for sixty years was recorded in it, in handwriting that grew more ornate as the decades passed and then, abruptly, became plain again.",
        "Mara opened it on the counter and ran her finger down the columns. The numbers were ordinary, but the margins were not. Beside one entry a careful hand had written a single word: ephemeral. Beside another, a question: why do we return?",
        "The chandler, a thin man named Oswin, watched her over his spectacles. He did not speak at first. When he did, his voice was gentle and precise, the voice of someone who had rehearsed a difficult sentence for years and never found the right moment to say it.",
        "The lantern, he said, was not a light for the sea. It was a light for people who had forgotten the way home. Sailors followed the harbour lights. The lantern was for the ones left standing on the shore.",
      ],
    },
    {
      title: "A Language of Small Things",
      paragraphs: [
        "By summer Mara had begun to keep a ledger of her own. She wrote down what she noticed: the pattern of rain on the slate, the way the baker hummed when the bread rose, the particular stillness of the church bell just before it rang.",
        "Writing down small things made them feel less fleeting. It was an act of faith, she decided, a way of telling the future that the present had mattered. Nothing she recorded was extraordinary, and yet each line felt like a door left carefully ajar.",
        "On the last evening of the season she carried the lantern back to the pier. Its light lay on the water in a circle no wider than a table, and within that circle she could see her own reflection, older and calmer than she expected.",
        "She understood then what the ledger had been trying to say. Time does not disappear. It gathers in the margins, waiting for someone patient enough to read it, and then it lights the way for the next person who comes looking.",
      ],
    },
  ],
};

export const ALICE_BOOK: Book = {
  id: "alice-wonderland",
  title: "Alice's Adventures in Wonderland",
  author: "Lewis Carroll (1865) · public domain",
  color: "#2f5d8a",
  chapters: ALICE_CHAPTERS,
};

/** Books available in the reader. The first one opens by default. */
export const LIBRARY: Book[] = [ALICE_BOOK, SAMPLE_BOOK];

const SENTENCE_PATTERN =/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g;

/** Breaks one over-long paragraph into sentence-sized pieces that fit the budget. */
function splitLongParagraph(paragraph: string, budget: number): string[] {
  if (paragraph.length <= budget) return [paragraph];
  const sentences = paragraph.match(SENTENCE_PATTERN) ?? [paragraph];
  const pieces: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    if (current && (current + sentence).trim().length > budget) {
      pieces.push(current.trim());
      current = "";
    }
    current += sentence;
  }
  if (current.trim()) pieces.push(current.trim());
  return pieces;
}

/**
 * Splits a book into printed pages. Each chapter starts on a new page.
 * `budget` is roughly how many characters fit on one page at reading size.
 */
export function paginate(book: Book, budget = 760): BookPage[] {
  const pages: BookPage[] = [];
  book.chapters.forEach((chapter, chapterIndex) => {
    const chunks = chapter.paragraphs.flatMap((p) => splitLongParagraph(p, budget));
    let blocks: string[] = [];
    let length = 0;
    let first = true;
    const limit = () => (first ? budget - 160 : budget);

    const flush = () => {
      pages.push({
        number: 0,
        chapterIndex,
        chapterTitle: chapter.title,
        showChapter: first,
        blocks,
      });
      first = false;
      blocks = [];
      length = 0;
    };

    for (const chunk of chunks) {
      if (blocks.length > 0 && length + chunk.length > limit()) flush();
      blocks.push(chunk);
      length += chunk.length;
    }
    if (blocks.length > 0) flush();
  });
  return pages.map((page, i) => ({ ...page, number: i + 1 }));
}

/** Offset of each block inside the page text (blocks joined by BLOCK_SEPARATOR). */
export function blockOffsets(blocks: string[]): number[] {
  const offsets: number[] = [];
  let cursor = 0;
  blocks.forEach((block) => {
    offsets.push(cursor);
    cursor += block.length + BLOCK_SEPARATOR.length;
  });
  return offsets;
}

/**
 * Turns a plain-text file into a book. Lines beginning with "Chapter" or "Part"
 * start a new chapter; blank lines separate paragraphs.
 */
export function parseTextToBook(fileName: string, text: string): Book {
  const title = fileName.replace(/\.txt$/i, "").replace(/[_-]+/g, " ").trim() || "Untitled";
  const chapters: Chapter[] = [];
  let current: Chapter = { title: "Opening", paragraphs: [] };
  const paragraphs = text.replace(/\r/g, "").split(/\n\s*\n/);

  for (const raw of paragraphs) {
    const paragraph = raw.replace(/\s*\n\s*/g, " ").trim();
    if (!paragraph) continue;
    if (/^(chapter|part)\b/i.test(paragraph) && paragraph.length < 80) {
      if (current.paragraphs.length > 0) chapters.push(current);
      current = { title: paragraph, paragraphs: [] };
    } else {
      current.paragraphs.push(paragraph);
    }
  }
  if (current.paragraphs.length > 0) chapters.push(current);

  return {
    id: `imported-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
    title,
    author: "Imported",
    color: "#2e4a5c",
    chapters: chapters.length > 0 ? chapters : [{ title, paragraphs: [text.trim()] }],
  };
}

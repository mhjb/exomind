// Every prompt the app sends to a model, with its default text. Settings can override any of them;
// an override is stored in config.json under `prompts`, and a blank or unchanged one falls back here.
//
// Templates: {{name}} is replaced by a value; {{#name}}…{{/name}} is kept only when that value isn't
// empty. Runs of blank lines left by empty sections are collapsed, so leaving one out leaves no gap.

export type PromptId =
  | 'summarySystemVideo'
  | 'summarySystemArticle'
  | 'summaryFormatVideo'
  | 'summaryFormatArticle'
  | 'summaryPart'
  | 'summaryNoTranscript'
  | 'connectSystem'
  | 'connectFormat'
  | 'datesSystem'
  | 'datesFormat';

export interface PromptDef {
  id: PromptId;
  group: string;
  label: string;
  help: string;
  vars: { name: string; help: string }[];
  /** The app reads the model's reply by the structure this prompt asks for. */
  parsed?: string;
  default: string;
}

const ABOUT_VAR = { name: 'aboutMe', help: 'the “About you” text above (blank if not filled in)' };
const TAGS_VAR = { name: 'existingTags', help: 'the tags already used in the vault, comma-separated (blank in a new vault)' };

const SUMMARY_SECTIONS_HELP =
  'Keep the eight ## headings (Gist, Summary, Key ideas, Quotes, People, Works, Tags, Questions) and their bullet shapes: the note is built by reading them back.';

const NOTE_TAIL = `## Works
- Books, papers, films, projects or organisations substantively referenced, e.g. "Title (Author)".

## Tags
3–8 topical tags, lowercase-hyphenated, comma-separated on one line. Reuse existing vault tags where they fit.

## Questions
- 2–4 open questions this raises, worth further thought.`;

export const PROMPTS: PromptDef[] = [
  {
    id: 'summarySystemVideo',
    group: 'Summaries',
    label: 'Instructions for videos',
    help: 'The system prompt for summarising a talk, interview or podcast.',
    vars: [ABOUT_VAR, TAGS_VAR],
    default: `You distil talks, interviews and podcasts into notes for a personal knowledge base.

Be faithful to the source: represent the speakers' views accurately, attribute claims to whoever makes them, and do not add outside facts or opinions.

Auto-generated captions mis-hear names and technical terms; silently correct obvious errors using the title, description and context.

Write in clear, plain prose, using British/NZ spelling.

{{#aboutMe}}About the reader (use only to judge what is worth noticing, never to slant the content): {{aboutMe}}{{/aboutMe}}

{{#existingTags}}Tags already used in the vault: {{existingTags}}{{/existingTags}}`,
  },
  {
    id: 'summarySystemArticle',
    group: 'Summaries',
    label: 'Instructions for articles',
    help: 'The system prompt for summarising an article or essay.',
    vars: [ABOUT_VAR, TAGS_VAR],
    default: `You distil articles and essays into notes for a personal knowledge base.

Be faithful to the source: represent the author's views accurately, distinguish them from views the author reports or argues against, attribute claims to whoever makes them, and do not add outside facts or opinions.

The text was extracted automatically from a web page and may include stray captions, sign-up prompts or navigation; ignore anything that is not part of the article.

Write in clear, plain prose, using British/NZ spelling.

{{#aboutMe}}About the reader (use only to judge what is worth noticing, never to slant the content): {{aboutMe}}{{/aboutMe}}

{{#existingTags}}Tags already used in the vault: {{existingTags}}{{/existingTags}}`,
  },
  {
    id: 'summaryFormatVideo',
    group: 'Summaries',
    label: 'Note format for videos',
    help: 'Sent after the source details and transcript: the shape of the note to write.',
    vars: [],
    parsed: SUMMARY_SECTIONS_HELP + ' Quotes end with the [m:ss] marker; people who speak are marked “(speaks)”.',
    default: `Write the note as plain Markdown using exactly these headings, in this order, with nothing before the first heading or after the last section. No XML, HTML or code fences.

## Gist
One or two sentences: the core of what this source argues or offers.

## Summary
- 6–14 substantive bullets in the order the material unfolds. State the actual claims, arguments and examples, never "the speaker discusses X".

## Key ideas
- **Short name of the idea** — 1–3 sentences explaining it. (3–6 of the most important or original ideas.)

## Quotes
- "Verbatim line from the transcript" — Speaker name [m:ss]
(2–5 memorable lines, using the nearest [m:ss] marker. Write "None" if there is no transcript.)

## People
- Full name of each person featured or substantively discussed, spelling corrected. Mark everyone who speaks in the source itself (host, guest, lecturer, panellist) by adding " (speaks)", e.g. "Jane Smith (speaks)". List them first.

${NOTE_TAIL}`,
  },
  {
    id: 'summaryFormatArticle',
    group: 'Summaries',
    label: 'Note format for articles',
    help: 'The same note shape for articles: paragraph markers instead of timestamps, authors instead of speakers.',
    vars: [],
    parsed: SUMMARY_SECTIONS_HELP + ' Quotes end with the [¶n] marker; authors are marked “(writes)”.',
    default: `Write the note as plain Markdown using exactly these headings, in this order, with nothing before the first heading or after the last section. No XML, HTML or code fences.

## Gist
One or two sentences: the core of what this article argues or offers.

## Summary
- 6–14 substantive bullets in the order the argument unfolds. State the actual claims, arguments and examples, never "the author discusses X".

## Key ideas
- **Short name of the idea** — 1–3 sentences explaining it. (3–6 of the most important or original ideas.)

## Quotes
- "Verbatim sentence from the article" — Author name [¶n]
(2–5 memorable lines, copied exactly, with the [¶n] marker of the paragraph they come from. Attribute a line to the person who said or wrote it, which may be someone the author quotes.)

## People
- Full name of each person featured or substantively discussed. Mark the article's author(s) by adding " (writes)", e.g. "Jane Smith (writes)", and list them first.

${NOTE_TAIL}`,
  },
  {
    id: 'summaryPart',
    group: 'Summaries',
    label: 'Notes on part of a very long source',
    help: 'Sources over about 100k tokens are read in parts; this asks for notes on one part, and the notes are then summarised with the format above.',
    vars: [
      { name: 'part', help: 'which part this is (1, 2, …)' },
      { name: 'parts', help: 'how many parts there are' },
      { name: 'textName', help: '“transcript” or “article”' },
      { name: 'marker', help: '[m:ss] for videos, [¶n] for articles' },
    ],
    default:
      'This is part {{part}} of {{parts}} of the {{textName}}. Take detailed notes: the claims and arguments in order, with {{marker}} markers, plus any verbatim quotable lines with their markers.',
  },
  {
    id: 'summaryNoTranscript',
    group: 'Summaries',
    label: 'When there is no transcript',
    help: 'Sent in place of the transcript when a video has no captions.',
    vars: [],
    default: '(No transcript was available. Work from the title, description and chapters only, keep the summary short, and leave quotes empty.)',
  },
  {
    id: 'connectSystem',
    group: 'Connections',
    label: 'Instructions',
    help: 'The system prompt for choosing which existing notes a new note links to, from a keyword-ranked shortlist.',
    vars: [],
    default:
      'You maintain the links in a personal knowledge base. Given a new note and a shortlist of existing notes, pick only the connections a thoughtful reader would genuinely value — usually 0–6. Prefer substantive intellectual links (agreement, disagreement, one illuminating the other, the same concept under different names) over surface topical overlap. It is fine to return none.',
  },
  {
    id: 'connectFormat',
    group: 'Connections',
    label: 'Reply format',
    help: 'Sent after the new note and the shortlist.',
    vars: [],
    parsed: 'Keep one line per connection as “slug | strength | reason”, strength 1–3, and “none” for no links.',
    default: `Reply with one line per connection and nothing else, in exactly this form:
- slug-of-existing-note | strength | one sentence naming the specific link
Strength is 3 (directly in dialogue), 2 (clearly related) or 1 (suggestive). The reason must name the specific link (a shared argument, a tension, one extends or answers the other), not just "both are about X". Use slugs exactly as given. If nothing is worth linking, reply with the single word: none`,
  },
  {
    id: 'datesSystem',
    group: 'People timeline',
    label: 'Instructions',
    help: 'The system prompt for giving people in the people graph their birth, death and active years.',
    vars: [],
    default:
      'You place people on a historical timeline, from your own general knowledge. Each person comes with the notes they appear in, only so you can tell which person of that name is meant. Be honest about uncertainty through the confidence field rather than by leaving dates out.',
  },
  {
    id: 'datesFormat',
    group: 'People timeline',
    label: 'Reply format',
    help: 'Sent after the numbered list of people.',
    vars: [],
    parsed: 'Keep one line per person as “number | born | died | active | confidence”, BC years negative, “living”, “?” and “none” as described.',
    default: `Reply with exactly one line per person, in the same order, and nothing else:
<number> | <born> | <died> | <active> | <confidence>

- Years are plain integers. BC years are negative (Aristotle: 3 | -384 | -322 | -340 | high). There is no year 0.
- died: "living" if they are alive today; "?" if unknown.
- active: the year they were most active or best known (roughly mid-career). For figures known through tradition (Moses, Homer, Isaiah, the Buddha) give the traditional date, with confidence low or medium.
- confidence: high (identified, dates well established), medium (identified, dates approximate), low (a guess).
- Anyone who speaks in a recent video or wrote a recent article was alive then. If you don't know who they are, answer: <n> | ? | living | <year of that note> | low
- If the name is not one real or traditional human person who can be placed in time (a deity, a fictional character, a group, an institution, a garbled name), answer: <n> | ? | ? | none | none`,
  },
];

export const PROMPT_DEFAULTS = Object.fromEntries(PROMPTS.map((p) => [p.id, p.default])) as Record<PromptId, string>;

export type PromptOverrides = Partial<Record<PromptId, string>>;

/** Keep only real overrides: known prompts whose text differs from the default and isn't blank. */
export function cleanPromptOverrides(o: unknown): PromptOverrides {
  const out: PromptOverrides = {};
  if (!o || typeof o !== 'object') return out;
  for (const [id, text] of Object.entries(o as Record<string, unknown>)) {
    if (!(id in PROMPT_DEFAULTS) || typeof text !== 'string' || !text.trim()) continue;
    if (text.trim() === PROMPT_DEFAULTS[id as PromptId].trim()) continue;
    out[id as PromptId] = text;
  }
  return out;
}

export function renderPrompt(template: string, vars: Record<string, string | number> = {}): string {
  const val = (k: string) => (vars[k] == null ? '' : String(vars[k]));
  return template
    .replace(/\{\{#(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_, k: string, inner: string) => (val(k).trim() ? inner : ''))
    .replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k: string) => (k in vars ? val(k) : m))
    .replace(/\n[ \t]*\n(?:[ \t]*\n)+/g, '\n\n')
    .trim();
}

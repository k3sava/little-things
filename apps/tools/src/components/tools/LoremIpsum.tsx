import { useEffect, useMemo, useState } from 'react';

type Flavor = 'classic' | 'hipster' | 'corporate' | 'pirate' | 'movie' | 'literary' | 'cupcake' | 'bacon';
type Mode = 'paragraphs' | 'sentences' | 'words';
type HtmlTag = 'plain' | 'p' | 'li' | 'h2';
type Template = '' | 'blog' | 'product' | 'email';

const FLAVORS: { value: Flavor; label: string }[] = [
  { value: 'classic', label: 'Classic' },
  { value: 'hipster', label: 'Hipster' },
  { value: 'corporate', label: 'Corporate' },
  { value: 'pirate', label: 'Pirate' },
  { value: 'movie', label: 'Movie' },
  { value: 'literary', label: 'Literary' },
  { value: 'cupcake', label: 'Cupcake' },
  { value: 'bacon', label: 'Bacon' },
];

const POOLS: Record<Flavor, string[]> = {
  classic: 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum'.split(' '),
  hipster: 'artisan vinyl craft beard avocado toast brunch aesthetic sustainable kombucha microdose vegan organic ethical gastropub fixie typewriter skateboard portland brooklyn latte cold-brew matcha sourdough fermented kale quinoa activated charcoal turmeric mindful curated bespoke handcrafted locally-sourced farm-to-table slow minimalist thrifted upcycled reclaimed raw gluten-free plant-based foraged wildcrafted meditation crystal sage manifesting gratitude journal sunrise ritual breathwork cacao ceremony record turntable analog film polaroid darkroom gallery mural pottery ceramics woven macrame terrarium monstera succulent propagation cottagecore candlelight hygge cozy nook linen oat milk pour-over single-origin roastery barista loft studio'.split(' '),
  corporate: 'synergy leverage bandwidth pipeline stakeholder deliverable actionable scalable paradigm ecosystem touchpoint alignment roadmap milestone optimize streamline innovate disrupt pivot iterate onboard offboard deep-dive holistic proactive granular robust agile lean sprint standup retro backlog blocker velocity capacity utilization forecast benchmark baseline takeaway value-add core-competency best-practice thought-leader pain-point workflow cross-functional empower incentivize monetize operationalize productize sunset greenfield whitespace blue-sky ideation brainstorm workshop offsite cadence sync async visibility transparency accountability ownership champion initiative transformation digital strategy execution traction momentum engagement retention acquisition conversion funnel'.split(' '),
  pirate: 'ahoy matey plunder treasure doubloon cannon buccaneer corsair privateer scallywag scurvy landlubber seadog barnacle anchor helm mast rigging plank gangway portside starboard bow stern galley brig cutlass saber musket broadside grog rum tankard barrel bounty loot booty pillage raid maroon shipwreck kraken leviathan siren mermaid whirlpool typhoon squall horizon compass spyglass chart voyage expedition mutiny parley swashbuckle seafaring tide current windward leeward deckhand quartermaster captain bosun navigator lookout stowaway castaway marooned isle cove lagoon reef shoal harbor dock wharf tavern galleon frigate sloop brigantine schooner flagship'.split(' '),
  movie: 'frankly tomorrow force destiny adventure galaxy rebellion empire heist undercover detective villain hero quest prophecy chosen matrix simulation dream inception reality illusion redemption sacrifice betrayal alliance kingdom throne dragon fellowship journey artifact relic ancient forbidden haunted supernatural mutation superhero vigilante nemesis showdown standoff explosion chase escape montage flashback plot-twist cliffhanger sequel prequel franchise blockbuster premiere credits director screenplay dialogue monologue dramatic suspense thriller noir western dystopia utopia apocalypse survival resistance revolution conspiracy espionage sabotage deception revelation confrontation transformation ascension legacy legend mythology chronicle saga epic cinematic'.split(' '),
  literary: 'melancholy solitude ephemeral transcendent luminous verdant labyrinthine ethereal gossamer twilight reverie murmur whisper cascade silhouette mosaic tapestry cathedral manuscript parchment quill inkwell chandelier portico balustrade cobblestone lantern harbor constellation wanderer pilgrim sentinel threshold passage corridor chamber sanctuary refuge wilderness meadow brook canopy blossom petal thorn ember ashes phoenix raven sparrow falcon ivory crimson indigo cerulean amber obsidian velvet satin marble granite oak cypress wisteria jasmine lavender rosemary thyme saffron cinnamon prologue epilogue stanza sonnet allegory parable fable chronicle reminiscence contemplation introspection epiphany serendipity nostalgia yearning longing devotion eloquence resonance cadence'.split(' '),
  cupcake: 'sprinkles frosting buttercream vanilla chocolate strawberry caramel fondant ganache macaron meringue marshmallow cinnamon sugar honey cream whipped fluffy sweet delightful tasty yummy scrumptious delicious decadent indulgent heavenly blissful dreamy rainbow pastel glitter sparkle shimmer cupcake muffin donut cookie brownie cake pie tart pastry danish eclair souffle trifle parfait sundae sorbet gelato candy truffle praline marzipan nougat toffee fudge lollipop gumdrop jellybean licorice peppermint cotton-candy bubblegum smoothie milkshake frappe latte mocha'.split(' '),
  bacon: 'bacon ipsum pork belly ribeye brisket tenderloin sirloin shank shoulder loin rump chuck flank short-ribs spare-ribs meatball meatloaf sausage pepperoni salami prosciutto pancetta ham jerky biltong pastrami corned-beef kielbasa chorizo andouille bratwurst frankfurter kabob burger patty filet cutlet chop steak roast stew barbecue smoked grilled cured salted marinated braised roasted charred seared rendered drippings crackling glazed stuffed wrapped rolled carved sliced diced chopped minced ground shredded savory smoky salty fatty juicy tender crispy succulent umami rich hearty rustic artisanal'.split(' '),
};

const CLASSIC_OPENER = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';

const HTML_TAGS: { value: HtmlTag; label: string }[] = [
  { value: 'plain', label: 'Plain' },
  { value: 'p', label: '<p>' },
  { value: 'li', label: '<li>' },
  { value: 'h2', label: '<h2>' },
];

const TEMPLATES: { value: Exclude<Template, ''>; label: string }[] = [
  { value: 'blog', label: 'Blog post' },
  { value: 'product', label: 'Product' },
  { value: 'email', label: 'Email' },
];

const LIMITS: Record<Mode, { min: number; max: number }> = {
  paragraphs: { min: 1, max: 50 },
  sentences: { min: 1, max: 500 },
  words: { min: 1, max: 5000 },
};
const DEFAULTS: Record<Mode, number> = { paragraphs: 5, sentences: 10, words: 100 };

function capitalize(s: string) { return s.charAt(0).toUpperCase() + s.slice(1); }
function rand<T>(arr: T[]) { return arr[Math.floor(Math.random() * arr.length)]; }
function makeSentence(pool: string[]) {
  const len = 6 + Math.floor(Math.random() * 10);
  const words: string[] = [];
  for (let i = 0; i < len; i++) words.push(rand(pool));
  if (len > 8) { const c = 2 + Math.floor(Math.random() * 3); words[c] = words[c] + ','; }
  return capitalize(words.join(' ')) + '.';
}
function makeParagraph(pool: string[]) {
  const n = 3 + Math.floor(Math.random() * 5);
  const out: string[] = [];
  for (let i = 0; i < n; i++) out.push(makeSentence(pool));
  return out.join(' ');
}
function generate(mode: Mode, count: number, startClassic: boolean, flavor: Flavor) {
  if (count <= 0) return '';
  const pool = POOLS[flavor];
  if (mode === 'words') {
    const words: string[] = [];
    for (let i = 0; i < count; i++) words.push(rand(pool));
    if (startClassic && flavor === 'classic' && count >= 5) {
      const opener = CLASSIC_OPENER.replace('.', '').toLowerCase().split(/\s+/);
      const used = Math.min(opener.length, count);
      for (let i = 0; i < used; i++) words[i] = opener[i];
    }
    return capitalize(words.join(' ')) + '.';
  }
  if (mode === 'sentences') {
    const sents: string[] = [];
    for (let i = 0; i < count; i++) sents.push(makeSentence(pool));
    if (startClassic && flavor === 'classic') sents[0] = CLASSIC_OPENER;
    return sents.join(' ');
  }
  const paras: string[] = [];
  for (let i = 0; i < count; i++) paras.push(makeParagraph(pool));
  if (startClassic && flavor === 'classic') paras[0] = CLASSIC_OPENER + ' ' + paras[0];
  return paras.join('\n\n');
}
function generateTemplate(t: Exclude<Template, ''>, flavor: Flavor) {
  const pool = POOLS[flavor];
  if (t === 'blog') {
    const title = capitalize(Array.from({ length: 5 }, () => rand(pool)).join(' '));
    const body = Array.from({ length: 3 }, () => makeParagraph(pool)).join('\n\n');
    return `${title}\n\n${body}`;
  }
  if (t === 'product') {
    const intro = makeSentence(pool) + ' ' + makeSentence(pool);
    const bullets = Array.from({ length: 4 }, () =>
      capitalize(Array.from({ length: 3 + Math.floor(Math.random() * 4) }, () => rand(pool)).join(' '))
    ).map((b) => `- ${b}`).join('\n');
    return `${intro}\n\n${bullets}`;
  }
  // email
  const body = makeParagraph(pool) + '\n\n' + makeParagraph(pool);
  return `Hello,\n\n${body}\n\nBest regards,\n[Your Name]`;
}
function wrapHtml(text: string, tag: HtmlTag) {
  if (tag === 'plain') return text;
  const paras = text.split('\n\n');
  if (tag === 'li') return `<ul>\n${paras.map((p) => `  <li>${p}</li>`).join('\n')}\n</ul>`;
  return paras.map((p) => `<${tag}>${p}</${tag}>`).join('\n');
}

export default function LoremIpsum() {
  const [mode, setMode] = useState<Mode>('paragraphs');
  const [count, setCount] = useState(DEFAULTS.paragraphs);
  const [flavor, setFlavor] = useState<Flavor>('classic');
  const [htmlTag, setHtmlTag] = useState<HtmlTag>('plain');
  const [startClassic, setStartClassic] = useState(true);
  const [template, setTemplate] = useState<Template>('');
  const [seed, setSeed] = useState(0);
  const [copied, setCopied] = useState<'' | 'plain' | 'md'>('');
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const limits = LIMITS[mode];

  const raw = useMemo(() => {
    if (!mounted) return '';
    void seed;
    if (template) return generateTemplate(template, flavor);
    return generate(mode, count, startClassic, flavor);
  }, [mode, count, startClassic, seed, flavor, template, mounted]);

  const output = useMemo(() => (htmlTag === 'plain' ? raw : wrapHtml(raw, htmlTag)), [raw, htmlTag]);

  const wordCount = useMemo(() => (raw ? raw.trim().split(/\s+/).length : 0), [raw]);
  const charCount = raw.length;

  function changeMode(m: Mode) { setMode(m); setCount(DEFAULTS[m]); setTemplate(''); setSeed((s) => s + 1); }
  function changeCount(n: number) { setCount(Math.max(limits.min, Math.min(limits.max, n || limits.min))); setTemplate(''); setSeed((s) => s + 1); }
  function regen() { setTemplate(''); setSeed((s) => s + 1); }
  async function copy(kind: 'plain' | 'md') {
    const text = kind === 'md' ? raw.replace(/\n{1,}/g, '\n\n') : output;
    try { await navigator.clipboard.writeText(text); setCopied(kind); setTimeout(() => setCopied(''), 1400); } catch { /* noop */ }
  }

  return (
    <>
      <div className="kami-controls">
        <section className="kami-cgroup">
          <span className="kami-label">flavor</span>
          <div className="kami-pills">
            {FLAVORS.map((f) => (
              <button key={f.value} className="kami-pill" aria-pressed={flavor === f.value} onClick={() => { setFlavor(f.value); setTemplate(''); setSeed((s) => s + 1); }}>{f.label}</button>
            ))}
          </div>
        </section>

        <section className="kami-cgroup">
          <span className="kami-label">mode</span>
          <div className="kami-pills">
            {(['paragraphs', 'sentences', 'words'] as const).map((m) => (
              <button key={m} className="kami-pill" aria-pressed={mode === m} onClick={() => changeMode(m)}>{m}</button>
            ))}
          </div>
        </section>

        <section className="kami-cgroup">
          <span className="kami-label">count ({limits.min}–{limits.max})</span>
          <input className="kami-input" type="number" min={limits.min} max={limits.max} value={count} onChange={(e) => changeCount(Number(e.target.value))} style={{ maxWidth: '10rem' }} />
        </section>

        <section className="kami-cgroup">
          <span className="kami-label">html wrap</span>
          <div className="kami-pills">
            {HTML_TAGS.map((t) => (
              <button key={t.value} className="kami-pill" aria-pressed={htmlTag === t.value} onClick={() => setHtmlTag(t.value)}>{t.label}</button>
            ))}
          </div>
        </section>

        <section className="kami-cgroup">
          <span className="kami-label">options</span>
          <label className="kami-toggle" data-on={startClassic ? 'true' : 'false'}>
            <input type="checkbox" checked={startClassic} onChange={(e) => { setStartClassic(e.target.checked); setSeed((s) => s + 1); }} />
            <span>Start with "Lorem ipsum" <span style={{ opacity: .6 }}>(classic only)</span></span>
          </label>
        </section>

        <section className="kami-cgroup">
          <span className="kami-label">templates</span>
          <div className="kami-pills">
            {TEMPLATES.map((t) => (
              <button key={t.value} className="kami-pill" aria-pressed={template === t.value} onClick={() => { setTemplate(template === t.value ? '' : t.value); setSeed((s) => s + 1); }}>{t.label}</button>
            ))}
          </div>
        </section>
      </div>

      <div className="kami-actions">
        <div className="kami-stat-row kami-grow">
          <span><b>{wordCount.toLocaleString()}</b> words</span>
          <span><b>{charCount.toLocaleString()}</b> chars</span>
          {template && <span>template: <b>{template}</b></span>}
        </div>
        <button className="kami-btn" onClick={regen}>Regenerate</button>
        <button className="kami-btn" onClick={() => copy('md')} disabled={!raw}>{copied === 'md' ? 'Copied' : 'Copy MD'}</button>
        <button className="kami-btn is-primary" onClick={() => copy('plain')} disabled={!output}>{copied === 'plain' ? 'Copied' : htmlTag === 'plain' ? 'Copy' : 'Copy HTML'}</button>
      </div>

      <div className="kami-out kami-section" aria-live="polite" style={{ minHeight: '14rem' }}>{output || 'Configure options to generate text.'}</div>
    </>
  );
}

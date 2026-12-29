// Single source of truth for all tools. Drives index/search/filters/related,
// sitemap, llms.txt, tools.json, JSON-LD, OG. JTBD titles; relief-first blurbs;
// kill-list clean. Ported from the read-only little-things catalog.

export type Collection = 'writers' | 'designers' | 'developers' | 'seo' | 'pmm' | 'pm' | 'everyone';

export const COLLECTIONS: { id: Collection; label: string }[] = [
  { id: 'writers', label: 'Writers' },
  { id: 'designers', label: 'Designers' },
  { id: 'developers', label: 'Developers' },
  { id: 'seo', label: 'AEO & SEO' },
  { id: 'pmm', label: 'Product Marketers' },
  { id: 'pm', label: 'Product Managers' },
  { id: 'everyone', label: 'Everyone' },
];

export interface Tool {
  slug: string;
  name: string;        // short label
  title: string;       // JTBD H1
  blurb: string;       // relief-first one-liner (card + meta description)
  collections: Collection[];
  keywords: string[];
  steps?: string[];    // optional per-tool "How to use it" steps; falls back to generic
}

export const TOOLS: Tool[] = [
  // ── Writers ───────────────────────────────────────────────
  { slug: 'case-converter', name: 'Case converter', title: 'Convert text between any case without retyping it', blurb: 'Switch text to title, camel, snake, kebab, or upper case in one click.', collections: ['writers'], keywords: ['case','title case','camelcase','snake case','kebab'],
    steps: ['Type or paste your text in the input box.', 'Click a case format — Title Case, camelCase, snake_case, and more.', 'Click Copy output.'] },
  { slug: 'character-counter', name: 'Character counter', title: 'Count characters, words, and reading time as you type', blurb: 'Live counts for characters, words, sentences, and reading time.', collections: ['writers'], keywords: ['word count','character count','reading time'],
    steps: ['Type or paste your text in the box.', 'Watch characters, words, sentences, paragraphs, and reading time update live.', 'All counts are always visible — nothing to copy or click.'] },
  { slug: 'lorem-ipsum', name: 'Lorem ipsum', title: 'Generate placeholder text in the amount you need', blurb: 'Placeholder copy by paragraphs, sentences or words — any length, instantly.', collections: ['writers','designers'], keywords: ['lorem','placeholder','dummy text'] },
  { slug: 'text-cleaner', name: 'Text cleaner', title: 'Strip messy whitespace and breaks out of pasted text', blurb: 'Remove extra spaces, line breaks, and duplicate lines fast.', collections: ['writers','everyone'], keywords: ['whitespace','clean text','remove line breaks'] },
  { slug: 'find-replace', name: 'Find & replace', title: 'Find and replace across text with regex support', blurb: 'Search and replace with regex and case sensitivity options.', collections: ['writers','developers'], keywords: ['find replace','regex replace','search'] },
  { slug: 'word-frequency', name: 'Word frequency', title: 'See which words you overuse in a piece of writing', blurb: 'Frequency counts with a bar chart and CSV export.', collections: ['writers','seo'], keywords: ['word frequency','keyword density','count words'] },
  { slug: 'headline-analyzer', name: 'Headline analyzer', title: 'Score a headline before you publish it', blurb: 'Rate headlines on emotion, power words and clarity.', collections: ['writers','pmm','pm'], keywords: ['headline','title score','copywriting'] },
  { slug: 'text-diff', name: 'Text diff', title: 'See exactly what changed between two versions of text', blurb: 'Paste two versions to see every insertion, deletion, and change highlighted side by side.', collections: ['writers','developers','pm'], keywords: ['diff','compare text','changes'] },
  { slug: 'clipboard-manager', name: 'Clipboard manager', title: 'Keep the snippets you paste all day in one place', blurb: 'Save, label, and search text clips in your browser.', collections: ['writers','everyone'], keywords: ['clipboard','snippets','history'] },
  { slug: 'markdown-editor', name: 'Markdown editor', title: 'Write Markdown and see it rendered side by side', blurb: 'Live Markdown preview with HTML and MD export.', collections: ['writers','developers','pm'], keywords: ['markdown','md','preview','editor'] },
  { slug: 'readability-scorer', name: 'Readability scorer', title: 'Find out if your writing is too hard to read', blurb: 'Three grade-level scores tell you if your writing is too dense to read.', collections: ['writers','seo','pmm','pm'], keywords: ['readability','flesch kincaid','grade level'] },
  { slug: 'release-notes-formatter', name: 'Release notes formatter', title: 'Turn changelog bullets into clean release notes', blurb: 'Group raw bullets into categorized notes with export.', collections: ['writers','pmm','pm'], keywords: ['release notes','changelog','formatter'] },

  // ── Designers ─────────────────────────────────────────────
  { slug: 'palette', name: 'Color palette', title: 'Build a harmonious color palette from one seed color', blurb: 'Generate palettes by harmony rule with CSS variables.', collections: ['designers'], keywords: ['palette','colors','harmony','css variables'],
    steps: ['Enter a seed color and pick a harmony rule (complementary, triadic, analogous, etc.).', 'Swatches generate automatically.', 'Copy HEX, RGB, or CSS variable values.'] },
  { slug: 'color-converter', name: 'Color converter', title: 'Convert a color between HEX, RGB and HSL instantly', blurb: 'Enter a color once and get it in HEX, RGB, and HSL simultaneously.', collections: ['designers'], keywords: ['hex','rgb','hsl','color convert'],
    steps: ['Enter a color value in HEX, RGB, or HSL.', 'All formats update immediately.', 'Copy whichever format you need.'] },
  { slug: 'contrast', name: 'Contrast checker', title: 'Check if your text passes WCAG contrast', blurb: 'Check whether your text and background color pass WCAG accessibility contrast requirements.', collections: ['designers'], keywords: ['contrast','wcag','accessibility','a11y'],
    steps: ['Pick or enter a foreground and a background color.', 'See the WCAG AA and AAA pass/fail result instantly.', 'Adjust a color until it passes.'] },
  { slug: 'gradient', name: 'Gradient generator', title: 'Design a CSS gradient by dragging the stops', blurb: 'Visual CSS gradient editor with copyable output.', collections: ['designers'], keywords: ['gradient','css','linear','radial'],
    steps: ['Drag the color stops on the bar to set hues and positions.', 'Add or remove stops as needed.', 'Copy the CSS gradient.'] },
  { slug: 'box-shadow', name: 'Box shadow', title: 'Dial in a CSS box-shadow visually', blurb: 'Drag sliders to craft a shadow, copy the CSS.', collections: ['designers'], keywords: ['box shadow','css','shadow'],
    steps: ['Move the sliders for X offset, Y offset, blur, spread, and opacity.', 'Toggle inset if you need an inner shadow.', 'Copy the box-shadow CSS.'] },
  { slug: 'border-radius', name: 'Border radius', title: 'Shape corners and copy the border-radius CSS', blurb: 'Adjust each corner independently and copy the exact border-radius CSS you need.', collections: ['designers'], keywords: ['border radius','rounded','css'],
    steps: ['Enter values or drag each corner slider.', 'Preview updates in real time.', 'Copy the border-radius CSS.'] },
  { slug: 'glassmorphism', name: 'Glassmorphism', title: 'Generate a frosted glass effect in CSS', blurb: 'Tune blur, opacity, and tint, then copy the CSS.', collections: ['designers'], keywords: ['glassmorphism','frosted glass','backdrop blur'],
    steps: ['Adjust blur strength, background opacity, saturation, and tint color.', 'Preview updates live.', 'Copy the backdrop-filter and background CSS.'] },
  { slug: 'flexbox', name: 'Flexbox playground', title: 'Understand flexbox by changing it and watching', blurb: 'Toggle align, justify, wrap, direction, and gap on a live container and copy the CSS.', collections: ['designers'], keywords: ['flexbox','css layout','flex'],
    steps: ['Toggle each flex property — direction, wrap, align-items, justify-content — on the live container.', 'The CSS output updates instantly.', 'Copy the flexbox CSS.'] },
  { slug: 'grid', name: 'CSS grid', title: 'Build a CSS grid layout visually', blurb: 'Lay out rows, columns, and areas, then copy the CSS.', collections: ['designers'], keywords: ['css grid','layout','grid template'],
    steps: ['Set the number of columns, rows, and gap.', 'Drag to span cells into named areas.', 'Copy the CSS grid definition.'] },
  { slug: 'og-image', name: 'OG image generator', title: 'Make a social share image without opening a design tool', blurb: 'Compose an Open Graph image and download the PNG.', collections: ['designers','pmm'], keywords: ['og image','social','open graph','twitter card'],
    steps: ['Fill in the title, description, site name, and style settings.', 'Preview updates live as you type.', 'Download the 1200×630 PNG.'] },
  { slug: 'favicon', name: 'Favicon generator', title: 'Turn an emoji, letter or image into a favicon', blurb: 'Generate favicons from text, emoji or upload.', collections: ['designers'], keywords: ['favicon','icon','emoji'],
    steps: ['Type a letter or emoji, or upload an image.', 'Adjust size, background color, and padding.', 'Download the favicon files.'] },
  { slug: 'screenshot-beautifier', name: 'Screenshot beautifier', title: 'Make a plain screenshot look presentation-ready', blurb: 'Add background, padding, shadow, and frame, then export PNG.', collections: ['designers','pm','everyone'], keywords: ['screenshot','beautify','mockup'] },
  { slug: 'keyframe-animator', name: 'Keyframe animator', title: 'Build a CSS keyframe animation on a timeline', blurb: 'Author @keyframes visually, copy the CSS.', collections: ['designers'], keywords: ['keyframes','animation','css'],
    steps: ['Add keyframe stops on the timeline and set CSS properties for each.', 'Preview the animation live on the element.', 'Copy the @keyframes CSS.'] },
  { slug: 'easing-editor', name: 'Easing editor', title: 'Design an easing curve and copy the timing function', blurb: 'Shape an animation easing curve by dragging handles and copy the timing-function CSS.', collections: ['designers'], keywords: ['easing','cubic bezier','spring','timing'],
    steps: ['Drag the bezier handles to shape the curve, or pick a preset.', 'Preview the animation in the live example box.', 'Copy the timing-function CSS.'] },
  { slug: 'scroll-animation', name: 'Scroll animation', title: 'Generate a scroll-driven CSS animation', blurb: 'Configure scroll-timeline animations, copy the CSS.', collections: ['designers'], keywords: ['scroll animation','scroll timeline','css'],
    steps: ['Choose a CSS property to animate (opacity, transform, etc.).', 'Set the start and end values and the scroll range.', 'Copy the scroll-timeline CSS.'] },
  { slug: 'svg-generator', name: 'SVG generator', title: 'Design SVG backgrounds and shapes with composable layers',
    blurb: 'Stack mesh gradients, blobs, waves, patterns, noise, and 10 more. Export as clean SVG, PNG, CSS, React, Tailwind or clip-path.',
    collections: ['designers','developers'], keywords: ['svg','generator','background','mesh','blob','wave','pattern','noise','divider','design','watercolor','isometric','freehand'],
    steps: [
      'Pick a generator from the left rail to add it as a layer (15 to choose from).',
      'Tweak with sliders or hex inputs. Press space to randomize, lock any control to keep it on randomize.',
      'Switch the Palette tab to recolor every layer at once, or just the selected one.',
      'Open the Export tab and press 1–6 to switch format (SVG / PNG / CSS / React / Tailwind / clip-path). Press ⌘C to copy.',
      'Press ⌘K for plain-English commands like "warmer", "add noise", "remove last", "animate".',
    ] },

  // ── Developers ────────────────────────────────────────────
  { slug: 'json-formatter', name: 'JSON formatter', title: 'Format and validate JSON without leaving the browser', blurb: 'Paste JSON once to format it, catch syntax errors, and convert it to YAML or CSV.', collections: ['developers','pm'], keywords: ['json','format','validate','yaml','csv'] },
  { slug: 'regex-tester', name: 'Regex tester', title: 'Test a regex with live match highlighting', blurb: 'See matches and groups update as you type.', collections: ['developers'], keywords: ['regex','regular expression','match','test'] },
  { slug: 'base64', name: 'Base64 encode/decode', title: 'Encode or decode Base64 text and files', blurb: 'Encode text or files to Base64 strings and decode them back — all in the browser.', collections: ['developers'], keywords: ['base64','encode','decode'] },
  { slug: 'url-encoder', name: 'URL encoder', title: 'Encode, decode, and inspect a URL', blurb: 'Break a URL into its parts, percent-encode or decode it, and copy query params individually.', collections: ['developers'], keywords: ['url encode','percent encoding','query params'] },
  { slug: 'hash-generator', name: 'Hash generator', title: 'Generate a hash from any text', blurb: 'Get a cryptographic hash of any text in MD5, SHA-1, SHA-256, or SHA-512.', collections: ['developers'], keywords: ['hash','sha256','md5','checksum'] },
  { slug: 'jwt-decoder', name: 'JWT decoder', title: 'Read what is inside a JWT', blurb: 'Decode header, payload, and signature, color-coded.', collections: ['developers'], keywords: ['jwt','token','decode','json web token'] },
  { slug: 'uuid-generator', name: 'UUID generator', title: 'Generate UUIDs and ULIDs in bulk', blurb: 'Create UUID v4 and ULID identifiers, any count.', collections: ['developers'], keywords: ['uuid','ulid','guid','id'] },
  { slug: 'timestamp', name: 'Timestamp converter', title: 'Convert between Unix timestamps and dates', blurb: 'Translate epoch to date and back, any format.', collections: ['developers'], keywords: ['timestamp','unix','epoch','date'] },
  { slug: 'cron-builder', name: 'Cron builder', title: 'Build a cron expression without guessing the syntax', blurb: 'Pick fields, get a validated cron string + schedule.', collections: ['developers'], keywords: ['cron','crontab','schedule'] },
  { slug: 'flow', name: 'Decision flow', title: 'Turn a troubleshooting tree into a shareable flow', blurb: 'Build yes/no decision trees with a shareable link.', collections: ['developers','pmm','pm','everyone'], keywords: ['flowchart','decision tree','troubleshooting'] },

  // ── SEO ───────────────────────────────────────────────────
  { slug: 'meta-tag-generator', name: 'Meta tag generator', title: 'Write meta and Open Graph tags with a live SERP preview', blurb: 'Generate meta, OG and Twitter tags with live previews.', collections: ['seo','pmm'], keywords: ['meta tags','open graph','serp','seo'] },
  { slug: 'schema-generator', name: 'Schema generator', title: 'Generate valid JSON-LD structured data', blurb: 'Build Article, FAQ, Product and more as JSON-LD.', collections: ['seo'], keywords: ['schema','json-ld','structured data','rich results'] },
  { slug: 'seo-content-analyzer', name: 'SEO content analyzer', title: 'Check a draft against on-page SEO basics', blurb: 'Keyword density, headings, and readability score.', collections: ['seo','pmm'], keywords: ['seo','content','keyword density','on-page'] },
  { slug: 'aeo-readiness-scorer', name: 'AEO readiness scorer', title: 'See if a page is ready to be cited by AI search', blurb: 'Score 12 structural signals for AI answer engines.', collections: ['seo'], keywords: ['aeo','ai search','answer engine','geo'] },
  { slug: 'passage-audit', name: 'Passage audit', title: 'Find which passages AI will actually retrieve', blurb: 'Score each passage for AI retrievability.', collections: ['seo'], keywords: ['passage','rag','chunking','retrieval'] },
  { slug: 'utm-builder', name: 'UTM builder', title: 'Build campaign URLs with consistent UTM tags', blurb: 'Tag URLs with UTM params, presets, and bulk mode.', collections: ['seo','pmm'], keywords: ['utm','campaign url','tracking','analytics'] },

  // ── PMM ───────────────────────────────────────────────────
  { slug: 'comparison-table', name: 'Comparison table', title: 'Build a feature comparison table you can export', blurb: 'Create comparison tables, export HTML, PNG or MD.', collections: ['pmm','pm'], keywords: ['comparison','feature table','vs','competitor'] },
  { slug: 'positioning-builder', name: 'Positioning builder', title: 'Write a positioning statement with a proven framework', blurb: 'Guided Dunford and Moore positioning statements.', collections: ['pmm','pm'], keywords: ['positioning','messaging','dunford','statement'] },
  { slug: 'rice-calculator', name: 'RICE calculator', title: 'Prioritize a backlog with RICE scoring', blurb: 'Score initiatives by reach, impact, confidence, effort.', collections: ['pmm','pm'], keywords: ['rice','prioritization','backlog','scoring'] },
  { slug: 'ab-test-calculator', name: 'A/B test calculator', title: 'Find out if your A/B result is significant', blurb: 'Statistical significance and sample-size planning.', collections: ['pmm','pm'], keywords: ['ab test','significance','p value','sample size'] },
  { slug: 'feature-benefit-mapper', name: 'Feature-benefit mapper', title: 'Turn feature lists into customer benefits', blurb: 'Map each feature to the benefit it delivers.', collections: ['pmm','pm'], keywords: ['feature benefit','messaging','value'] },
  { slug: 'content-brief-builder', name: 'Content brief builder', title: 'Brief a writer so the draft comes back right', blurb: 'Structured content briefs with intent and keywords.', collections: ['pmm','pm'], keywords: ['content brief','writing brief','seo brief'] },

  // ── Everyone ──────────────────────────────────────────────
  { slug: 'invoice-generator', name: 'Invoice generator', title: 'Send a clean invoice without invoicing software', blurb: 'Build a professional invoice and export the PDF.', collections: ['everyone'], keywords: ['invoice','pdf','freelance','billing'] },
  { slug: 'link-in-bio', name: 'Link-in-bio', title: 'Make a simple links page you can share', blurb: 'Build a themed link-in-bio page with a share link.', collections: ['everyone'], keywords: ['link in bio','links page','linktree'] },
  { slug: 'qr-code', name: 'QR code generator', title: 'Generate a QR code with your own colors', blurb: 'Create custom-colored QR codes, download PNG.', collections: ['everyone'], keywords: ['qr code','qr','generator'] },
  { slug: 'image-converter', name: 'Image converter', title: 'Convert an image between PNG, JPEG and WebP', blurb: 'Drop one or many images to convert between PNG, JPEG, and WebP — no upload, no account.', collections: ['everyone'], keywords: ['image converter','png','jpeg','webp'] },
  { slug: 'video-converter', name: 'Video converter', title: 'Convert a short video between MP4 and WebM', blurb: 'Convert a short video between MP4 and WebM in the browser — no upload required.', collections: ['everyone'], keywords: ['video converter','mp4','webm'] },
  { slug: 'pdf-merge', name: 'PDF merge', title: 'Combine PDFs without uploading them anywhere', blurb: 'Merge and reorder PDFs entirely in the browser.', collections: ['everyone'], keywords: ['pdf merge','combine pdf'] },
  { slug: 'pdf-compress', name: 'PDF compress', title: 'Shrink a PDF in the browser', blurb: 'Reduce PDF size client-side with no upload — honest about what re-encoding can and cannot do.', collections: ['everyone'], keywords: ['pdf compress','reduce pdf size'] },
  { slug: 'pdf-split', name: 'PDF split', title: 'Pull specific pages out of a PDF', blurb: 'Extract page ranges from a PDF in the browser.', collections: ['everyone'], keywords: ['pdf split','extract pages'] },
  { slug: 'year-progress', name: 'Year progress', title: 'See how far through the year you actually are', blurb: 'A progress bar for the year, with opinions.', collections: ['everyone'], keywords: ['year progress','time','percent'], steps: ['Open the tool.', "It reads today's date automatically — no input needed.", 'The bar and counts update in real time.'] },
  { slug: 'real-age', name: 'Life in numbers', title: 'See your age in units that actually mean something', blurb: 'Your age in heartbeats, days, weeks, and more.', collections: ['everyone'], keywords: ['age','life in numbers','heartbeats'], steps: ['Enter your birthday.', 'All the counts calculate automatically and tick up live.'] },
  { slug: 'caffeine', name: 'Caffeine clock', title: 'Know when your coffee will wear off', blurb: 'Caffeine half-life countdown from your last cup.', collections: ['everyone'], keywords: ['caffeine','half life','coffee'], steps: ['Enter the caffeine dose in mg (a standard drip coffee is ~95 mg).', 'Enter how many hours ago you had it.', 'See how much is still in your system and when it drops below 20 mg.'] },
  { slug: 'meeting-cost', name: 'Meeting cost meter', title: 'Watch a meeting burn money in real time', blurb: 'A live running cost for the people in the room.', collections: ['everyone'], keywords: ['meeting cost','salary','time'], steps: ['Enter the number of people in the room and an average annual salary.', 'Click Start meeting when it begins.', 'Pause or reset any time. Show your boss.'] },
  { slug: 'outside', name: "How's outside?", title: 'Get the weather in words, not numbers', blurb: 'Mood-phrased local weather, no API key, no signup.', collections: ['everyone'], keywords: ['weather','outside','forecast'], steps: ['Click "What\'s outside?".', 'Allow location access when your browser asks.', 'See what the sky is doing, in plain words.'] },
  { slug: 'email-signature', name: 'Email signature', title: 'Make a clean email signature you can paste', blurb: 'Build an HTML email signature with a share link.', collections: ['everyone'], keywords: ['email signature','signature','html'] },
];

export const toolBySlug = (slug: string) => TOOLS.find((t) => t.slug === slug);

/** Related = other tools sharing the most collections, capped. */
export function relatedTools(slug: string, limit = 3): Tool[] {
  const t = toolBySlug(slug);
  if (!t) return [];
  return TOOLS.filter((o) => o.slug !== slug)
    .map((o) => ({ o, n: o.collections.filter((c) => t.collections.includes(c)).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, limit)
    .map((x) => x.o);
}

import { useState } from 'react';

type Kind = 'Article' | 'FAQ' | 'Product' | 'SoftwareApplication';

export default function SchemaGenerator() {
  const [kind, setKind] = useState<Kind>('Article');
  const [data, setData] = useState({
    headline: 'How to format messy JSON in one paste',
    author: 'Kesava Mandiga',
    datePublished: new Date().toISOString().slice(0, 10),
    image: 'https://tools.iamkesava.com/open/og-default.png',
    url: 'https://tools.iamkesava.com/open/tools/json-formatter/',
    faqQ: 'Does it upload my JSON anywhere?',
    faqA: 'No. Everything runs in your browser; nothing is uploaded.',
    productName: 'JSON Formatter',
    productPrice: '0',
    swCategory: 'WebApplication',
  });
  function up(k: keyof typeof data, v: string) { setData({ ...data, [k]: v }); }
  const [copied, setCopied] = useState(false);

  let schema: any = {};
  if (kind === 'Article') {
    schema = {
      '@context': 'https://schema.org', '@type': 'Article',
      headline: data.headline, author: { '@type': 'Person', name: data.author },
      datePublished: data.datePublished, image: data.image, mainEntityOfPage: data.url,
    };
  } else if (kind === 'FAQ') {
    schema = {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: [{ '@type': 'Question', name: data.faqQ, acceptedAnswer: { '@type': 'Answer', text: data.faqA } }],
    };
  } else if (kind === 'Product') {
    schema = {
      '@context': 'https://schema.org', '@type': 'Product',
      name: data.productName, image: data.image, url: data.url,
      offers: { '@type': 'Offer', price: data.productPrice, priceCurrency: 'USD', availability: 'https://schema.org/InStock' },
    };
  } else if (kind === 'SoftwareApplication') {
    schema = {
      '@context': 'https://schema.org', '@type': 'SoftwareApplication',
      name: data.productName, url: data.url, applicationCategory: data.swCategory, operatingSystem: 'Any',
      offers: { '@type': 'Offer', price: data.productPrice, priceCurrency: 'USD' },
    };
  }
  const jsonld = `<script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n</script>`;
  async function copy() { try { await navigator.clipboard.writeText(jsonld); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  const articleFields: [string, keyof typeof data][] = [['headline', 'headline'], ['author', 'author'], ['datePublished', 'datePublished'], ['image', 'image'], ['url (mainEntityOfPage)', 'url']];
  const faqFields: [string, keyof typeof data][] = [['question', 'faqQ'], ['answer', 'faqA']];
  const productFields: [string, keyof typeof data][] = [['product name', 'productName'], ['image', 'image'], ['url', 'url'], ['price (USD)', 'productPrice']];
  const swFields: [string, keyof typeof data][] = [['app name', 'productName'], ['url', 'url'], ['applicationCategory', 'swCategory'], ['price (USD)', 'productPrice']];
  const fields = kind === 'Article' ? articleFields : kind === 'FAQ' ? faqFields : kind === 'Product' ? productFields : swFields;

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">type</span>
        {(['Article', 'FAQ', 'Product', 'SoftwareApplication'] as const).map((k) => (
          <button key={k} className="kami-pill" aria-pressed={kind === k} onClick={() => setKind(k)}>{k}</button>
        ))}
      </div>
      {fields.map(([label, key]) => (
        <div className="kami-row" key={key}>
          <span className="kami-label" style={{ width: '11rem' }}>{label}</span>
          <input className="kami-input" value={data[key]} onChange={(e) => up(key, e.target.value)} style={{ flex: 1 }} />
        </div>
      ))}
      <label className="kami-label kami-section">JSON-LD (paste into &lt;head&gt;)</label>
      <div className="kami-out">{jsonld}</div>
      <button className="kami-btn is-primary kami-section" onClick={copy}>{copied ? 'Copied' : 'Copy JSON-LD'}</button>
    </>
  );
}

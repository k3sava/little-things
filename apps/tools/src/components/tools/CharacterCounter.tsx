import { useState } from 'react';

export default function CharacterCounter() {
  const [text, setText] = useState('');
  const chars = text.length;
  const noSpaces = text.replace(/\s/g, '').length;
  const words = (text.trim().match(/\S+/g) || []).length;
  const sentences = (text.match(/[.!?]+(\s|$)/g) || []).length;
  const paragraphs = text.split(/\n{2,}/).filter((p) => p.trim()).length;
  const minutes = words ? Math.max(0.1, Math.round((words / 200) * 10) / 10) : 0;

  const stats: [string, number | string][] = [
    ['characters', chars], ['no spaces', noSpaces], ['words', words],
    ['sentences', sentences], ['paragraphs', paragraphs], ['min read', minutes],
  ];

  return (
    <>
      <label className="kami-label" htmlFor="ch-in">your text</label>
      <textarea id="ch-in" className="kami-textarea" value={text} onChange={(e) => setText(e.target.value)} placeholder="Start typing — counts update live" />
      <div className="kami-stats">
        {stats.map(([label, value]) => (
          <div className="kami-stat" key={label}><b>{value}</b><span>{label}</span></div>
        ))}
      </div>
    </>
  );
}

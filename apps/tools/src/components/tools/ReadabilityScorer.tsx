import { useState } from 'react';

function syllables(word: string) {
  word = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!word) return 0;
  if (word.length <= 3) return 1;
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  word = word.replace(/^y/, '');
  const m = word.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

function analyze(text: string) {
  const sentences = (text.match(/[^.!?]+[.!?]+/g) || (text.trim() ? [text] : [])).length;
  const words = text.toLowerCase().match(/[a-z]+/g) || [];
  const W = words.length, S = Math.max(1, sentences);
  const syl = words.reduce((sum, w) => sum + syllables(w), 0);
  const complex = words.filter((w) => syllables(w) >= 3).length;
  if (!W) return null;
  const ASL = W / S, ASW = syl / W;
  const flesch = 206.835 - 1.015 * ASL - 84.6 * ASW;
  const fkGrade = 0.39 * ASL + 11.8 * ASW - 15.59;
  const fogIndex = 0.4 * (ASL + 100 * (complex / W));
  return { W, S, syl, complex, flesch, fkGrade, fogIndex, ASL, ASW };
}

function gradeOf(flesch: number) {
  if (flesch >= 90) return '5th grade — very easy';
  if (flesch >= 80) return '6th grade — easy';
  if (flesch >= 70) return '7th grade — fairly easy';
  if (flesch >= 60) return '8-9th grade — plain';
  if (flesch >= 50) return '10-12th grade — fairly difficult';
  if (flesch >= 30) return 'College — difficult';
  return 'College graduate — very difficult';
}

export default function ReadabilityScorer() {
  const [text, setText] = useState('');
  const a = analyze(text);

  return (
    <>
      <label className="kami-label" htmlFor="rs-in">your text</label>
      <textarea id="rs-in" className="kami-textarea" value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste a draft — the scores update live" />
      {a ? (
        <>
          <div className="kami-stats">
            <div className="kami-stat"><b>{Math.round(a.flesch * 10) / 10}</b><span>Flesch reading ease</span></div>
            <div className="kami-stat"><b>{Math.round(a.fkGrade * 10) / 10}</b><span>Flesch-Kincaid grade</span></div>
            <div className="kami-stat"><b>{Math.round(a.fogIndex * 10) / 10}</b><span>Gunning Fog index</span></div>
            <div className="kami-stat"><b>{a.W}</b><span>words</span></div>
            <div className="kami-stat"><b>{a.S}</b><span>sentences</span></div>
            <div className="kami-stat"><b>{Math.round(a.ASL * 10) / 10}</b><span>avg words / sentence</span></div>
            <div className="kami-stat"><b>{Math.round(a.ASW * 100) / 100}</b><span>avg syllables / word</span></div>
            <div className="kami-stat"><b>{a.complex}</b><span>complex words (3+ syllables)</span></div>
          </div>
          <p className="kami-note kami-section"><strong>Verdict:</strong> {gradeOf(a.flesch)}.</p>
        </>
      ) : (
        <p className="kami-muted kami-section">Paste some text to see the scores.</p>
      )}
    </>
  );
}

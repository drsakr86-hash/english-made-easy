import { useState } from 'react';
import Quiz from './Quiz.jsx';
import { speak } from './speech.js';
import { vocabQuiz } from '../modules/quiz.js';

// لون الجنس النحوي للأسماء الألمانية (يرافقه دائماً نص الأداة نفسها، فلا يعتمد المعنى على اللون وحده).
const GENDER_COLOR = { der: '#2563eb', die: '#dc2626', das: '#16a34a' };

export default function VocabSection({ list, known, onToggle, onAnswer }) {
  const [qs, setQs] = useState(null);
  const [filter, setFilter] = useState('all');
  const pct = Math.round((known.length / list.length) * 100);
  if (qs) return <Quiz qs={qs} onAnswer={onAnswer} onFinish={() => setQs(null)} />;
  const shown = list.filter((x) => filter === 'all' || (filter === 'known' ? known.includes(x.id) : !known.includes(x.id)));
  return (
    <div>
      <div className="small">أتقنت {known.length} من {list.length}</div>
      <div className="bar"><i style={{ width: pct + '%' }} /></div>
      <div className="row">
        <button className="btn on" onClick={() => setQs(vocabQuiz(list))}>ابدأ اختباراً</button>
        <button className={'btn' + (filter === 'all' ? ' on' : '')} onClick={() => setFilter('all')}>الكل</button>
        <button className={'btn' + (filter === 'new' ? ' on' : '')} onClick={() => setFilter('new')}>لم أتقنها</button>
      </div>
      {shown.map((it) => (
        <div className={'card word' + (known.includes(it.id) ? ' known' : '')} key={it.id}>
          <div className="top">
            <div><div className="en" style={it.pos === 'noun' && GENDER_COLOR[it.en.split(' ')[0]] ? { color: GENDER_COLOR[it.en.split(' ')[0]] } : undefined}>{it.en}</div><div className="ar">{it.ar}</div>{it.plural && <div className="small">الجمع: <span style={{ direction: 'ltr', display: 'inline-block' }}>{it.plural}</span></div>}</div>
            <div>
              <button className="ic" onClick={() => speak(it.en)} title="نطق">🔊</button>{' '}
              <button className="ic" onClick={() => onToggle(it.id)} title="أتقنتها">{known.includes(it.id) ? '✅' : '⬜'}</button>
            </div>
          </div>
          <div className="ex sp"><span>{it.ex}</span><button className="ic sm" onClick={() => speak(it.ex)} title="نطق الجملة">🔊</button></div>
          <div className="exar">{it.exAr}</div>
        </div>
      ))}
    </div>
  );
}

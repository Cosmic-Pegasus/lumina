import React from 'react';
import ProsePoints from '../components/ProsePoints';
import { OptionList, AnswerFeedback } from '../calm/CalmPractice';

export default function McqTaskView({ task, savedAnswer, onAnswer }) {
  const q = task.item;
  const selected = savedAnswer?.selected || null;
  const correctLetter = String(q.correct_option || '').trim().toUpperCase().charAt(0);
  const isRight = selected === correctLetter;

  return (
    <div className="ev2-prac-card">
      <h2 className="ev2-prac-question">{q.question}</h2>

      <OptionList
        label={q.question}
        options={q.options || []}
        selectedKey={selected}
        correctKey={correctLetter}
        onSelect={(key, right) => onAnswer(task.id, { selected: key, isCorrect: right })}
      />

      <AnswerFeedback show={Boolean(selected)} isRight={isRight} correctKey={correctLetter}>
        {q.why_correct && <ProsePoints text={q.why_correct} style={{ fontSize: 14.5 }} />}
      </AnswerFeedback>
    </div>
  );
}

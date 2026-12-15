import React from 'react';
import { OptionList, AnswerFeedback } from '../../EnglishV2/calm/CalmPractice';

export default function McqDrillCard({ task, savedChoice, onSelectChoice }) {
  const q = task.item;
  const correctKey = String(q.correct_option || '').trim().toUpperCase().charAt(0);

  return (
    <div className="ev2-prac-card">
      <h2 className="ev2-prac-question">{q.question}</h2>
      <OptionList
        label={q.question}
        options={q.options || []}
        selectedKey={savedChoice}
        correctKey={correctKey}
        onSelect={(key) => onSelectChoice(task.id, key)}
      />
      <AnswerFeedback show={Boolean(savedChoice)} isRight={savedChoice === correctKey} correctKey={correctKey}>
        {q.why_correct && <p>{q.why_correct}</p>}
      </AnswerFeedback>
    </div>
  );
}

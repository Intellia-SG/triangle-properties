// src/features/practice/QuestionCard.jsx
import React from 'react';
import HintBubble from '../../components/HintBubble.jsx';
import AngleSumDiagram from '../../components/AngleSumDiagram.jsx';
import TriangleDiagram from '../../components/TriangleDiagram.jsx';

const TYPE_LABELS = {
  equilateral: 'Equilateral',
  isosceles: 'Isosceles',
  scalene: 'Scalene',
  right: 'Right',
};

function TriangleTypeOption({ variant, onClick, cls }) {
  return (
    <button className={`number-line-btn${cls ? ' ' + cls : ''}`} onClick={onClick}>
      <TriangleDiagram variant={variant} compact />
      <span className="number-line-label">{TYPE_LABELS[variant]}</span>
    </button>
  );
}

/**
 * Renders a single question card with topic badge, visual aid,
 * question text, option grid, optional hint, and mascot row.
 */
export default function QuestionCard({
  question,
  selected,
  confirmed,
  onSelect,
  showHint,
  worldAccent,
}) {
  const { type, questionText, visual, options, correctAnswer, explanation,
    angleA, angleB, angleC, sideA, sideB, sideC, missingSlot } = question;

  const topicLabel = type.replace(/_/g, ' ');

  return (
    <div className="question-card glass-card">
      {/* Topic badge */}
      <div className="topic-badge" style={{ borderColor: `${worldAccent}66`, color: worldAccent }}>
        {topicLabel}
      </div>

      {/* Question text */}
      <p className="question-text">{questionText}</p>

      {/* Visual aid */}
      {visual === 'angle_bond' && (
        <div className="question-visual">
          <AngleSumDiagram angleA={angleA} angleB={angleB} angleC={angleC} missing={missingSlot || 'none'} animated />
        </div>
      )}
      {visual === 'triangle_sides' && (
        <div className="question-visual">
          <TriangleDiagram labelMode="sides" sideA={sideA} sideB={sideB} sideC={sideC} />
        </div>
      )}
      {visual === 'triangle_angles' && (
        <div className="question-visual">
          <TriangleDiagram labelMode="angles" angleA={angleA} angleB={angleB} angleC={angleC} />
        </div>
      )}

      {/* Hint */}
      {showHint && !confirmed && (
        <HintBubble>{question.hint1}</HintBubble>
      )}

      {/* Options */}
      {type === 'match_triangle_type' ? (
        <div className="number-line-options">
          {options.map((opt) => {
            let cls = '';
            if (confirmed) {
              if (opt === correctAnswer) cls = 'correct';
              else if (opt === selected) cls = 'wrong';
              else cls = 'disabled';
            } else if (selected === opt) cls = 'selected';
            return (
              <TriangleTypeOption key={opt} variant={opt} cls={cls} onClick={() => !confirmed && onSelect(opt)} />
            );
          })}
        </div>
      ) : (
        <div className="options-grid">
          {options.map((opt) => {
            let cls = 'option-btn';
            if (confirmed) {
              if (opt === correctAnswer) cls += ' correct';
              else if (opt === selected) cls += ' wrong';
              else cls += ' disabled';
            } else if (selected === opt) {
              cls += ' selected';
            }
            const isAngleType = ['angle_sum_bond', 'word_problem_angle', 'isosceles_missing_angle'].includes(type);
            const isLengthType = ['perimeter_word_problem', 'missing_side_perimeter'].includes(type);
            const unit = typeof opt === 'number' ? (isAngleType ? '°' : isLengthType ? ' cm' : '') : '';
            return (
              <button key={opt} className={cls} onClick={() => onSelect(opt)} disabled={confirmed}>
                {opt}{unit}
              </button>
            );
          })}
        </div>
      )}

      {/* Explanation shown after confirmation */}
      {confirmed && explanation && (
        <div style={{
          marginTop: 14,
          padding: '10px 14px',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.9rem',
          color: 'rgba(255,255,255,0.8)',
        }}>
          💡 {explanation}
        </div>
      )}

      {/* Mascot */}
      <div className="mascot-container" style={{ marginTop: 16 }}>
        <span className="mascot" aria-hidden="true">🦉</span>
        <div className="speech-bubble">
          {confirmed
            ? selected === correctAnswer
              ? "Brilliant! You got it! 🎉"
              : "Keep trying! You'll get it! 💪"
            : "Check your angles and sides…"}
        </div>
      </div>
    </div>
  );
}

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

function TriangleTypeOption({ variant, onClick, cls, disabled }) {
  return (
    <button
      className={`number-line-btn !p-2${cls ? ' ' + cls : ''}`}
      onClick={onClick}
      disabled={disabled}
    >
      <TriangleDiagram variant={variant} compact />
      <span className="number-line-label">{TYPE_LABELS[variant]}</span>
    </button>
  );
}

export default function QuestionCard({
  question,
  selected,
  confirmed,
  onSelect,
  showHint,
  worldAccent,
  actionButton = null,
}) {
  const {
    type, questionText, visual, options, correctAnswer, explanation,
    angleA, angleB, angleC, sideA, sideB, sideC,
    vertexAngle, baseAngle, perimeterGiven, missingSlot,
  } = question;

  const topicLabel = type.replace(/_/g, ' ');

  const renderVisual = () => {
    if (visual === 'angle_bond') {
      return (
        <div className="flex justify-center">
          <AngleSumDiagram angleA={angleA} angleB={angleB} angleC={angleC} missing={missingSlot || 'none'} animated />
        </div>
      );
    }
    if (visual === 'triangle_sides') {
      return (
        <div className="flex justify-center">
          <TriangleDiagram labelMode="sides" sideA={sideA} sideB={sideB} sideC={sideC} />
        </div>
      );
    }
    if (visual === 'triangle_angles') {
      return (
        <div className="flex justify-center">
          <TriangleDiagram labelMode="angles" angleA={angleA} angleB={angleB} angleC={angleC} />
        </div>
      );
    }
    if (type === 'word_problem_angle') {
      return (
        <div className="flex justify-center">
          <TriangleDiagram
            labelMode="angles"
            angleA={missingSlot === 'angleA' ? '?' : angleA}
            angleB={missingSlot === 'angleB' ? '?' : angleB}
            angleC={missingSlot === 'angleC' ? '?' : angleC}
          />
        </div>
      );
    }
    if (type === 'missing_angle_then_classify') {
      return (
        <div className="flex justify-center">
          <TriangleDiagram labelMode="angles" angleA={angleA} angleB={angleB} angleC="?" />
        </div>
      );
    }
    if (type === 'isosceles_missing_angle') {
      return (
        <div className="flex justify-center">
          <TriangleDiagram
            labelMode="angles"
            angleA={missingSlot === 'vertex' ? '?' : vertexAngle}
            angleB={missingSlot === 'base' ? '?' : baseAngle}
            angleC={missingSlot === 'base' ? '?' : baseAngle}
            isoscelesTicks
          />
        </div>
      );
    }
    if (type === 'perimeter_word_problem') {
      return (
        <div className="flex justify-center">
          <TriangleDiagram labelMode="sides" sideA={sideA} sideB={sideB} sideC={sideC} />
        </div>
      );
    }
    if (type === 'missing_side_perimeter') {
      return (
        <div className="flex flex-col items-center gap-1">
          <TriangleDiagram labelMode="sides" sideA={sideA} sideB={sideB} sideC="?" />
          <span className="text-xs font-display font-black text-emerald-300 bg-emerald-950/70 border border-emerald-400/40 px-3 py-0.5 rounded-full">
            Total Perimeter = {perimeterGiven} cm
          </span>
        </div>
      );
    }
    return null;
  };

  const visualNode = renderVisual();
  const hasVisual = visualNode !== null;

  const optionsBlock = type === 'match_triangle_type' ? (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full">
      {options.map((opt) => {
        let cls = '';
        if (confirmed) {
          if (opt === correctAnswer) cls = 'correct';
          else if (opt === selected) cls = 'wrong';
          else cls = 'disabled';
        } else if (selected === opt) cls = 'selected';
        return (
          <TriangleTypeOption
            key={opt}
            variant={opt}
            cls={cls}
            disabled={confirmed}
            onClick={() => !confirmed && onSelect(opt)}
          />
        );
      })}
    </div>
  ) : (
    <div className="options-grid">
      {options.map((opt) => {
        let cls = 'option-btn !py-2.5 !min-h-[44px]';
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
  );

  return (
    <div className="question-card glass-card !p-3.5 sm:!p-4 flex flex-col justify-between gap-2.5 h-full min-h-0 overflow-hidden">
      {/* Header row: badge + question */}
      <div className="shrink-0 text-center">
        <div
          className="topic-badge !mb-1.5"
          style={{ borderColor: `${worldAccent}66`, color: worldAccent }}
        >
          {topicLabel}
        </div>
        <p className="font-display font-bold text-base sm:text-lg text-white leading-snug max-w-3xl mx-auto">
          {questionText}
        </p>
      </div>

      {/* Main content area — 2 columns when a diagram is shown so nothing ever overflows vertically */}
      {hasVisual ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center flex-1 min-h-0">
          <div className="md:col-span-5 flex items-center justify-center bg-[#0e0626]/80 border border-purple-400/25 rounded-2xl p-2 max-h-[215px]">
            <div className="w-full max-w-[205px]">{visualNode}</div>
          </div>
          <div className="md:col-span-7 flex flex-col justify-center gap-2.5">
            {showHint && !confirmed && <HintBubble>{question.hint1}</HintBubble>}
            {optionsBlock}
            {confirmed && explanation && (
              <div className="p-2.5 bg-white/5 border border-white/10 rounded-xl text-xs sm:text-sm text-slate-200 font-bold">
                💡 {explanation}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col justify-center gap-2.5 flex-1 min-h-0 max-w-2xl w-full mx-auto">
          {showHint && !confirmed && <HintBubble>{question.hint1}</HintBubble>}
          {optionsBlock}
          {confirmed && explanation && (
            <div className="p-2.5 bg-white/5 border border-white/10 rounded-xl text-xs sm:text-sm text-slate-200 font-bold">
              💡 {explanation}
            </div>
          )}
        </div>
      )}

      {/* Footer row: compact Ollie tip + Check Answer button */}
      <div className="flex items-center justify-between gap-3 pt-1.5 border-t border-white/10 shrink-0 flex-wrap">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-200 min-w-0">
          <span className="text-xl shrink-0" aria-hidden="true">🦉</span>
          <span className="truncate">
            {confirmed
              ? selected === correctAnswer
                ? 'Brilliant! You got it! 🎉'
                : "Keep going! Check Ollie's tip above! 💪"
              : 'Check your angles and sides carefully…'}
          </span>
        </div>
        {actionButton && <div className="shrink-0 ml-auto">{actionButton}</div>}
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { DrugInteraction, SeverityLevel } from '../types/pharmacology';

interface InteractionCardProps {
  interaction: DrugInteraction;
  highlighted?: boolean;
}

function getSeverityMeta(severity: SeverityLevel) {
  switch (severity) {
    case 'Nghiêm trọng':
      return {
        glyph: '✖',
        label: 'Nghiêm trọng',
        headerBg: 'bg-rose-50/70 border-b border-rose-200/80',
        badgeText: 'text-rose-800',
        cardBorder: 'border-rose-200',
      };
    case 'Trung bình':
      return {
        glyph: '▲',
        label: 'Trung bình',
        headerBg: 'bg-amber-50/70 border-b border-amber-200/80',
        badgeText: 'text-amber-800',
        cardBorder: 'border-amber-200',
      };
    case 'Nhẹ':
      return {
        glyph: '●',
        label: 'Nhẹ',
        headerBg: 'bg-sky-50/70 border-b border-sky-200/80',
        badgeText: 'text-sky-800',
        cardBorder: 'border-sky-200',
      };
  }
}

export const InteractionCard: React.FC<InteractionCardProps> = ({
  interaction,
  highlighted = false,
}) => {
  const [showSnippet, setShowSnippet] = useState(false);
  const meta = getSeverityMeta(interaction.severity);

  return (
    <article
      id={interaction.id}
      className={`rounded-xl border bg-white overflow-hidden transition-shadow ${
        highlighted ? 'ring-2 ring-teal-700 border-teal-700' : meta.cardBorder
      }`}
    >
      <div
        className={`flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 ${meta.headerBg}`}
      >
        <div>
          <h4 className="text-base font-semibold text-slate-900">
            {interaction.drugA} + {interaction.drugB}
          </h4>
          <p className="text-xs text-slate-600 mt-0.5">
            {interaction.mechanismType} · Nguồn: {interaction.evidenceSource}
          </p>
        </div>

        <div
          className={`text-sm font-semibold whitespace-nowrap shrink-0 ${meta.badgeText}`}
        >
          <span aria-hidden="true" className="mr-1.5">
            {meta.glyph}
          </span>
          <span>Mức độ: {meta.label}</span>
        </div>
      </div>

      <div className="p-5 grid gap-4 sm:grid-cols-3">
        <div>
          <div className="text-xs font-semibold text-slate-500 mb-1">
            Cơ chế dược lý
          </div>
          <p className="text-sm text-slate-800 leading-relaxed">
            {interaction.mechanismSummary}
          </p>
        </div>

        <div>
          <div className="text-xs font-semibold text-slate-500 mb-1">
            Hệ quả lâm sàng tiềm ẩn
          </div>
          <p className="text-sm text-slate-800 leading-relaxed">
            {interaction.clinicalConsequence}
          </p>
        </div>

        <div>
          <div className="text-xs font-semibold text-teal-800 mb-1">
            Hướng xử trí &amp; theo dõi
          </div>
          <p className="text-sm text-slate-900 leading-relaxed">
            {interaction.management}
          </p>
        </div>
      </div>

      {interaction.databaseEvidenceSnippet && (
        <div className="border-t border-slate-100 px-5 py-2.5 bg-slate-50/60">
          <button
            type="button"
            onClick={() => setShowSnippet((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            {showSnippet ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>Đối chiếu trích đoạn nhãn thuốc US FDA (OpenFDA)</span>
          </button>

          {showSnippet && (
            <blockquote className="mt-2 text-xs font-mono text-slate-600 leading-relaxed bg-white border border-slate-200 rounded-lg p-3">
              “{interaction.databaseEvidenceSnippet}”
            </blockquote>
          )}
        </div>
      )}
    </article>
  );
};

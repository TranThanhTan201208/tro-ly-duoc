import React from 'react';
import type { DrugInteraction, SeverityLevel, StandardizedDrug } from '../types/pharmacology';

interface InteractionMatrixProps {
  drugs: StandardizedDrug[];
  interactions: DrugInteraction[];
  onSelectPair: (interactionId: string) => void;
}

function findInteractionForPair(
  drug1: string,
  drug2: string,
  interactions: DrugInteraction[]
): DrugInteraction | undefined {
  const a = drug1.toLowerCase();
  const b = drug2.toLowerCase();
  return interactions.find((ix) => {
    const x = ix.drugA.toLowerCase();
    const y = ix.drugB.toLowerCase();
    return (
      (x.includes(a) || a.includes(x)) && (y.includes(b) || b.includes(y))
    ) || (
      (x.includes(b) || b.includes(x)) && (y.includes(a) || a.includes(y))
    );
  });
}

function getCellStyle(severity?: SeverityLevel) {
  switch (severity) {
    case 'Nghiêm trọng':
      return {
        bg: 'bg-rose-50 hover:bg-rose-100 text-rose-800 border-rose-200',
        glyph: '✖',
        label: 'Nghiêm trọng',
      };
    case 'Trung bình':
      return {
        bg: 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200',
        glyph: '▲',
        label: 'Trung bình',
      };
    case 'Nhẹ':
      return {
        bg: 'bg-sky-50 hover:bg-sky-100 text-sky-800 border-sky-200',
        glyph: '●',
        label: 'Nhẹ',
      };
    default:
      return null;
  }
}

export const InteractionMatrix: React.FC<InteractionMatrixProps> = ({
  drugs,
  interactions,
  onSelectPair,
}) => {
  if (drugs.length < 2) return null;

  return (
    <section
      aria-labelledby="matrix-heading"
      className="rounded-xl border border-slate-200 bg-white p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4">
        <div>
          <h3 id="matrix-heading" className="text-base font-semibold text-slate-900">
            Ma trận tương tác theo cặp thuốc
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Nhấp vào ô có cảnh báo để xem nhanh cơ chế và hướng xử trí bên dưới
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
          <span className="font-medium text-rose-700">✖ Nghiêm trọng</span>
          <span className="font-medium text-amber-700">▲ Trung bình</span>
          <span className="font-medium text-sky-700">● Nhẹ</span>
          <span className="text-slate-400">— Không ghi nhận</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              <th className="p-2 text-left font-medium text-slate-400 border-b border-slate-200 min-w-[120px]">
                Hoạt chất
              </th>
              {drugs.map((drug) => (
                <th
                  key={drug.genericName}
                  className="p-2 text-center font-semibold text-slate-700 border-b border-slate-200 min-w-[100px]"
                >
                  <span className="block truncate max-w-[120px] mx-auto" title={drug.genericName}>
                    {drug.genericName}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {drugs.map((rowDrug, rowIdx) => (
              <tr key={rowDrug.genericName} className="border-b border-slate-100 last:border-b-0">
                <th
                  scope="row"
                  className="p-2 text-left font-semibold text-slate-800 bg-slate-50/70 whitespace-nowrap"
                >
                  {rowDrug.genericName}
                </th>
                {drugs.map((colDrug, colIdx) => {
                  if (rowIdx === colIdx) {
                    return (
                      <td
                        key={`${rowDrug.genericName}-${colDrug.genericName}`}
                        className="p-2 text-center bg-slate-100/70 text-slate-300 font-mono select-none"
                      >
                        ×
                      </td>
                    );
                  }

                  const ix = findInteractionForPair(
                    rowDrug.genericName,
                    colDrug.genericName,
                    interactions
                  );
                  const style = getCellStyle(ix?.severity);

                  if (!ix || !style) {
                    return (
                      <td
                        key={`${rowDrug.genericName}-${colDrug.genericName}`}
                        className="p-2 text-center text-slate-300 font-mono"
                      >
                        —
                      </td>
                    );
                  }

                  return (
                    <td
                      key={`${rowDrug.genericName}-${colDrug.genericName}`}
                      className="p-1 text-center"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectPair(ix.id)}
                        className={`w-full rounded-md border px-2 py-1.5 font-medium transition-colors cursor-pointer whitespace-nowrap ${style.bg}`}
                        title={`${rowDrug.genericName} + ${colDrug.genericName}: ${style.label}`}
                      >
                        <span className="mr-1">{style.glyph}</span>
                        <span>{style.label}</span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

import React, { useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import type {
  AnalysisResponse,
  MechanismType,
  SeverityLevel,
} from '../types/pharmacology';
import { InteractionCard } from './InteractionCard';
import { InteractionMatrix } from './InteractionMatrix';

interface AnalysisResultsViewProps {
  result: AnalysisResponse;
}

type SeverityFilter = 'Tất cả' | SeverityLevel;
type MechanismFilter = 'Tất cả' | MechanismType;

export const AnalysisResultsView: React.FC<AnalysisResultsViewProps> = ({
  result,
}) => {
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('Tất cả');
  const [mechanismFilter, setMechanismFilter] =
    useState<MechanismFilter>('Tất cả');
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const counts = useMemo(() => {
    let severe = 0;
    let moderate = 0;
    let minor = 0;
    for (const ix of result.interactions) {
      if (ix.severity === 'Nghiêm trọng') severe += 1;
      else if (ix.severity === 'Trung bình') moderate += 1;
      else minor += 1;
    }
    return {
      totalDrugs: result.drugs.length,
      totalInteractions: result.interactions.length,
      severe,
      moderate,
      minor,
    };
  }, [result]);

  const filteredInteractions = useMemo(() => {
    return result.interactions.filter((ix) => {
      const matchSeverity =
        severityFilter === 'Tất cả' || ix.severity === severityFilter;
      const matchMech =
        mechanismFilter === 'Tất cả' || ix.mechanismType === mechanismFilter;
      return matchSeverity && matchMech;
    });
  }, [result.interactions, severityFilter, mechanismFilter]);

  const handleSelectPairFromMatrix = (interactionId: string) => {
    setSeverityFilter('Tất cả');
    setMechanismFilter('Tất cả');
    setHighlightedId(interactionId);
    setTimeout(() => {
      const el = document.getElementById(interactionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
  };

  return (
    <div className="space-y-6">
      {/* 4-column Clinical Tally Strip */}
      <section
        aria-label="Thống kê mức độ tương tác"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">
            Thuốc kiểm tra
          </div>
          <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {counts.totalDrugs}
            <span className="ml-1.5 text-xs font-normal text-slate-400">
              hoạt chất
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-rose-200 bg-white p-4">
          <div className="text-xs font-medium text-rose-700">
            ✖ Nghiêm trọng
          </div>
          <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-rose-800">
            {counts.severe}
            <span className="ml-1.5 text-xs font-normal text-rose-500">
              cặp
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-amber-200 bg-white p-4">
          <div className="text-xs font-medium text-amber-700">
            ▲ Trung bình
          </div>
          <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-amber-800">
            {counts.moderate}
            <span className="ml-1.5 text-xs font-normal text-amber-600">
              cặp
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-sky-200 bg-white p-4">
          <div className="text-xs font-medium text-sky-700">● Nhẹ</div>
          <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-sky-800">
            {counts.minor}
            <span className="ml-1.5 text-xs font-normal text-sky-500">cặp</span>
          </div>
        </div>
      </section>

      {/* Overall Clinical Assessment & Study Pearl */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Đánh giá tổng quan của Dược sĩ lâm sàng
          </h3>
          <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
            {result.overallRiskSummary}
          </p>
        </div>

        <div className="border-t border-slate-100 pt-3.5">
          <div className="text-xs font-semibold text-teal-800">
            Góc học tập Dược lâm sàng
          </div>
          <p className="mt-1 text-sm text-slate-700 leading-relaxed">
            {result.studyPearl}
          </p>
        </div>
      </section>

      {/* Pairwise Matrix */}
      <InteractionMatrix
        drugs={result.drugs}
        interactions={result.interactions}
        onSelectPair={handleSelectPairFromMatrix}
      />

      {/* Detailed Interactions List */}
      <section aria-labelledby="interactions-list-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3
              id="interactions-list-heading"
              className="text-base font-semibold text-slate-900"
            >
              Chi tiết tương tác thuốc ({filteredInteractions.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Phân loại theo mức độ nghiêm trọng và cơ chế dược động học / dược lực học
            </p>
          </div>

          {result.interactions.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Lọc theo mức độ"
                className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
              >
                {(
                  ['Tất cả', 'Nghiêm trọng', 'Trung bình', 'Nhẹ'] as SeverityFilter[]
                ).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setSeverityFilter(tab)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      severityFilter === tab
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <select
                aria-label="Lọc theo cơ chế"
                value={mechanismFilter}
                onChange={(e) =>
                  setMechanismFilter(e.target.value as MechanismFilter)
                }
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-teal-700 focus:outline-none cursor-pointer"
              >
                <option value="Tất cả">Tất cả cơ chế</option>
                <option value="Dược động học (PK)">Dược động học (PK)</option>
                <option value="Dược lực học (PD)">Dược lực học (PD)</option>
                <option value="Cả hai (PK & PD)">Cả hai (PK &amp; PD)</option>
              </select>
            </div>
          )}
        </div>

        {result.interactions.length === 0 ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-6">
            <div className="text-sm font-semibold text-emerald-900">
              Không phát hiện cặp tương tác thuốc có ý nghĩa lâm sàng
            </div>
            <p className="mt-1 text-sm text-emerald-800 leading-relaxed">
              Các thuốc trong danh sách hiện tại chưa ghi nhận tương tác chống chỉ định hoặc tương tác mức độ trung bình–nghiêm trọng trên dữ liệu đối chiếu. Vẫn cần theo dõi chức năng gan thận, liều dùng và thời điểm uống thuốc theo phác đồ.
            </p>
          </div>
        ) : filteredInteractions.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            Không có tương tác nào khớp với bộ lọc hiện tại.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredInteractions.map((ix) => (
              <InteractionCard
                key={ix.id}
                interaction={ix}
                highlighted={highlightedId === ix.id}
              />
            ))}
          </div>
        )}
      </section>

      {/* Standardized Pharmacology Table */}
      <section
        aria-labelledby="drug-profiles-heading"
        className="rounded-xl border border-slate-200 bg-white overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200">
          <h3
            id="drug-profiles-heading"
            className="text-base font-semibold text-slate-900"
          >
            Hồ sơ chuẩn hóa hoạt chất &amp; Dược động học
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Chuẩn hóa tên hoạt chất quốc tế (INN) và đối chiếu mã RxCUI từ Thư viện Y khoa Quốc gia Hoa Kỳ (NIH NLM)
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Thuốc nhập</th>
                <th className="px-5 py-3">Hoạt chất chuẩn</th>
                <th className="px-5 py-3">Mã RxCUI</th>
                <th className="px-5 py-3">Nhóm dược lý</th>
                <th className="px-5 py-3">Chuyển hóa / Thải trừ</th>
                <th className="px-5 py-3">Nhãn FDA / DailyMed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.drugs.map((drug) => (
                <tr key={`${drug.inputName}-${drug.genericName}`} className="align-top">
                  <td className="px-5 py-3 text-slate-600">{drug.inputName}</td>
                  <td className="px-5 py-3 font-semibold text-slate-900">
                    {drug.genericName}
                  </td>
                  <td className="px-5 py-3 font-mono tabular-nums text-xs text-slate-700">
                    {drug.rxcui ?? '—'}
                  </td>
                  <td className="px-5 py-3 text-slate-700">{drug.drugClass}</td>
                  <td className="px-5 py-3 text-xs text-slate-600 leading-relaxed max-w-xs">
                    {drug.metabolismPathway}
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap">
                    {drug.fdaLabelUrl ? (
                      <a
                        href={drug.fdaLabelUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline"
                      >
                        <span>Xem chuyên luận</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400">Tham chiếu chuẩn</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Verified Authoritative Sources */}
      <section
        id="data-sources"
        aria-labelledby="sources-heading"
        className="rounded-xl border border-slate-200 bg-white p-5"
      >
        <h3 id="sources-heading" className="text-sm font-semibold text-slate-900">
          Nguồn cơ sở dữ liệu dược lý đã đối chiếu
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {result.databaseSources.map((src) => (
            <a
              key={src.name}
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 hover:bg-slate-50 transition-colors block"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900">
                  {src.name}
                </span>
                <ExternalLink
                  className="h-3.5 w-3.5 text-slate-400 shrink-0"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                {src.detail}
              </p>
            </a>
          ))}
        </div>
      </section>

      {/* Mandatory Medical Disclaimer at the bottom of results */}
      <section
        id="medical-disclaimer"
        aria-label="Cảnh báo miễn trừ trách nhiệm y khoa"
        className="rounded-xl border border-slate-300 bg-slate-100/80 p-5"
      >
        <h3 className="text-xs font-semibold text-slate-900">
          Cảnh báo miễn trừ trách nhiệm y khoa
        </h3>
        <p className="mt-1.5 text-xs text-slate-700 leading-relaxed">
          {result.disclaimer}
        </p>
      </section>
    </div>
  );
};

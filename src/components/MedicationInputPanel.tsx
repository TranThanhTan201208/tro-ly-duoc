import React, { useEffect, useRef, useState } from 'react';
import { Plus, Search, Trash2, X } from 'lucide-react';
import type { ClinicalCasePreset, DrugSuggestion } from '../types/pharmacology';

interface MedicationInputPanelProps {
  rawText: string;
  onChangeRawText: (value: string) => void;
  parsedDrugs: string[];
  onAnalyze: () => void;
  isAnalyzing: boolean;
  presets: ClinicalCasePreset[];
  onSelectPreset: (preset: ClinicalCasePreset) => void;
}

export const MedicationInputPanel: React.FC<MedicationInputPanelProps> = ({
  rawText,
  onChangeRawText,
  parsedDrugs,
  onAnalyze,
  isAnalyzing,
  presets,
  onSelectPreset,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState<DrugSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = searchTerm.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(
          `/api/drugs/suggest?q=${encodeURIComponent(trimmed)}`
        );
        if (res.ok) {
          const data = (await res.json()) as { suggestions?: DrugSuggestion[] };
          setSuggestions(data.suggestions ?? []);
          setShowDropdown(true);
        }
      } catch {
        setSuggestions([]);
      } finally {
        setIsSearching(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const appendDrug = (drugName: string) => {
    const clean = drugName.trim();
    if (!clean) return;
    const exists = parsedDrugs.some(
      (d) => d.toLowerCase() === clean.toLowerCase()
    );
    if (!exists) {
      const next = rawText.trim() ? `${rawText.trim()}\n${clean}` : clean;
      onChangeRawText(next);
    }
    setSearchTerm('');
    setSuggestions([]);
    setShowDropdown(false);
  };

  const removeDrug = (drugToRemove: string) => {
    const remaining = parsedDrugs.filter(
      (d) => d.toLowerCase() !== drugToRemove.toLowerCase()
    );
    onChangeRawText(remaining.join('\n'));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedDrugs.length >= 2 && !isAnalyzing) {
      onAnalyze();
    }
  };

  return (
    <aside className="space-y-6">
      <form
        id="analyzer"
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-5 space-y-5"
      >
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Danh sách thuốc bệnh nhân đang dùng
          </h2>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Nhập trực tiếp nhiều thuốc hoặc tìm nhanh theo tên hoạt chất / biệt dược để đưa vào danh sách kiểm tra.
          </p>
        </div>

        {/* Quick Autocomplete Drug Adder */}
        <div className="relative" ref={dropdownRef}>
          <label
            htmlFor="quick-drug-search"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Tìm nhanh hoạt chất (NIH RxTerms &amp; Dược lâm sàng)
          </label>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="quick-drug-search"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => {
                  if (suggestions.length > 0) setShowDropdown(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchTerm.trim()) {
                    e.preventDefault();
                    if (suggestions.length > 0) {
                      appendDrug(suggestions[0].genericName);
                    } else {
                      appendDrug(searchTerm);
                    }
                  }
                }}
                placeholder="Ví dụ: Warfarin, Plavix, Omeprazole..."
                className="w-full rounded-lg border border-slate-300 bg-slate-50 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:bg-white focus:outline-none"
                autoComplete="off"
              />
            </div>
            <button
              type="button"
              onClick={() => appendDrug(searchTerm)}
              disabled={!searchTerm.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Thêm</span>
            </button>
          </div>

          {showDropdown && (suggestions.length > 0 || isSearching) && (
            <div className="absolute left-0 right-0 z-20 mt-1.5 max-h-64 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-sm">
              {isSearching && suggestions.length === 0 ? (
                <div className="px-3 py-2.5 text-xs text-slate-500">
                  Đang tra cứu danh mục hoạt chất...
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {suggestions.map((item) => (
                    <li key={`${item.genericName}-${item.source}`}>
                      <button
                        type="button"
                        onClick={() => appendDrug(item.genericName)}
                        className="w-full px-3 py-2.5 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-slate-900">
                            {item.name}
                          </span>
                          <span className="text-xs font-mono text-teal-700 shrink-0">
                            {item.genericName}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {item.drugClass} · {item.source}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Multi-drug List Textarea */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor="medication-list-input"
              className="block text-xs font-medium text-slate-700"
            >
              Ô nhập danh sách thuốc (mỗi dòng 1 thuốc hoặc cách nhau dấu phẩy)
            </label>
            {rawText.trim().length > 0 && (
              <button
                type="button"
                onClick={() => onChangeRawText('')}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-rose-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                <span>Xóa hết</span>
              </button>
            )}
          </div>
          <textarea
            id="medication-list-input"
            rows={5}
            value={rawText}
            onChange={(e) => onChangeRawText(e.target.value)}
            placeholder={'Warfarin\nAmiodarone\nAspirin\nOmeprazole'}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 font-mono leading-relaxed placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
          />
        </div>

        {/* Parsed Queue Summary */}
        <div className="border-t border-slate-100 pt-3">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Hoạt chất nhận diện</span>
            <span className="font-mono tabular-nums font-semibold text-slate-700">
              {parsedDrugs.length} thuốc
            </span>
          </div>
          {parsedDrugs.length > 0 ? (
            <ul className="divide-y divide-slate-100 border border-slate-200 rounded-lg bg-slate-50/60">
              {parsedDrugs.map((drug, idx) => (
                <li
                  key={`${drug}-${idx}`}
                  className="flex items-center justify-between gap-2 px-3 py-1.5 text-xs"
                >
                  <span className="text-slate-800 font-medium truncate">
                    <span className="font-mono tabular-nums text-slate-400 mr-2">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    {drug}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeDrug(drug)}
                    aria-label={`Xóa ${drug}`}
                    className="p-1 text-slate-400 hover:text-rose-700 transition-colors cursor-pointer shrink-0"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-400">
              Cần nhập ít nhất 2 loại thuốc để tiến hành đối chiếu tương tác.
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={parsedDrugs.length < 2 || isAnalyzing}
          className="w-full rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          {isAnalyzing ? 'Đang đối chiếu dữ liệu & phân tích...' : 'Phân tích'}
        </button>
      </form>

      {/* Clinical Case Presets for Pharmacy Students */}
      <section
        id="clinical-cases"
        aria-labelledby="presets-heading"
        className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
      >
        <div>
          <h3 id="presets-heading" className="text-sm font-semibold text-slate-900">
            Ca lâm sàng mẫu (Thực hành Dược)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Chọn nhanh một đơn thuốc điển hình để nạp vào ô nhập liệu
          </p>
        </div>

        <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className="w-full p-3.5 text-left bg-white hover:bg-slate-50 transition-colors cursor-pointer block"
            >
              <div className="text-xs text-teal-700 font-medium">
                {preset.specialty}
              </div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5">
                {preset.title}
              </div>
              <div className="text-xs font-mono text-slate-600 mt-1.5 truncate">
                {preset.drugs.join(' · ')}
              </div>
            </button>
          ))}
        </div>
      </section>
    </aside>
  );
};

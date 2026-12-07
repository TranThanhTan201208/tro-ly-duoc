import { useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { Header } from './components/Header';
import { MedicationInputPanel } from './components/MedicationInputPanel';
import { AnalysisResultsView } from './components/AnalysisResultsView';
import { CLINICAL_CASE_PRESETS } from './data/clinicalPresets';
import type { AnalysisResponse, ClinicalCasePreset } from './types/pharmacology';

const INITIAL_DISCLAIMER =
  'Lưu ý miễn trừ trách nhiệm y khoa: Kết quả phân tích tương tác thuốc từ Trợ lý Dược sĩ lâm sàng AI chỉ phục vụ mục đích học tập, nghiên cứu và tham khảo chuyên môn cho sinh viên Dược. Thông tin không thay thế phán đoán lâm sàng, chẩn đoán hoặc chỉ định điều trị của bác sĩ và dược sĩ điều trị trực tiếp trên người bệnh cụ thể.';

function parseDrugInput(raw: string): string[] {
  const tokens = raw
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  const seen = new Set<string>();
  const unique: string[] = [];
  for (const token of tokens) {
    const key = token.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(token);
    }
  }
  return unique;
}

export default function App() {
  const [rawText, setRawText] = useState<string>(
    'Warfarin\nAmiodarone\nAspirin\nOmeprazole'
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResponse | null>(null);

  const parsedDrugs = useMemo(() => parseDrugInput(rawText), [rawText]);

  const handleAnalyze = async () => {
    if (parsedDrugs.length < 2) {
      setError('Vui lòng nhập ít nhất 2 loại thuốc để phân tích tương tác.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ drugs: parsedDrugs }),
      });

      const data = (await response.json()) as AnalysisResponse & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(
          data.error || 'Không thể hoàn tất phân tích tương tác thuốc.'
        );
      }

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Đã xảy ra lỗi khi kết nối máy chủ phân tích.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectPreset = (preset: ClinicalCasePreset) => {
    setRawText(preset.drugs.join('\n'));
    setError(null);
    setResult(null);
  };

  const handleReset = () => {
    setRawText('');
    setResult(null);
    setError(null);
  };

  return (
    <div id="top" className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Header onReset={handleReset} hasResults={result !== null} />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {/* Hero Intro */}
        <section className="mb-8 max-w-3xl">
          <div className="text-xs font-medium text-teal-700">
            Học phần Dược lâm sàng · Tương tác thuốc &amp; Cảnh giác dược
          </div>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Trợ lý Tra cứu &amp; Cảnh báo Tương tác Thuốc
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Nhập danh sách các thuốc bệnh nhân đang sử dụng để kiểm tra tương tác tiềm ẩn, phân loại mức độ nghiêm trọng và giải thích cơ chế dược động học / dược lực học trên dữ liệu chuẩn NIH RxNav và US FDA OpenFDA.
          </p>
        </section>

        {/* Split Clinical Console */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 xl:col-span-4">
            <MedicationInputPanel
              rawText={rawText}
              onChangeRawText={setRawText}
              parsedDrugs={parsedDrugs}
              onAnalyze={handleAnalyze}
              isAnalyzing={isAnalyzing}
              presets={CLINICAL_CASE_PRESETS}
              onSelectPreset={handleSelectPreset}
            />
          </div>

          <div className="lg:col-span-8 xl:col-span-8 min-w-0">
            {error && (
              <div
                role="alert"
                className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
              >
                <div className="font-semibold">Không thể phân tích đơn thuốc</div>
                <p className="mt-1">{error}</p>
              </div>
            )}

            {isAnalyzing ? (
              <section
                aria-live="polite"
                className="rounded-xl border border-slate-200 bg-white p-8 space-y-5"
              >
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Đang phân tích tương tác thuốc...
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Hệ thống đang chuẩn hóa {parsedDrugs.length} hoạt chất và đối chiếu nhãn thuốc lâm sàng.
                  </p>
                </div>

                <ol className="space-y-3 border-t border-slate-100 pt-4 text-sm text-slate-700">
                  <li className="flex items-center justify-between gap-4">
                    <span>01. Chuẩn hóa tên hoạt chất (INN) &amp; mã RxCUI trên NIH RxNav</span>
                    <span className="font-mono text-xs text-teal-700">Đang xử lý</span>
                  </li>
                  <li className="flex items-center justify-between gap-4">
                    <span>02. Truy xuất mục Drug Interactions từ nhãn thuốc US FDA OpenFDA</span>
                    <span className="font-mono text-xs text-teal-700">Đang xử lý</span>
                  </li>
                  <li className="flex items-center justify-between gap-4">
                    <span>03. Dược sĩ lâm sàng AI phân loại mức độ &amp; cơ chế PK/PD</span>
                    <span className="font-mono text-xs text-slate-400">Chờ tổng hợp</span>
                  </li>
                </ol>
              </section>
            ) : result ? (
              <AnalysisResultsView result={result} />
            ) : (
              <div className="space-y-6">
                <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Quy trình kiểm tra đơn thuốc chuẩn Dược lâm sàng
                    </h2>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      Danh sách thuốc ở khung bên trái đã được nạp sẵn một ca lâm sàng mẫu. Bạn có thể nhấn <strong>Phân tích</strong> ngay hoặc chỉnh sửa danh sách thuốc theo nhu cầu học tập.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3 border-t border-slate-100 pt-5">
                    <div>
                      <div className="text-xs font-mono font-semibold text-teal-700">
                        01. Chuẩn hóa hoạt chất
                      </div>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                        Quy đổi biệt dược hoặc tên tiếng Việt sang hoạt chất chuẩn quốc tế (INN) và đối chiếu mã RxCUI từ NIH NLM RxNav.
                      </p>
                    </div>
                    <div>
                      <div className="text-xs font-mono font-semibold text-teal-700">
                        02. Đối chiếu FDA Label
                      </div>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                        Truy vấn trực tiếp chuyên luận tương tác thuốc và cảnh báo hộp đen (Boxed Warning) từ hệ thống US FDA OpenFDA.
                      </p>
                    </div>
                    <div>
                      <div className="text-xs font-mono font-semibold text-teal-700">
                        03. Giải thích cơ chế PK/PD
                      </div>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                        Phân tầng nguy cơ (Nhẹ, Trung bình, Nghiêm trọng), chỉ rõ enzym chuyển hóa CYP450, thụ thể đích và hướng theo dõi.
                      </p>
                    </div>
                  </div>
                </section>

                {/* Severity Taxonomy Reference */}
                <section className="rounded-xl border border-slate-200 bg-white p-6">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Thang phân loại mức độ nghiêm trọng
                  </h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-lg border border-rose-200 bg-rose-50/40 p-4">
                      <div className="text-xs font-semibold text-rose-800">
                        ✖ Nghiêm trọng
                      </div>
                      <p className="mt-1.5 text-xs text-slate-700 leading-relaxed">
                        Chống chỉ định hoặc nguy cơ cao gây biến cố nặng (xuất huyết, xoắn đỉnh, độc tính cấp). Thường cần tránh phối hợp hoặc thay thế thuốc.
                      </p>
                    </div>
                    <div className="rounded-lg border border-amber-200 bg-amber-50/40 p-4">
                      <div className="text-xs font-semibold text-amber-800">
                        ▲ Trung bình
                      </div>
                      <p className="mt-1.5 text-xs text-slate-700 leading-relaxed">
                        Có thể làm thay đổi nồng độ hoặc đáp ứng điều trị. Cần hiệu chỉnh liều, giãn cách giờ uống hoặc theo dõi xét nghiệm định kỳ.
                      </p>
                    </div>
                    <div className="rounded-lg border border-sky-200 bg-sky-50/40 p-4">
                      <div className="text-xs font-semibold text-sky-800">
                        ● Nhẹ
                      </div>
                      <p className="mt-1.5 text-xs text-slate-700 leading-relaxed">
                        Tác động lâm sàng hạn chế, ít khi phải đổi phác đồ nhưng giúp sinh viên nhận diện rõ cơ chế dược lý nền tảng.
                      </p>
                    </div>
                  </div>
                </section>

                {/* Authoritative Databases Card */}
                <section
                  id="data-sources"
                  className="rounded-xl border border-slate-200 bg-white p-6"
                >
                  <h3 className="text-sm font-semibold text-slate-900">
                    Cơ sở dữ liệu dược lý tích hợp
                  </h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <a
                      href="https://rxnav.nlm.nih.gov/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 hover:bg-slate-50 transition-colors block"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-900">
                        <span>NIH NLM RxNav / RxNorm &amp; RxClass</span>
                        <ExternalLink className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      </div>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                        Chuẩn hóa tên hoạt chất (RxCUI), dạng bào chế và phân nhóm dược lý chính thống (EPC/MOA/ATC).
                      </p>
                    </a>
                    <a
                      href="https://open.fda.gov/apis/drug/label/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 hover:bg-slate-50 transition-colors block"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-900">
                        <span>US FDA OpenFDA &amp; NIH DailyMed</span>
                        <ExternalLink className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      </div>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                        Truy xuất trực tiếp mục tương tác thuốc (Drug Interactions) và cảnh báo hộp đen từ nhãn thuốc lưu hành.
                      </p>
                    </a>
                  </div>
                </section>

                <section
                  id="medical-disclaimer"
                  className="rounded-xl border border-slate-300 bg-slate-100/80 p-5"
                >
                  <h3 className="text-xs font-semibold text-slate-900">
                    Cảnh báo miễn trừ trách nhiệm y khoa
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-700 leading-relaxed">
                    {INITIAL_DISCLAIMER}
                  </p>
                </section>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  fetchAuthoritativeDrugRecords,
  resolveGlossaryName,
  suggestDrugs,
} from './server/pharmacologyDb.ts';
import type { AnalysisResponse, StandardizedDrug } from './src/types/pharmacology.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra mục Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const MEDICAL_DISCLAIMER =
  'Lưu ý miễn trừ trách nhiệm y khoa: Kết quả phân tích tương tác thuốc từ Trợ lý Dược sĩ lâm sàng AI chỉ phục vụ mục đích học tập, nghiên cứu và tham khảo chuyên môn cho sinh viên Dược. Thông tin không thay thế phán đoán lâm sàng, chẩn đoán hoặc chỉ định điều trị của bác sĩ và dược sĩ điều trị trực tiếp trên người bệnh cụ thể.';

async function callWithRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        msg.includes('503') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('429') ||
        msg.includes('RESOURCE_EXHAUSTED');
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      const delayMs = attempt === 1 ? 700 : 1600;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

function formatApiErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  if (raw.includes('503') || raw.includes('UNAVAILABLE')) {
    return 'Hệ thống AI phân tích đang có lưu lượng truy cập cao tạm thời (503). Vui lòng nhấn "Phân tích" lại sau vài giây.';
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return 'Hạn mức gọi API tạm thời đã đạt giới hạn (429). Vui lòng thử lại sau giây lát hoặc kiểm tra hạn mức API key trong Settings > Secrets.';
  }
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED')) {
    return 'API key chưa hợp lệ hoặc thiếu quyền truy cập. Vui lòng kiểm tra mục Settings > Secrets.';
  }
  return raw || 'Lỗi phân tích tương tác thuốc.';
}

async function normalizeDrugInputs(
  ai: GoogleGenAI,
  rawDrugs: string[]
): Promise<Array<{ inputName: string; genericName: string; vietnameseName: string }>> {
  const unresolved: string[] = [];
  const quickMap = new Map<string, string>();

  for (const raw of rawDrugs) {
    const matched = resolveGlossaryName(raw);
    if (matched) {
      quickMap.set(raw, matched);
    } else {
      unresolved.push(raw);
    }
  }

  if (unresolved.length === 0) {
    return rawDrugs.map((inputName) => {
      const genericName = quickMap.get(inputName) ?? inputName;
      return {
        inputName,
        genericName,
        vietnameseName: genericName,
      };
    });
  }

  const normResponse = await callWithRetry(() =>
    ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Chuẩn hóa tên các thuốc sau (có thể là biệt dược, tiếng Việt hoặc viết tắt) sang tên hoạt chất chuẩn quốc tế (INN/USAN tiếng Anh) để tra cứu trên cơ sở dữ liệu NIH RxNorm và US FDA OpenFDA. Nếu thuốc chứa nhiều thành phần (ví dụ Augmentin), tách thành hoạt chất chính hoặc giữ chuỗi chuẩn rõ ràng.\nDanh sách: ${JSON.stringify(
        unresolved
      )}`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              inputName: { type: Type.STRING },
              genericName: {
                type: Type.STRING,
                description: 'Tên hoạt chất chuẩn tiếng Anh (INN/USAN), ví dụ: Acetaminophen, Clopidogrel.',
              },
              vietnameseName: {
                type: Type.STRING,
                description: 'Tên hoạt chất thông dụng trong giảng dạy Dược tại Việt Nam.',
              },
            },
            required: ['inputName', 'genericName', 'vietnameseName'],
          },
        },
      },
    })
  );

  const parsed = JSON.parse((normResponse.text ?? '[]').trim()) as Array<{
    inputName: string;
    genericName: string;
    vietnameseName: string;
  }>;

  const llmMap = new Map(
    parsed.map((p) => [p.inputName.trim().toLowerCase(), p])
  );

  return rawDrugs.map((inputName) => {
    const quick = quickMap.get(inputName);
    if (quick) {
      return {
        inputName,
        genericName: quick,
        vietnameseName: quick,
      };
    }
    const found = llmMap.get(inputName.trim().toLowerCase());
    return {
      inputName,
      genericName: found?.genericName?.trim() || inputName,
      vietnameseName: found?.vietnameseName?.trim() || found?.genericName?.trim() || inputName,
    };
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/drugs/suggest', async (req, res) => {
    try {
      const q = typeof req.query.q === 'string' ? req.query.q : '';
      const suggestions = await suggestDrugs(q);
      res.json({ suggestions });
    } catch (error) {
      console.error('Drug suggest error:', error);
      res.status(500).json({ error: 'Không thể tải gợi ý thuốc lúc này.' });
    }
  });

  app.post('/api/analyze', async (req, res) => {
    try {
      const rawInput = req.body?.drugs;
      if (!Array.isArray(rawInput)) {
        res.status(400).json({ error: 'Danh sách thuốc không hợp lệ.' });
        return;
      }

      const cleanedDrugs = Array.from(
        new Set(
          rawInput
            .map((item) => (typeof item === 'string' ? item.trim() : ''))
            .filter((item) => item.length > 0)
        )
      ).slice(0, 15);

      if (cleanedDrugs.length < 2) {
        res.status(400).json({
          error: 'Vui lòng nhập ít nhất 2 loại thuốc để phân tích tương tác.',
        });
        return;
      }

      const ai = getGeminiClient();

      // Step 1: Normalize drug names to standard INN/USAN
      const normalized = await normalizeDrugInputs(ai, cleanedDrugs);
      const uniqueGenerics = Array.from(
        new Set(normalized.map((d) => d.genericName))
      );

      // Step 2: Query real authoritative pharmacology databases (NIH RxNav & US FDA OpenFDA)
      const dbRecords = await fetchAuthoritativeDrugRecords(uniqueGenerics);
      const dbByGeneric = new Map(
        dbRecords.map((r) => [r.genericName.toLowerCase(), r])
      );

      // Build grounded evidence context for the Clinical Pharmacist AI Agent
      const groundedContext = normalized.map((item) => {
        const rec = dbByGeneric.get(item.genericName.toLowerCase());
        return {
          inputName: item.inputName,
          genericName: item.genericName,
          vietnameseName: item.vietnameseName,
          rxcui: rec?.rxcui ?? null,
          nihRxClasses: rec?.rxClasses ?? [],
          fdaLabelUrl: rec?.fdaLabelUrl ?? null,
          fdaBoxedWarning: rec?.fdaBoxedWarningText ?? null,
          fdaDrugInteractionsSection: rec?.fdaDrugInteractionsText ?? null,
          fdaClinicalPharmacology: rec?.fdaClinicalPharmacologyText ?? null,
        };
      });

      // Step 3: Clinical Pharmacist AI Agent structured analysis
      const analysisPrompt = `Bạn là một Dược sĩ lâm sàng (Clinical Pharmacist) và giảng viên Dược lâm sàng giàu kinh nghiệm đang hướng dẫn sinh viên Dược.

Hãy kiểm tra toàn diện tất cả các cặp tương tác thuốc tiềm ẩn (và các tương tác cộng hợp / trùng lặp nhóm tác dụng có ý nghĩa lâm sàng) trong danh sách thuốc bệnh nhân đang dùng dưới đây.

Dữ liệu tham chiếu thực tế vừa truy xuất từ Cơ sở dữ liệu NIH NLM RxNav và Nhãn thuốc US FDA (OpenFDA):
${JSON.stringify(groundedContext, null, 2)}

YÊU CẦU CHUYÊN MÔN:
1. Với mỗi thuốc trong danh sách:
   - Cung cấp \`drugClass\` (phân nhóm dược lý chính xác bằng tiếng Việt, kết hợp thông tin từ NIH RxClass nếu có).
   - Cung cấp \`metabolismPathway\` ngắn gọn (ví dụ: "Chuyển hóa CYP2C9, CYP3A4 · Gắn protein 99% · Thải trừ thận").
2. Kiểm tra từng cặp thuốc có tương tác lâm sàng đáng chú ý:
   - Phân loại mức độ nghiêm trọng CHÍNH XÁC theo 3 mức: "Nghiêm trọng", "Trung bình", hoặc "Nhẹ".
     + "Nghiêm trọng": Chống chỉ định hoặc nguy cơ đe dọa tính mạng/tổn thương cơ quan (xuất huyết nặng, xoắn đỉnh QT kéo dài, suy thận cấp, ngộ độc thuốc khoảng điều trị hẹp, hạ huyết áp tụt sâu...), cần tránh phối hợp hoặc can thiệp ngay.
     + "Trung bình": Cần thận trọng, hiệu chỉnh liều, giãn cách thời điểm uống hoặc theo dõi xét nghiệm/lâm sàng chặt chẽ.
     + "Nhẹ": Ảnh hưởng lâm sàng hạn chế, ít khi cần thay đổi phác đồ nhưng sinh viên Dược cần biết cơ chế.
   - Phân loại \`mechanismType\`: "Dược động học (PK)", "Dược lực học (PD)", hoặc "Cả hai (PK & PD)".
   - \`mechanismSummary\`: Giải thích cơ chế ngắn gọn, súc tích, chuẩn xác về mặt dược lý (nêu rõ enzym CYP450, P-gp, OATP1B1, tạo phức chelat, cạnh tranh gắn protein huyết tương, hiệp đồng thụ thể/độc tính...).
   - \`clinicalConsequence\`: Nguy cơ / biểu hiện lâm sàng cụ thể trên bệnh nhân.
   - \`management\`: Khuyến cáo xử trí thực tế cho dược sĩ (đổi thuốc thay thế, giảm liều, giãn cách ≥ 2 giờ, theo dõi INR / K+ / ECG QTc / creatinin...).
   - \`evidenceSource\`: Ghi rõ nguồn đối chiếu (ưu tiên "US FDA Drug Label (OpenFDA)" nếu đoạn \`fdaDrugInteractionsSection\` ở trên có đề cập tương tác này, hoặc "NIH NLM RxNav / DailyMed" hoặc "Dược lâm sàng & Tương tác thuốc chuẩn (Lexicomp/Stockley)").
   - \`databaseEvidenceSnippet\`: Nếu đoạn \`fdaDrugInteractionsSection\` hoặc \`fdaBoxedWarning\` từ dữ liệu OpenFDA ở trên có câu liên quan trực tiếp đến cặp thuốc/nhóm thuốc này, hãy trích dẫn 1 câu ngắn nguyên văn tiếng Anh (tối đa 220 ký tự) hoặc tóm tắt đối chiếu; nếu không có trong đoạn trích, trả về null.
3. Nếu danh sách thuốc thực sự KHÔNG có tương tác nào có ý nghĩa lâm sàng, trả về mảng \`interactions\` rỗng và giải thích rõ trong \`overallRiskSummary\`.
4. \`overallRiskSummary\`: Tóm tắt nhận định tổng thể đơn thuốc (2-3 câu ngắn gọn, thực tế).
5. \`studyPearl\`: 1 ghi chú "Góc học tập Dược lâm sàng" súc tích giúp sinh viên Dược ghi nhớ quy luật cơ chế nổi bật nhất trong đơn thuốc này.`;

      const aiResponse = await callWithRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: analysisPrompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                drugProfiles: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      genericName: { type: Type.STRING },
                      drugClass: { type: Type.STRING },
                      metabolismPathway: { type: Type.STRING },
                    },
                    required: ['genericName', 'drugClass', 'metabolismPathway'],
                  },
                },
                interactions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      drugA: { type: Type.STRING },
                      drugB: { type: Type.STRING },
                      severity: {
                        type: Type.STRING,
                        enum: ['Nghiêm trọng', 'Trung bình', 'Nhẹ'],
                      },
                      mechanismType: {
                        type: Type.STRING,
                        enum: [
                          'Dược động học (PK)',
                          'Dược lực học (PD)',
                          'Cả hai (PK & PD)',
                        ],
                      },
                      mechanismSummary: { type: Type.STRING },
                      clinicalConsequence: { type: Type.STRING },
                      management: { type: Type.STRING },
                      evidenceSource: { type: Type.STRING },
                      databaseEvidenceSnippet: {
                        type: Type.STRING,
                        nullable: true,
                      },
                    },
                    required: [
                      'drugA',
                      'drugB',
                      'severity',
                      'mechanismType',
                      'mechanismSummary',
                      'clinicalConsequence',
                      'management',
                      'evidenceSource',
                    ],
                  },
                },
                overallRiskSummary: { type: Type.STRING },
                studyPearl: { type: Type.STRING },
              },
              required: [
                'drugProfiles',
                'interactions',
                'overallRiskSummary',
                'studyPearl',
              ],
            },
          },
        })
      );

      const parsed = JSON.parse((aiResponse.text ?? '{}').trim()) as {
        drugProfiles?: Array<{
          genericName: string;
          drugClass: string;
          metabolismPathway: string;
        }>;
        interactions?: Array<{
          drugA: string;
          drugB: string;
          severity: 'Nghiêm trọng' | 'Trung bình' | 'Nhẹ';
          mechanismType:
            | 'Dược động học (PK)'
            | 'Dược lực học (PD)'
            | 'Cả hai (PK & PD)';
          mechanismSummary: string;
          clinicalConsequence: string;
          management: string;
          evidenceSource: string;
          databaseEvidenceSnippet?: string | null;
        }>;
        overallRiskSummary?: string;
        studyPearl?: string;
      };

      const profileByGeneric = new Map(
        (parsed.drugProfiles ?? []).map((p) => [p.genericName.toLowerCase(), p])
      );

      const drugs: StandardizedDrug[] = normalized.map((item) => {
        const rec = dbByGeneric.get(item.genericName.toLowerCase());
        const prof = profileByGeneric.get(item.genericName.toLowerCase());
        return {
          inputName: item.inputName,
          genericName: item.genericName,
          vietnameseName: item.vietnameseName,
          rxcui: rec?.rxcui ?? null,
          drugClass:
            prof?.drugClass ||
            (rec?.rxClasses.length ? rec.rxClasses.join(', ') : 'Đang phân loại'),
          metabolismPathway: prof?.metabolismPathway || 'Xem chuyên luận dược lý',
          fdaLabelUrl: rec?.fdaLabelUrl ?? null,
          fdaBoxedWarning: rec?.fdaBoxedWarningText
            ? rec.fdaBoxedWarningText.slice(0, 260)
            : null,
          databasesChecked: rec?.databasesChecked ?? [],
        };
      });

      const severityOrder = {
        'Nghiêm trọng': 0,
        'Trung bình': 1,
        'Nhẹ': 2,
      } as const;

      const interactions = (parsed.interactions ?? [])
        .map((ix, idx) => ({
          id: `ix-${idx + 1}`,
          drugA: ix.drugA,
          drugB: ix.drugB,
          severity: ix.severity,
          mechanismType: ix.mechanismType,
          mechanismSummary: ix.mechanismSummary,
          clinicalConsequence: ix.clinicalConsequence,
          management: ix.management,
          evidenceSource: ix.evidenceSource,
          databaseEvidenceSnippet: ix.databaseEvidenceSnippet || null,
        }))
        .sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

      const rxNavMatchedCount = dbRecords.filter((r) => r.rxcui !== null).length;
      const openFdaMatchedCount = dbRecords.filter(
        (r) => r.fdaDrugInteractionsText !== null || r.fdaLabelUrl !== null
      ).length;

      const responsePayload: AnalysisResponse = {
        drugs,
        interactions,
        overallRiskSummary:
          parsed.overallRiskSummary ||
          'Đã hoàn tất phân tích tương tác thuốc cho đơn thuốc.',
        studyPearl:
          parsed.studyPearl ||
          'Luôn kiểm tra đồng thời tương tác dược động học (CYP450, P-gp) và dược lực học (hiệp đồng độc tính hoặc đối kháng tác dụng).',
        databaseSources: [
          {
            name: 'NIH NLM RxNav / RxNorm',
            status: rxNavMatchedCount === dbRecords.length ? 'verified' : 'partial',
            detail: `Chuẩn hóa ${rxNavMatchedCount}/${dbRecords.length} hoạt chất theo mã RxCUI & phân nhóm RxClass`,
            url: 'https://rxnav.nlm.nih.gov/',
          },
          {
            name: 'US FDA OpenFDA Drug Label',
            status: openFdaMatchedCount > 0 ? 'verified' : 'partial',
            detail: `Đối chiếu nhãn thuốc chính thức (${openFdaMatchedCount}/${dbRecords.length} chuyên luận FDA/DailyMed)`,
            url: 'https://open.fda.gov/apis/drug/label/',
          },
          {
            name: 'Dược sĩ lâm sàng AI (Phân tích cơ chế PK/PD)',
            status: 'verified',
            detail: 'Tổng hợp mức độ nghiêm trọng, cơ chế dược lý và hướng dẫn theo dõi',
            url: 'https://dailymed.nlm.nih.gov/dailymed/',
          },
        ],
        disclaimer: MEDICAL_DISCLAIMER,
        analyzedAt: new Date().toISOString(),
      };

      res.json(responsePayload);
    } catch (error) {
      console.error('Analyze error:', error);
      res.status(500).json({ error: formatApiErrorMessage(error) });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PharmCheck Clinical server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

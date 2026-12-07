import type { DrugSuggestion } from '../src/types/pharmacology.ts';

export interface ExternalDrugRecord {
  genericName: string;
  rxcui: string | null;
  rxClasses: string[];
  fdaLabelUrl: string | null;
  fdaDrugInteractionsText: string | null;
  fdaBoxedWarningText: string | null;
  fdaClinicalPharmacologyText: string | null;
  databasesChecked: string[];
}

export const COMMON_DRUG_GLOSSARY: Array<{
  name: string;
  genericName: string;
  drugClass: string;
  aliases: string[];
}> = [
  {
    name: 'Warfarin',
    genericName: 'Warfarin',
    drugClass: 'Thuốc chống đông kháng Vitamin K',
    aliases: ['warfarin', 'coumadin', 'sintrom'],
  },
  {
    name: 'Acenocoumarol',
    genericName: 'Acenocoumarol',
    drugClass: 'Thuốc chống đông kháng Vitamin K',
    aliases: ['acenocoumarol', 'sintrom'],
  },
  {
    name: 'Aspirin (Acid acetylsalicylic)',
    genericName: 'Aspirin',
    drugClass: 'Kháng kết tập tiểu cầu / NSAID',
    aliases: ['aspirin', 'acetylsalicylic acid', 'asa', 'aspirin 81'],
  },
  {
    name: 'Clopidogrel',
    genericName: 'Clopidogrel',
    drugClass: 'Kháng kết tập tiểu cầu (ức chế P2Y12)',
    aliases: ['clopidogrel', 'plavix'],
  },
  {
    name: 'Omeprazole',
    genericName: 'Omeprazole',
    drugClass: 'Ức chế bơm proton (PPI)',
    aliases: ['omeprazole', 'omeprazol', 'losec'],
  },
  {
    name: 'Esomeprazole',
    genericName: 'Esomeprazole',
    drugClass: 'Ức chế bơm proton (PPI)',
    aliases: ['esomeprazole', 'esomeprazol', 'nexium'],
  },
  {
    name: 'Pantoprazole',
    genericName: 'Pantoprazole',
    drugClass: 'Ức chế bơm proton (PPI)',
    aliases: ['pantoprazole', 'pantoprazol', 'controloc'],
  },
  {
    name: 'Amiodarone',
    genericName: 'Amiodarone',
    drugClass: 'Chống loạn nhịp nhóm III',
    aliases: ['amiodarone', 'amiodaron', 'cordarone'],
  },
  {
    name: 'Digoxin',
    genericName: 'Digoxin',
    drugClass: 'Glycosid trợ tim',
    aliases: ['digoxin', 'lanoxin'],
  },
  {
    name: 'Simvastatin',
    genericName: 'Simvastatin',
    drugClass: 'Statin hạ lipid máu (HMG-CoA)',
    aliases: ['simvastatin', 'zocor'],
  },
  {
    name: 'Atorvastatin',
    genericName: 'Atorvastatin',
    drugClass: 'Statin hạ lipid máu (HMG-CoA)',
    aliases: ['atorvastatin', 'lipitor'],
  },
  {
    name: 'Rosuvastatin',
    genericName: 'Rosuvastatin',
    drugClass: 'Statin hạ lipid máu (HMG-CoA)',
    aliases: ['rosuvastatin', 'crestor'],
  },
  {
    name: 'Amlodipine',
    genericName: 'Amlodipine',
    drugClass: 'Chẹn kênh calci (DHP)',
    aliases: ['amlodipine', 'amlodipin', 'amlor', 'norvasc'],
  },
  {
    name: 'Lisinopril',
    genericName: 'Lisinopril',
    drugClass: 'Ức chế men chuyển (ACEi)',
    aliases: ['lisinopril', 'zestril'],
  },
  {
    name: 'Enalapril',
    genericName: 'Enalapril',
    drugClass: 'Ức chế men chuyển (ACEi)',
    aliases: ['enalapril', 'renitec'],
  },
  {
    name: 'Losartan',
    genericName: 'Losartan',
    drugClass: 'Chẹn thụ thể Angiotensin II (ARB)',
    aliases: ['losartan', 'cozaar'],
  },
  {
    name: 'Furosemide',
    genericName: 'Furosemide',
    drugClass: 'Lợi tiểu quai',
    aliases: ['furosemide', 'furosemid', 'lasix'],
  },
  {
    name: 'Spironolactone',
    genericName: 'Spironolactone',
    drugClass: 'Lợi tiểu giữ kali (kháng Aldosterone)',
    aliases: ['spironolactone', 'spironolacton', 'aldactone'],
  },
  {
    name: 'Metformin',
    genericName: 'Metformin',
    drugClass: 'Biguanid điều trị đái tháo đường',
    aliases: ['metformin', 'glucophage'],
  },
  {
    name: 'Paracetamol (Acetaminophen)',
    genericName: 'Acetaminophen',
    drugClass: 'Giảm đau, hạ sốt',
    aliases: ['paracetamol', 'acetaminophen', 'panadol', 'efferalgan', 'hapacol', 'tylenol'],
  },
  {
    name: 'Ibuprofen',
    genericName: 'Ibuprofen',
    drugClass: 'Kháng viêm không steroid (NSAID)',
    aliases: ['ibuprofen', 'brufen', 'advil'],
  },
  {
    name: 'Diclofenac',
    genericName: 'Diclofenac',
    drugClass: 'Kháng viêm không steroid (NSAID)',
    aliases: ['diclofenac', 'voltaren'],
  },
  {
    name: 'Meloxicam',
    genericName: 'Meloxicam',
    drugClass: 'NSAID ưu tiên COX-2',
    aliases: ['meloxicam', 'mobic'],
  },
  {
    name: 'Celecoxib',
    genericName: 'Celecoxib',
    drugClass: 'NSAID ức chế chọn lọc COX-2',
    aliases: ['celecoxib', 'celebrex'],
  },
  {
    name: 'Clarithromycin',
    genericName: 'Clarithromycin',
    drugClass: 'Kháng sinh Macrolid',
    aliases: ['clarithromycin', 'klacid'],
  },
  {
    name: 'Erythromycin',
    genericName: 'Erythromycin',
    drugClass: 'Kháng sinh Macrolid',
    aliases: ['erythromycin', 'erythromycine'],
  },
  {
    name: 'Azithromycin',
    genericName: 'Azithromycin',
    drugClass: 'Kháng sinh Macrolid',
    aliases: ['azithromycin', 'zithromax'],
  },
  {
    name: 'Ciprofloxacin',
    genericName: 'Ciprofloxacin',
    drugClass: 'Kháng sinh Fluoroquinolon',
    aliases: ['ciprofloxacin', 'cipro'],
  },
  {
    name: 'Levofloxacin',
    genericName: 'Levofloxacin',
    drugClass: 'Kháng sinh Fluoroquinolon',
    aliases: ['levofloxacin', 'tavanic'],
  },
  {
    name: 'Fluconazole',
    genericName: 'Fluconazole',
    drugClass: 'Kháng nấm nhóm Azol',
    aliases: ['fluconazole', 'fluconazol', 'diflucan'],
  },
  {
    name: 'Rifampin (Rifampicin)',
    genericName: 'Rifampin',
    drugClass: 'Kháng lao / Cảm ứng men gan mạnh',
    aliases: ['rifampicin', 'rifampin'],
  },
  {
    name: 'Carbamazepine',
    genericName: 'Carbamazepine',
    drugClass: 'Chống động kinh / Cảm ứng CYP',
    aliases: ['carbamazepine', 'tegretol'],
  },
  {
    name: 'Phenytoin',
    genericName: 'Phenytoin',
    drugClass: 'Chống động kinh',
    aliases: ['phenytoin', 'dihydan'],
  },
  {
    name: 'Valproic Acid',
    genericName: 'Valproic acid',
    drugClass: 'Chống động kinh / Ổn định khí sắc',
    aliases: ['valproate', 'valproic acid', 'depakine', 'natri valproat'],
  },
  {
    name: 'Escitalopram',
    genericName: 'Escitalopram',
    drugClass: 'Chống trầm cảm SSRI',
    aliases: ['escitalopram', 'lexapro', 'cipralex'],
  },
  {
    name: 'Sertraline',
    genericName: 'Sertraline',
    drugClass: 'Chống trầm cảm SSRI',
    aliases: ['sertraline', 'zoloft'],
  },
  {
    name: 'Fluoxetine',
    genericName: 'Fluoxetine',
    drugClass: 'Chống trầm cảm SSRI',
    aliases: ['fluoxetine', 'prozac'],
  },
  {
    name: 'Ondansetron',
    genericName: 'Ondansetron',
    drugClass: 'Chống nôn đối kháng 5-HT3',
    aliases: ['ondansetron', 'zofran'],
  },
  {
    name: 'Domperidone',
    genericName: 'Domperidone',
    drugClass: 'Trợ vận động tiêu hóa / Chống nôn',
    aliases: ['domperidone', 'motilium'],
  },
  {
    name: 'Theophylline',
    genericName: 'Theophylline',
    drugClass: 'Giãn phế quản nhóm Xanthine',
    aliases: ['theophylline', 'theophylin'],
  },
  {
    name: 'Sildenafil',
    genericName: 'Sildenafil',
    drugClass: 'Ức chế PDE-5',
    aliases: ['sildenafil', 'viagra'],
  },
  {
    name: 'Nitroglycerin',
    genericName: 'Nitroglycerin',
    drugClass: 'Nitrat giãn mạch vành',
    aliases: ['nitroglycerin', 'nitromint'],
  },
  {
    name: 'Isosorbide mononitrate',
    genericName: 'Isosorbide mononitrate',
    drugClass: 'Nitrat giãn mạch vành',
    aliases: ['isosorbide', 'isosorbide mononitrate', 'imdur'],
  },
  {
    name: 'Levothyroxine',
    genericName: 'Levothyroxine',
    drugClass: 'Hormon tuyến giáp',
    aliases: ['levothyroxine', 'levothyrox', 'berlthyrox'],
  },
  {
    name: 'Calcium carbonate',
    genericName: 'Calcium carbonate',
    drugClass: 'Bổ sung Calci / Kháng acid',
    aliases: ['calcium', 'calci', 'calcium carbonate', 'canxi'],
  },
  {
    name: 'Ferrous sulfate (Sắt)',
    genericName: 'Ferrous sulfate',
    drugClass: 'Bổ sung Sắt',
    aliases: ['iron', 'ferrous', 'ferrous sulfate', 'sắt', 'tardyferon'],
  },
  {
    name: 'Allopurinol',
    genericName: 'Allopurinol',
    drugClass: 'Ức chế Xanthine oxidase (Gout)',
    aliases: ['allopurinol', 'zyloric'],
  },
  {
    name: 'Colchicine',
    genericName: 'Colchicine',
    drugClass: 'Điều trị Gout cấp',
    aliases: ['colchicine', 'colchicin'],
  },
  {
    name: 'Prednisolone',
    genericName: 'Prednisolone',
    drugClass: 'Corticosteroid toàn thân',
    aliases: ['prednisolone', 'prednisolon'],
  },
  {
    name: 'Methylprednisolone',
    genericName: 'Methylprednisolone',
    drugClass: 'Corticosteroid toàn thân',
    aliases: ['methylprednisolone', 'medrol'],
  },
  {
    name: 'Lithium',
    genericName: 'Lithium',
    drugClass: 'Ổn định khí sắc',
    aliases: ['lithium', 'lithium carbonate'],
  },
  {
    name: 'Tramadol',
    genericName: 'Tramadol',
    drugClass: 'Giảm đau Opioid yếu',
    aliases: ['tramadol', 'ultracet'],
  },
  {
    name: 'Metronidazole',
    genericName: 'Metronidazole',
    drugClass: 'Kháng sinh Nitroimidazol',
    aliases: ['metronidazole', 'flagyl'],
  },
  {
    name: 'Amoxicillin',
    genericName: 'Amoxicillin',
    drugClass: 'Kháng sinh Beta-lactam (Penicillin)',
    aliases: ['amoxicillin', 'augmentin'],
  },
  {
    name: 'Ketoconazole',
    genericName: 'Ketoconazole',
    drugClass: 'Kháng nấm Azol (ức chế CYP3A4 mạnh)',
    aliases: ['ketoconazole', 'nizoral'],
  },
];

export function resolveGlossaryName(rawInput: string): string | null {
  const normalized = rawInput.trim().toLowerCase();
  for (const item of COMMON_DRUG_GLOSSARY) {
    if (
      item.genericName.toLowerCase() === normalized ||
      item.aliases.some((alias) => alias === normalized)
    ) {
      return item.genericName;
    }
  }
  return null;
}

export async function suggestDrugs(query: string): Promise<DrugSuggestion[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const localMatches: DrugSuggestion[] = COMMON_DRUG_GLOSSARY.filter(
    (d) =>
      d.name.toLowerCase().includes(q) ||
      d.genericName.toLowerCase().includes(q) ||
      d.aliases.some((a) => a.includes(q))
  )
    .slice(0, 6)
    .map((d) => ({
      name: d.name,
      genericName: d.genericName,
      drugClass: d.drugClass,
      source: 'Danh mục Dược lâm sàng',
    }));

  try {
    const url = `https://clinicaltables.nlm.nih.gov/api/rxterms/v3/search?terms=${encodeURIComponent(
      q
    )}&ef=STRENGTHS_AND_FORMS,DISPLAY_NAME&maxList=6`;
    const res = await fetch(url, { signal: AbortSignal.timeout(2500) });
    if (res.ok) {
      const data = (await res.json()) as [
        number,
        string[],
        Record<string, unknown>,
        string[][]
      ];
      const names = Array.isArray(data?.[1]) ? data[1] : [];
      const seen = new Set(localMatches.map((m) => m.genericName.toLowerCase()));
      for (const rawName of names) {
        const cleanGeneric = rawName.replace(/\s*\([^)]*\)\s*/g, '').trim();
        if (!cleanGeneric || seen.has(cleanGeneric.toLowerCase())) continue;
        seen.add(cleanGeneric.toLowerCase());
        localMatches.push({
          name: rawName,
          genericName: cleanGeneric,
          drugClass: 'NIH NLM RxTerms',
          source: 'RxTerms (NIH)',
        });
      }
    }
  } catch {
    // Graceful fallback to local glossary
  }

  return localMatches.slice(0, 8);
}

async function fetchRxNavData(genericName: string): Promise<{
  rxcui: string | null;
  rxClasses: string[];
}> {
  let rxcui: string | null = null;
  const rxClasses: string[] = [];

  try {
    const exactRes = await fetch(
      `https://rxnav.nlm.nih.gov/REST/rxcui.json?name=${encodeURIComponent(
        genericName
      )}&search=2`,
      { signal: AbortSignal.timeout(4000) }
    );
    if (exactRes.ok) {
      const exactJson = (await exactRes.json()) as {
        idGroup?: { rxnormId?: string[] };
      };
      rxcui = exactJson?.idGroup?.rxnormId?.[0] ?? null;
    }

    if (!rxcui) {
      const approxRes = await fetch(
        `https://rxnav.nlm.nih.gov/REST/approximateTerm.json?term=${encodeURIComponent(
          genericName
        )}&maxEntries=1`,
        { signal: AbortSignal.timeout(4000) }
      );
      if (approxRes.ok) {
        const approxJson = (await approxRes.json()) as {
          approximateGroup?: { candidate?: Array<{ rxcui?: string }> };
        };
        rxcui = approxJson?.approximateGroup?.candidate?.[0]?.rxcui ?? null;
      }
    }

    if (rxcui) {
      const classRes = await fetch(
        `https://rxnav.nlm.nih.gov/REST/rxclass/class/byRxcui.json?rxcui=${encodeURIComponent(
          rxcui
        )}`,
        { signal: AbortSignal.timeout(4000) }
      );
      if (classRes.ok) {
        const classJson = (await classRes.json()) as {
          rxclassDrugInfoList?: {
            rxclassDrugInfo?: Array<{
              rxclassMinConceptItem?: { className?: string; classType?: string };
            }>;
          };
        };
        const items = classJson?.rxclassDrugInfoList?.rxclassDrugInfo ?? [];
        const unique = new Set<string>();
        for (const item of items) {
          const type = item.rxclassMinConceptItem?.classType;
          const name = item.rxclassMinConceptItem?.className;
          if (name && (type === 'EPC' || type === 'MOA' || type === 'ATC1-4')) {
            unique.add(name);
          }
          if (unique.size >= 4) break;
        }
        rxClasses.push(...unique);
      }
    }
  } catch {
    // External timeout/error handled gracefully
  }

  return { rxcui, rxClasses };
}

async function fetchOpenFdaLabel(genericName: string): Promise<{
  fdaLabelUrl: string | null;
  fdaDrugInteractionsText: string | null;
  fdaBoxedWarningText: string | null;
  fdaClinicalPharmacologyText: string | null;
}> {
  try {
    const clean = genericName.replace(/"/g, '').trim();
    const query = `openfda.generic_name:"${clean}"+OR+openfda.substance_name:"${clean}"`;
    const url = `https://api.fda.gov/drug/label.json?search=${encodeURIComponent(
      query
    ).replace(/%2B/g, '+')}&limit=1`;

    let res = await fetch(url, { signal: AbortSignal.timeout(4500) });
    if (!res.ok) {
      const fallbackUrl = `https://api.fda.gov/drug/label.json?search=${encodeURIComponent(
        clean
      )}&limit=1`;
      res = await fetch(fallbackUrl, { signal: AbortSignal.timeout(4500) });
    }

    if (!res.ok) {
      return {
        fdaLabelUrl: null,
        fdaDrugInteractionsText: null,
        fdaBoxedWarningText: null,
        fdaClinicalPharmacologyText: null,
      };
    }

    const json = (await res.json()) as {
      results?: Array<{
        set_id?: string;
        openfda?: { spl_set_id?: string[] };
        drug_interactions?: string[];
        boxed_warning?: string[];
        clinical_pharmacology?: string[];
      }>;
    };

    const first = json?.results?.[0];
    if (!first) {
      return {
        fdaLabelUrl: null,
        fdaDrugInteractionsText: null,
        fdaBoxedWarningText: null,
        fdaClinicalPharmacologyText: null,
      };
    }

    const setId = first.set_id ?? first.openfda?.spl_set_id?.[0] ?? null;
    const fdaLabelUrl = setId
      ? `https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${setId}`
      : `https://api.fda.gov/drug/label.json?search=${encodeURIComponent(clean)}&limit=1`;

    const interactionsRaw = first.drug_interactions?.[0] ?? null;
    const boxedRaw = first.boxed_warning?.[0] ?? null;
    const pharmRaw = first.clinical_pharmacology?.[0] ?? null;

    return {
      fdaLabelUrl,
      fdaDrugInteractionsText: interactionsRaw ? interactionsRaw.slice(0, 3200) : null,
      fdaBoxedWarningText: boxedRaw ? boxedRaw.slice(0, 800) : null,
      fdaClinicalPharmacologyText: pharmRaw ? pharmRaw.slice(0, 1200) : null,
    };
  } catch {
    return {
      fdaLabelUrl: null,
      fdaDrugInteractionsText: null,
      fdaBoxedWarningText: null,
      fdaClinicalPharmacologyText: null,
    };
  }
}

export async function fetchAuthoritativeDrugRecords(
  genericNames: string[]
): Promise<ExternalDrugRecord[]> {
  return Promise.all(
    genericNames.map(async (genericName) => {
      const [rxNav, fda] = await Promise.all([
        fetchRxNavData(genericName),
        fetchOpenFdaLabel(genericName),
      ]);

      const databasesChecked: string[] = [];
      if (rxNav.rxcui || rxNav.rxClasses.length > 0) {
        databasesChecked.push('NIH NLM RxNav');
      }
      if (fda.fdaDrugInteractionsText || fda.fdaLabelUrl) {
        databasesChecked.push('US FDA OpenFDA Label');
      }

      return {
        genericName,
        rxcui: rxNav.rxcui,
        rxClasses: rxNav.rxClasses,
        fdaLabelUrl: fda.fdaLabelUrl,
        fdaDrugInteractionsText: fda.fdaDrugInteractionsText,
        fdaBoxedWarningText: fda.fdaBoxedWarningText,
        fdaClinicalPharmacologyText: fda.fdaClinicalPharmacologyText,
        databasesChecked,
      };
    })
  );
}

import type { ClinicalCasePreset } from '../types/pharmacology';

export const CLINICAL_CASE_PRESETS: ClinicalCasePreset[] = [
  {
    id: 'cardio-anticoag',
    title: 'Rung nhĩ & Xuất huyết tiêu hóa',
    specialty: 'Tim mạch · Chống đông',
    scenario:
      'Bệnh nhân 68 tuổi rung nhĩ đang duy trì thuốc chống đông, được kê thêm thuốc chống loạn nhịp và dự phòng loét dạ dày.',
    drugs: ['Warfarin', 'Amiodarone', 'Aspirin', 'Omeprazole'],
  },
  {
    id: 'statin-macrolide',
    title: 'Tiêu cơ vân do ức chế CYP3A4',
    specialty: 'Nội tiết · Nhiễm khuẩn',
    scenario:
      'Bệnh nhân rối loạn lipid máu và tăng huyết áp đang dùng statin, mắc viêm phổi cộng đồng được kê kháng sinh macrolid.',
    drugs: ['Simvastatin', 'Clarithromycin', 'Amlodipine', 'Metformin'],
  },
  {
    id: 'triple-whammy',
    title: 'Nguy cơ tổn thương thận cấp (Triple Whammy)',
    specialty: 'Thận · Cơ xương khớp',
    scenario:
      'Bệnh nhân suy tim nhẹ và thoái hóa khớp tự dùng thêm thuốc giảm đau kháng viêm không kê đơn.',
    drugs: ['Lisinopril', 'Furosemide', 'Ibuprofen', 'Spironolactone'],
  },
  {
    id: 'qt-prolongation',
    title: 'Hiệp đồng kéo dài khoảng QT',
    specialty: 'Tâm thần · Tiêu hóa',
    scenario:
      'Bệnh nhân điều trị trầm cảm kèm nhiễm khuẩn tiết niệu và buồn nôn cấp được kê phối hợp nhiều thuốc tác động kênh kali hERG.',
    drugs: ['Escitalopram', 'Ciprofloxacin', 'Ondansetron'],
  },
];

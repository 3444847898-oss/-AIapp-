export enum Category {
  ALL = '全部分类',
  INJECTION = '注射类 (玻尿酸/肉毒)',
  LASER = '光电/激光',
  SURGERY = '手术整形',
  MATERIALS = '材料与产品',
  SKIN_CARE = '皮肤管理',
  COMPLICATIONS = '并发症处理',
  POST_OP = '术后护理'
}

export interface MedicalInsight {
  title: string;
  summary: string;
  keyPoints: string[];
  risks: string[];
  advice: string;
  confidence: number;
}

export interface SearchState {
  query: string;
  category: string;
  threshold: number;
}

export interface PatientRecord {
  id?: string;          // 唯一标识 (保存后生成)
  timestamp?: number;   // 保存时间
  name: string;
  age: string;
  history: string;      // 病历
  requirements: string; // 要求/诉求
  plan: string;         // 治疗方案
}
/**
 * Pure calculation logic for CV 7991 matrix, difficulty balance, and exam metadata.
 */

export interface ContentItem {
  id: string;
  name: string;
  values: {
    mc1: number; mc2: number; mc3: number;
    tf1: number; tf2: number; tf3: number;
    sa1: number; sa2: number; sa3: number;
    e1: number; e2: number; e3: number;
  };
}

export interface TopicItem {
  id: string;
  name: string;
  contents: ContentItem[];
}

export interface MatrixCalculationResult {
  totals: {
    mc1: number; mc2: number; mc3: number;
    tf1: number; tf2: number; tf3: number;
    sa1: number; sa2: number; sa3: number;
    e1: number; e2: number; e3: number;
  };
  totalQuestions: number;
  totalMC: number;
  totalTF: number;
  totalSA: number;
  totalE: number;
  scoreMC: number;
  scoreTF: number;
  scoreSA: number;
  scoreE: number;
  grandTotalScore: number;
  percentMC: number;
  percentTF: number;
  percentSA: number;
  percentE: number;
}

export function calculateMatrixTotals(topics: TopicItem[]): MatrixCalculationResult {
  const totals = {
    mc1: 0, mc2: 0, mc3: 0,
    tf1: 0, tf2: 0, tf3: 0,
    sa1: 0, sa2: 0, sa3: 0,
    e1: 0, e2: 0, e3: 0,
  };

  topics.forEach((topic) => {
    topic.contents.forEach((content) => {
      (Object.keys(totals) as (keyof typeof totals)[]).forEach((key) => {
        totals[key] += parseInt(String(content.values[key])) || 0;
      });
    });
  });

  const totalQuestions = (Object.values(totals) as number[]).reduce((a, b) => a + b, 0);

  const totalMC = totals.mc1 + totals.mc2 + totals.mc3;
  const totalTF = totals.tf1 + totals.tf2 + totals.tf3;
  const totalSA = totals.sa1 + totals.sa2 + totals.sa3;
  const totalE = totals.e1 + totals.e2 + totals.e3;

  // Điểm theo quy định chuẩn CV 7991:
  // MC: 0.25 điểm / câu
  // TF: 0.25 điểm / ý (mỗi câu gồm 4 ý)
  // SA: 0.5 điểm / câu
  // Essay: 1.0 điểm / ý
  const scoreMC = totalMC * 0.25;
  const scoreTF = totalTF * 0.25;
  const scoreSA = totalSA * 0.5;
  const scoreE = totalE * 1;
  const grandTotalScore = scoreMC + scoreTF + scoreSA + scoreE;

  const percentMC = grandTotalScore > 0 ? parseFloat(((scoreMC / grandTotalScore) * 100).toFixed(1)) : 0;
  const percentTF = grandTotalScore > 0 ? parseFloat(((scoreTF / grandTotalScore) * 100).toFixed(1)) : 0;
  const percentSA = grandTotalScore > 0 ? parseFloat(((scoreSA / grandTotalScore) * 100).toFixed(1)) : 0;
  const percentE = grandTotalScore > 0 ? parseFloat(((scoreE / grandTotalScore) * 100).toFixed(1)) : 0;

  return {
    totals,
    totalQuestions,
    totalMC,
    totalTF,
    totalSA,
    totalE,
    scoreMC,
    scoreTF,
    scoreSA,
    scoreE,
    grandTotalScore,
    percentMC,
    percentTF,
    percentSA,
    percentE,
  };
}

export function calculateDifficultyBalance(totals: {
  mc1: number; mc2: number; mc3: number;
  tf1: number; tf2: number; tf3: number;
  sa1: number; sa2: number; sa3: number;
  e1: number; e2: number; e3: number;
}) {
  const biet = totals.mc1 + totals.tf1 + totals.sa1 + totals.e1;
  const hieu = totals.mc2 + totals.tf2 + totals.sa2 + totals.e2;
  const vandung = totals.mc3 + totals.tf3 + totals.sa3 + totals.e3;
  const total = biet + hieu + vandung;

  const bietPercent = total > 0 ? Math.round((biet / total) * 100) : 0;
  const hieuPercent = total > 0 ? Math.round((hieu / total) * 100) : 0;
  const vandungPercent = total > 0 ? Math.round((vandung / total) * 100) : 0;

  return {
    biet,
    hieu,
    vandung,
    total,
    bietPercent,
    hieuPercent,
    vandungPercent,
    isBalanced: Math.abs(hieuPercent - 40) <= 10 && Math.abs(vandungPercent - 40) <= 10,
  };
}

export function abbreviateExamPeriod(value?: string): string {
  const text = String(value || '').toLowerCase();
  if (text.includes('giữa kỳ ii')) return 'GK2';
  if (text.includes('cuối kỳ ii')) return 'CK2';
  if (text.includes('giữa kỳ i')) return 'GK1';
  if (text.includes('cuối kỳ i')) return 'CK1';
  if (text.includes('thường xuyên')) return 'TX';
  if (text.includes('định kỳ')) return 'DK';
  return 'DeKiemTra';
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function normalizeImportedState(rawState: any) {
  const defaults = {
    generalInfo: {},
    matrixData: { topics: [] },
    specificationData: { rows: [] },
    uploadedFiles: [],
    materialsData: {},
    materialIndex: {},
    generalMaterials: [],
    questionData: [],
    reviewData: {},
    projects: [],
  };
  const incoming = rawState && typeof rawState === 'object' ? rawState : {};
  return {
    ...defaults,
    ...incoming,
    generalInfo: incoming.generalInfo || {},
    matrixData: { topics: [], ...(incoming.matrixData || {}) },
    specificationData: { rows: [], ...(incoming.specificationData || {}) },
    materialsData: incoming.materialsData || {},
    materialIndex: incoming.materialIndex || {},
    generalMaterials: Array.isArray(incoming.generalMaterials) ? incoming.generalMaterials : [],
    questionData: Array.isArray(incoming.questionData) ? incoming.questionData : [],
    reviewData: incoming.reviewData || {},
    projects: Array.isArray(incoming.projects) ? incoming.projects : [],
  };
}

/**
 * Standardize Learning Outcome text (Yêu cầu cần đạt) in the Specification Table
 * following Vietnamese administrative & educational document presentation guidelines.
 * - Enforces clean level titles: - Nhận biết:, - Thông hiểu:, - Vận dụng:
 * - Formats sub-bullets consistently with proper indentation
 * - Cleans up redundant whitespace while preserving required line breaks
 */
export function formatRequirementText(raw: string): string {
  if (!raw || typeof raw !== 'string') return '';

  // Normalize diacriticless variants and inline headers
  const prepared = raw
    .replace(/(?<=(?:^|\n|[\.\;\!\?]))\s*(?:-\s*)?(nhận biết|nhan biet|biết|biet)\s*:\s*/gi, '\n###HEADER:biet###\n')
    .replace(/(?<=(?:^|\n|[\.\;\!\?]))\s*(?:-\s*)?(thông hiểu|thong hieu|hiểu|hieu)\s*:\s*/gi, '\n###HEADER:hieu###\n')
    .replace(/(?<=(?:^|\n|[\.\;\!\?]))\s*(?:-\s*)?(vận dụng cao|van dung cao)\s*:\s*/gi, '\n###HEADER:vandungcao###\n')
    .replace(/(?<=(?:^|\n|[\.\;\!\?]))\s*(?:-\s*)?(vận dụng|van dung)\s*:\s*/gi, '\n###HEADER:vandung###\n');

  const lines = prepared.split(/\r?\n/);
  const result: string[] = [];
  let currentLevel: string | null = null;

  for (let line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (result.length > 0 && result[result.length - 1] !== '') {
        result.push('');
      }
      continue;
    }

    if (trimmed.startsWith('###HEADER:')) {
      const type = trimmed.replace(/###HEADER:|###/g, '');
      let label = '- Nhận biết:';
      if (type === 'hieu') label = '- Thông hiểu:';
      else if (type === 'vandungcao') label = '- Vận dụng cao:';
      else if (type === 'vandung') label = '- Vận dụng:';

      if (result.length > 0 && result[result.length - 1] !== '') {
        result.push('');
      }
      result.push(label);
      currentLevel = label;
      continue;
    }

    // Direct header match if already on own line
    const headerMatch = trimmed.match(/^(?:-\s*)?(nhận biết|thông hiểu|vận dụng cao|vận dụng|biết|hiểu)\s*:?\s*$/i);
    if (headerMatch) {
      const term = headerMatch[1].toLowerCase();
      let label = '- Nhận biết:';
      if (term.includes('thông hiểu') || term === 'hiểu') label = '- Thông hiểu:';
      else if (term.includes('vận dụng cao')) label = '- Vận dụng cao:';
      else if (term.includes('vận dụng')) label = '- Vận dụng:';

      if (result.length > 0 && result[result.length - 1] !== '') {
        result.push('');
      }
      result.push(label);
      currentLevel = label;
      continue;
    }

    // Bullet point
    if (/^[•\-+*]\s*/.test(trimmed)) {
      const cleanItem = trimmed.replace(/^[•\-+*]\s*/, '');
      result.push('  • ' + cleanItem);
    } else {
      if (currentLevel && result[result.length - 1] === currentLevel) {
        result.push('  • ' + trimmed);
      } else {
        result.push(trimmed);
      }
    }
  }

  return result.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * Converts learning outcome text into clean HTML for display in Export Preview and Print,
 * with bold level headers and full justify alignment.
 */
export function formatRequirementHtml(text: string): string {
  if (!text) return '';
  const lines = text.split(/\r?\n/);
  return lines.map(line => {
    const trimmed = line.trim();
    if (!trimmed) return '<div style="height: 6px;"></div>';
    if (/^(?:-\s*)?(nhận biết|thông hiểu|vận dụng cao|vận dụng|biết|hiểu):/i.test(trimmed)) {
      return `<div style="font-weight: 700; color: #111827; margin-top: 6px; margin-bottom: 2px; text-align: left;">${escapeHtml(trimmed)}</div>`;
    }
    return `<div style="text-align: justify; text-justify: inter-word; line-height: 1.45; margin-bottom: 3px;">${escapeHtml(trimmed)}</div>`;
  }).join('');
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateMatrixTotals,
  calculateDifficultyBalance,
  abbreviateExamPeriod,
  formatFileSize,
  normalizeImportedState,
  formatRequirementText,
  formatRequirementHtml,
  type TopicItem,
} from './matrixCalculations.ts';

test('calculateMatrixTotals correctly sums questions and scores according to CV 7991 standards', () => {
  const sampleTopics: TopicItem[] = [
    {
      id: 'topic_1',
      name: 'Chủ đề 1',
      contents: [
        {
          id: 'content_1',
          name: 'Nội dung 1',
          values: {
            mc1: 4, mc2: 4, mc3: 4,  // total 12 MC * 0.25 = 3.0đ
            tf1: 2, tf2: 3, tf3: 3,  // total 8 TF * 0.25 = 2.0đ
            sa1: 1, sa2: 2, sa3: 1,  // total 4 SA * 0.5 = 2.0đ
            e1: 1, e2: 1, e3: 1,     // total 3 E * 1.0 = 3.0đ
          },
        },
      ],
    },
  ];

  const result = calculateMatrixTotals(sampleTopics);
  assert.equal(result.totalQuestions, 27);
  assert.equal(result.totalMC, 12);
  assert.equal(result.totalTF, 8);
  assert.equal(result.totalSA, 4);
  assert.equal(result.totalE, 3);

  assert.equal(result.scoreMC, 3.0);
  assert.equal(result.scoreTF, 2.0);
  assert.equal(result.scoreSA, 2.0);
  assert.equal(result.scoreE, 3.0);
  assert.equal(result.grandTotalScore, 10.0);

  assert.equal(result.percentMC, 30.0);
  assert.equal(result.percentTF, 20.0);
  assert.equal(result.percentSA, 20.0);
  assert.equal(result.percentE, 30.0);
});

test('calculateDifficultyBalance calculates percentages and checks balance', () => {
  const totals = {
    mc1: 2, mc2: 4, mc3: 4,
    tf1: 0, tf2: 0, tf3: 0,
    sa1: 0, sa2: 0, sa3: 0,
    e1: 0, e2: 0, e3: 0,
  };
  const balance = calculateDifficultyBalance(totals);
  assert.equal(balance.total, 10);
  assert.equal(balance.bietPercent, 20);
  assert.equal(balance.hieuPercent, 40);
  assert.equal(balance.vandungPercent, 40);
  assert.equal(balance.isBalanced, true);
});

test('abbreviateExamPeriod produces expected standard abbreviation codes', () => {
  assert.equal(abbreviateExamPeriod('Kiểm tra đánh giá giữa kỳ I'), 'GK1');
  assert.equal(abbreviateExamPeriod('Kiểm tra đánh giá cuối kỳ I'), 'CK1');
  assert.equal(abbreviateExamPeriod('Kiểm tra đánh giá giữa kỳ II'), 'GK2');
  assert.equal(abbreviateExamPeriod('Kiểm tra đánh giá cuối kỳ II'), 'CK2');
  assert.equal(abbreviateExamPeriod('Kiểm tra thường xuyên'), 'TX');
  assert.equal(abbreviateExamPeriod('Kiểm tra định kỳ'), 'DK');
  assert.equal(abbreviateExamPeriod('Khác'), 'DeKiemTra');
});

test('formatFileSize formats bytes to human-readable strings', () => {
  assert.equal(formatFileSize(0), '0 Bytes');
  assert.equal(formatFileSize(1024), '1 KB');
  assert.equal(formatFileSize(1048576), '1 MB');
});

test('normalizeImportedState handles missing or empty states safely', () => {
  const empty = normalizeImportedState(null);
  assert.deepEqual(empty.matrixData.topics, []);
  assert.deepEqual(empty.generalMaterials, []);
  assert.deepEqual(empty.questionData, []);

  const partial = normalizeImportedState({
    generalInfo: { monHoc: 'Tin học' },
  });
  assert.equal(partial.generalInfo.monHoc, 'Tin học');
  assert.ok(Array.isArray(partial.specificationData.rows));
});

test('formatRequirementText standardizes level headers and bullet indentation', () => {
  const rawInput = `biết:
* Nêu được định nghĩa về thông tin.
hiểu:
+ Giải thích được quy trình xử lý dữ liệu.
vận dụng:
- Áp dụng được các phép biến đổi nhị phân.`;

  const formatted = formatRequirementText(rawInput);
  assert.ok(formatted.includes('- Nhận biết:'));
  assert.ok(formatted.includes('  • Nêu được định nghĩa về thông tin.'));
  assert.ok(formatted.includes('- Thông hiểu:'));
  assert.ok(formatted.includes('  • Giải thích được quy trình xử lý dữ liệu.'));
  assert.ok(formatted.includes('- Vận dụng:'));
  assert.ok(formatted.includes('  • Áp dụng được các phép biến đổi nhị phân.'));
});

test('formatRequirementHtml renders justified text with styled headers', () => {
  const formattedText = `- Nhận biết:
  • Nêu được định nghĩa.`;

  const html = formatRequirementHtml(formattedText);
  assert.ok(html.includes('text-align: justify'));
  assert.ok(html.includes('font-weight: 700'));
  assert.ok(html.includes('- Nhận biết:'));
  assert.ok(html.includes('• Nêu được định nghĩa.'));
});

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildMeasurementBoard,
  computePrePostStats,
  generatePlainLanguageReport,
  buildDashboardHtml
} from '../src/vitalsDashboard.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const EXPORT_DIR = path.resolve(__dirname, '../data/exports');
fs.mkdirSync(EXPORT_DIR, { recursive: true });

const roster = ['Case_A01', 'Case_A02', 'Case_A03', 'Case_A04', 'Case_A05'];
const todayRecords = [
  { caseId: 'Case_A01', sbp: 124, dbp: 76, temp: 36.4 },
  { caseId: 'Case_A02', sbp: 152, dbp: 88, temp: 36.6 },
  { caseId: 'Case_A03', sbp: 118, dbp: 72, temp: 36.2 }
  // Case_A04, Case_A05 尚未量測
];

const board = buildMeasurementBoard(roster, todayRecords);
const stats = computePrePostStats([22, 24, 21, 25, 23], [30, 32, 29, 34, 31]);
const report = generatePlainLanguageReport('Case_A01', '每週踏階復健次數', stats);
const html = buildDashboardHtml(board, report);

const jsonPath = path.join(EXPORT_DIR, '2026-12-09_T13量測看板與白話報告.json');
const htmlPath = path.join(EXPORT_DIR, 'vitals_dashboard.html');
fs.writeFileSync(jsonPath, JSON.stringify({ board, report }, null, 2), 'utf8');
fs.writeFileSync(htmlPath, html, 'utf8');

console.log('=== T13 到站量測完成看板 ===');
board.forEach((b) => console.log(`- ${b.caseId}: ${b.status} (${b.detail})`));
console.log('\n=== T13 白話成效報告 ===');
console.log(report.plainReportForFamily);
console.log('\n✅ 已匯出互動式看板：', htmlPath);

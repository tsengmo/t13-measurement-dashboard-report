/**
 * T13 到站量測完成看板、統計分析與白話成效報告模組
 * 對應痛點：痛點 3（到站生理量測）、痛點 8（照顧計畫成效）、痛點 11（運動數據轉譯）
 * 倫理規範：異常範圍由護理師設定；系統僅提示「待複測」與「趨勢說明」，不做醫療診斷。
 */

export const NON_DIAGNOSTIC_DISCLAIMER =
  '本報告為統計趨勢整理與 AI 白話轉譯草稿，僅供追蹤提醒參考，不構成醫療診斷；須由護理師／社工審閱確認。';

/**
 * 依據當日出席名單與已量測資料產出完成看板
 */
export function buildMeasurementBoard(roster, records, thresholds = { sbpMax: 140, tempMax: 37.5 }) {
  const recMap = new Map(records.map((r) => [r.caseId, r]));
  return roster.map((caseId) => {
    const rec = recMap.get(caseId);
    if (!rec) {
      return { caseId, status: '未量測（待補量）', alertFlag: true, detail: '尚未收到今日量測數值' };
    }
    const outOfRange = rec.sbp > thresholds.sbpMax || rec.temp >= thresholds.tempMax;
    return {
      caseId,
      status: outOfRange ? '異常待複測' : '已完成',
      alertFlag: outOfRange,
      sbp: rec.sbp,
      dbp: rec.dbp,
      temp: rec.temp,
      detail: outOfRange
        ? `血壓 ${rec.sbp}/${rec.dbp} mmHg、耳溫 ${rec.temp}°C（超過護理師設定基準，建議休息 15 分鐘後複測）`
        : `血壓 ${rec.sbp}/${rec.dbp} mmHg、耳溫 ${rec.temp}°C`
    };
  });
}

/**
 * 計算描述統計與前後測比較（平均數、標準差、變化率）
 */
export function computePrePostStats(preValues, postValues) {
  const mean = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;
  const sd = (arr, m) => Math.sqrt(arr.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, arr.length - 1));

  const preMean = mean(preValues);
  const postMean = mean(postValues);
  const preSd = sd(preValues, preMean);
  const postSd = sd(postValues, postMean);
  const diff = postMean - preMean;
  const pct = preMean !== 0 ? (diff / preMean) * 100 : 0;

  return {
    n: preValues.length,
    preMean: Number(preMean.toFixed(2)),
    preSd: Number(preSd.toFixed(2)),
    postMean: Number(postMean.toFixed(2)),
    postSd: Number(postSd.toFixed(2)),
    change: Number(diff.toFixed(2)),
    changePct: Number(pct.toFixed(1))
  };
}

/**
 * 將統計數據轉譯為家屬與評鑑委員看得懂的白話成效報告草稿
 */
export function generatePlainLanguageReport(caseId, metricName, stats) {
  const direction = stats.change > 0 ? '提升' : stats.change < 0 ? '下降' : '維持穩定';
  return {
    caseId,
    metricName,
    stats,
    plainReportForFamily: `${caseId} 在近期的「${metricName}」追蹤中（共 ${stats.n} 次紀錄），平均表現從前期的 ${stats.preMean} ${direction}至 ${stats.postMean}（變化幅度 ${stats.changePct > 0 ? '+' : ''}${stats.changePct}%），顯示長輩在日常活動與復能練習中維持良好參與度。`,
    plainReportForEvaluation: `【評鑑成效摘要】${caseId} 於 ${metricName} 指標前後測平均由 ${stats.preMean} (SD=${stats.preSd}) 調整為 ${stats.postMean} (SD=${stats.postSd})，變化量 ${stats.change}（${stats.changePct}%），可作為 B2 個案服務計畫與 B17 自我照顧能力促進之量化佐證。`,
    disclaimer: NON_DIAGNOSTIC_DISCLAIMER
  };
}

/**
 * 產出單頁互動式 HTML 量測看板與成效報表
 */
export function buildDashboardHtml(board, report) {
  const rows = board
    .map((b) => {
      const color = b.status === '已完成' ? '#166534' : b.status === '異常待複測' ? '#b91c1c' : '#b45309';
      const bg = b.status === '已完成' ? '#dcfce7' : b.status === '異常待複測' ? '#fee2e2' : '#fef3c7';
      return `<tr>
        <td><strong>${b.caseId}</strong></td>
        <td><span style="background:${bg};color:${color};padding:2px 8px;border-radius:999px;font-weight:600;">${b.status}</span></td>
        <td>${b.detail}</td>
      </tr>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8" />
  <title>T13 量測完成看板與白話成效報告</title>
  <style>
    body { font-family: "Microsoft JhengHei", sans-serif; padding: 24px; background: #f8fafc; color: #1e293b; }
    h1, h2 { color: #1f4e78; }
    .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 16px; margin-bottom: 16px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #e2e8f0; padding: 8px 10px; text-align: left; font-size: 14px; }
    th { background: #1f4e78; color: #fff; }
    .warn { background: #fff7ed; border-left: 4px solid #ea580c; padding: 10px 12px; font-size: 13px; }
  </style>
</head>
<body>
  <h1>T13 到站量測完成看板與統計白話報告</h1>
  <div class="warn">${NON_DIAGNOSTIC_DISCLAIMER}</div>
  <div class="card">
    <h2>1. 今日到站量測完成看板</h2>
    <table>
      <thead><tr><th>長輩代號</th><th>量測狀態</th><th>明細與建議</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </div>
  <div class="card">
    <h2>2. 運動/量測統計白話成效報告（${report.caseId}｜${report.metricName}）</h2>
    <p><strong>給家屬的白話說明：</strong>${report.plainReportForFamily}</p>
    <p><strong>給評鑑委員的佐證摘要：</strong>${report.plainReportForEvaluation}</p>
  </div>
</body>
</html>`;
}

// data.ini 解析與 GRF 載入順序邏輯
// 規則：數字越小越先載入，後載入的同名檔案覆蓋先載入的（官方在前、自製在後）
export function parseDataIni(text) {
  const entries = [];
  let inData = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith(';') || line.startsWith('#')) continue;
    if (line.startsWith('[')) { inData = /^\[data\]$/i.test(line); continue; }
    if (!inData) continue;
    const m = line.match(/^(\d+)\s*=\s*(.+)$/);
    if (m) entries.push({ order: Number(m[1]), file: m[2].trim() });
  }
  return entries.sort((a, b) => a.order - b.order);
}

// 依順序合併各 GRF 的檔案清單，後者覆蓋前者，回傳最終生效來源
export function resolveOverride(grfsInOrder) {
  const winner = new Map();
  for (const grf of grfsInOrder)
    for (const name of grf.files) winner.set(name.toLowerCase(), grf.file);
  return winner;
}

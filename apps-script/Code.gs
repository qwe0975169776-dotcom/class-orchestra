// 全班手機樂團：成績存檔用的 Apps Script
// 伺服器把成績用 POST 送到這裡，這裡寫進「成績」分頁。
// 想要簡單的驗證碼：在 專案設定 > 指令碼屬性 新增 TOKEN，並在 Render 設同樣的 SHEET_TOKEN。

const SHEET_NAME = '成績';
const HEADERS = ['日期時間', '歌名', '學生', '鈴', '完美', '不錯', '漏掉', '多按', '分數'];

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const token = PropertiesService.getScriptProperties().getProperty('TOKEN');
    if (token && body.token !== token) return out_({ ok: false, message: '驗證碼不對' });

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName(SHEET_NAME);
    if (!sh) sh = ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0) {
      sh.appendRow(HEADERS);
      sh.setFrozenRows(1);
    }

    const rows = (body.rows || []).map(function (r) {
      return [r.time, r.song, r.student, r.bells, r.perfect, r.good, r.miss, r.extra, r.score];
    });
    if (rows.length) {
      sh.getRange(sh.getLastRow() + 1, 1, rows.length, HEADERS.length).setValues(rows);
    }
    return out_({ ok: true, saved: rows.length });
  } catch (err) {
    return out_({ ok: false, message: String(err) });
  }
}

function doGet() {
  return out_({ ok: true, message: '全班手機樂團成績存檔服務運作中' });
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

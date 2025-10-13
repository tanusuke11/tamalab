/**
 * Google Sheets APIユーティリティ
 */

// スプレッドシート設定
export const SPREADSHEET_CONFIG = {
  spreadsheetId: "1VIUp9kg-vaxHHsq2kMYtJYmyyUOVVm5_JXDg-htUSD8",
  range: "supplyments!A1:AD50",
};

// Google Sheets APIからデータを取得してTSV形式で返す
export async function fetchSheetsData(accessToken: string): Promise<string> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_CONFIG.spreadsheetId}/values/${SPREADSHEET_CONFIG.range}`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error("Sheets API error response:", errorBody);
    throw new Error(`Sheets API error: ${response.status} - ${errorBody}`);
  }

  const data = (await response.json()) as { values?: any[][] };

  if (!data.values) {
    return "";
  }

  // JSON → TSV 変換
  const tsv = data.values
    .map((row) =>
      row
        .map((cell) => {
          // タブや改行をエスケープ
          if (cell === null || cell === undefined) return "";
          const str = String(cell).replace(/\r?\n/g, " "); // 改行除去
          return str.replace(/\t/g, " "); // タブ除去
        })
        .join("\t")
    )
    .join("\n");

  return tsv;
}

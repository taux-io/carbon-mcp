/**
 * 經人工審核、單位疑似錯誤的 CFP_P_02 紀錄：同步時改為只供查詢並附上說明，數值與單位照官方寫法保留。
 *
 * 只收官方資料本身就能證明有問題的紀錄：
 * - 同一產品不同包裝換算後一致、與前一版的單位不同（台灣糖業 2022）；
 * - 同一發布單位的同類係數相差數百倍（食藥署 2015 的醬油與芝麻油）。
 * 不收只是「看起來偏高或偏低」、差距在幾倍以內的。本服務不自行換算出「正確」的數值：那是估算。
 *
 * 用名稱、單位、發布單位、公告年份、數值五個欄位完全比對，這正是 cfp- ID 雜湊的輸入，
 * 所以官方更正數值或單位後就對不到，新紀錄照一般規則處理，不需要手動拿掉。
 * 每日檢查（scripts/check-unit-review.mjs）確認清單裡的係數仍在現行資料中且只供查詢；
 * 對不到時多半是官方已經更正，請重新檢查並更新這份清單。
 */

export interface UnitReviewEntry {
  /** 由下面五個欄位算出的 cfp- ID；測試會確認兩者一致。 */
  id: string;
  name: string;
  /** 官方原始的宣告單位寫法。 */
  unit: string;
  department: string;
  /** 官方原始的公告年份寫法。 */
  year: string;
  /** 官方原始的數值寫法。 */
  value: string;
  /** 給使用者看的說明，會加進係數的使用限制。 */
  note: string;
  /** 給審查者看的依據。 */
  evidence: string;
  reviewed_at: string;
}

const TSC = "台灣糖業股份有限公司小港廠";
const FDA = "衛生福利部食品藥物管理署";

const PER_BAG = (kg: number) =>
  `官方標示的單位是公斤，但數值疑似為每包（${kg} 公斤）的量：同一工廠 25 公斤與 50 公斤裝換算成每公斤幾乎相同，2014 年同名係數的單位是「包」。數值照官方寫法列出，僅供查詢，不提供計算。`;
const PER_BATCH =
  "官方標示的單位是公噸，但數值疑似為每批（20 公噸）的量：換算成每公噸約 1,190 公斤 CO2e，與同一工廠精製砂糖每包數值換算的結果一致。數值照官方寫法列出，僅供查詢，不提供計算。";

export const CFP_UNIT_REVIEW: UnitReviewEntry[] = [
  {
    id: "cfp-58d06f6cdef4254f", name: "精製二砂(25公斤)", unit: "公斤(kg)", department: TSC, year: "2022", value: "28.9",
    note: PER_BAG(25),
    evidence: "28.9 ÷ 25 ≈ 1.16/kg；2014 年台灣糖業公司同名係數為 14.67/包。",
    reviewed_at: "2026-12-04",
  },
  {
    id: "cfp-b3f1d803d7673b27", name: "精製細砂(25公斤)", unit: "公斤(kg)", department: TSC, year: "2022", value: "28.9",
    note: PER_BAG(25),
    evidence: "28.9 ÷ 25 ≈ 1.16/kg；2014 年台灣糖業公司同名係數為 15.47/包。",
    reviewed_at: "2026-12-04",
  },
  {
    id: "cfp-88ae9f98900c4edf", name: "精製特砂(25公斤)", unit: "公斤(kg)", department: TSC, year: "2022", value: "28.9",
    note: PER_BAG(25),
    evidence: "28.9 ÷ 25 ≈ 1.16/kg，與同年精製特砂(50公斤) 57.7 ÷ 50 ≈ 1.15/kg 一致。",
    reviewed_at: "2026-12-04",
  },
  {
    id: "cfp-64d535db05054895", name: "精製特砂(50公斤)", unit: "公斤(kg)", department: TSC, year: "2022", value: "57.7",
    note: PER_BAG(50),
    evidence: "57.7 ÷ 50 ≈ 1.15/kg；2014 年台灣糖業公司同名係數為 29.6/包。",
    reviewed_at: "2026-12-04",
  },
  {
    id: "cfp-fff180293f485e11", name: "特製液糖(20公噸)", unit: "公噸(mt)", department: TSC, year: "2022", value: "23800",
    note: PER_BATCH,
    evidence: "23800 ÷ 20 = 1190/t ≈ 1.19/kg，與同年精製砂糖約 1.16/kg 一致；照官方寫法是每公噸 23.8 公噸 CO2e。",
    reviewed_at: "2026-12-04",
  },
  {
    id: "cfp-667e80e633d3f97c", name: "轉化液糖(20公噸)", unit: "公噸(mt)", department: TSC, year: "2022", value: "23800",
    note: PER_BATCH,
    evidence: "與同年特製液糖(20公噸)數值相同；23800 ÷ 20 = 1190/t ≈ 1.19/kg。",
    reviewed_at: "2026-12-04",
  },
  {
    id: "cfp-234c7be35d39ffeb", name: "芝麻油", unit: "公斤(kg)", department: FDA, year: "2015", value: "614.64",
    note: "官方標示的單位是公斤，但數值疑似單位有誤：同一發布單位公告的其他食用油（花生油、食用大豆油）與其他單位的芝麻油都在每公斤 1 到 2 公斤 CO2e 之間，這筆約是它們的數百倍。數值照官方寫法列出，僅供查詢，不提供計算。",
    evidence: "食藥署花生油(2018) 1.95/kg、食用大豆油(2014) 1.23/kg；福壽實業芝麻油(2017) 1.4/kg。614.64 ÷ 1.4 ≈ 439。食藥署 27 筆中其餘 25 筆都在 0.42–12.4/kg。",
    reviewed_at: "2026-12-06",
  },
  {
    id: "cfp-837451284fbad1a5", name: "醬油(高蛋白豆片釀造)", unit: "公斤(kg)", department: FDA, year: "2015", value: "849.88",
    note: "官方標示的單位是公斤，但數值疑似單位有誤：同一發布單位同年公告的醬油(黃豆釀造) 1.68、醬油(黑豆釀造) 2.22，這筆約是它們的數百倍。數值照官方寫法列出，僅供查詢，不提供計算。",
    evidence: "食藥署 2015 醬油(黃豆釀造) 1.68/kg、醬油(黑豆釀造) 2.22/kg；849.88 ÷ 1.68 ≈ 506。食藥署 27 筆中其餘 25 筆都在 0.42–12.4/kg。",
    reviewed_at: "2026-12-06",
  },
];

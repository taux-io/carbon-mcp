import { beforeAll, describe, expect, it } from "vitest";

import { CONCEPTS, conceptsIn, relatedTerms } from "../src/concepts";
import { matchActivity } from "../src/match";
import { search } from "../src/service";
import { importReviewed, syncCarbonFootprint } from "../src/sync";
import { createTestDb } from "./d1";

/** 名稱與單位取自環境部 CFP_P_02 的實際紀錄；數值只有測試中斷言到的才是實際值。 */
const cfp = (name: string, coe: string, unit: string, departmentname = "環境部", announcementyear = "2020") => ({ name, coe, unit, departmentname, announcementyear, scpoe3_iso: "類別4.1", scpoe3_ghg: "類別1" });
const CFP_FIXTURE = [
  cfp("聚丙烯(PP)", "1.95", "公斤(kg)", "環境部", "2015"),
  cfp("聚丙烯(PP)", "2.01", "公斤(kg)", "經濟部工業局", "2013"),
  cfp("線性低密度聚乙烯(LLDPE)", "2.02", "公斤(kg)"),
  cfp("再生料-廢容器-PET廢塑膠片", "0.35", "公斤(kg)"),
  cfp("抽取式衛生紙", "0.003342", "抽"),
  cfp("原生木漿影印紙", "1", "公斤(kg)"),
  cfp("原生木漿影印紙", "1", "包"),
  cfp("車用汽油(於移動源使用，2020)", "1", "公升(L)"),
  cfp("營業大貨車(柴油)", "1", "延噸公里(tkm)"),
  cfp("電力碳足跡(2021)", "1", "度(kwh)"),
  cfp("高速鐵路運輸服務", "0.034", "延人公里(pkm)", "環境部、台灣高速鐵路股份有限公司", "2018"),
  cfp("臺灣鐵路運輸服務(電聯車)", "1", "延人公里(pkm)"),
  cfp("營業大客車(市區公車及公路客運-柴油)", "1", "延人公里(pkm)"),
  cfp("營業小客車(汽油)", "0.133", "延人公里(pkm)", "環境部", "2014"),
  cfp("自用小客車(汽油)", "0.115", "延人公里(pkm)", "環境部", "2014"),
  cfp("客船服務（台東富岡-綠島）", "11.6", "每人次", "環境部", "2018"),
  cfp("住宿服務(二人房)", "54.3", "每房-每天", "環境部", "2018"),
  cfp("住宿服務", "2.6", "每坪-每天", "環境部", "2015"),
  cfp("郵局郵件遞送服務", "0.205", "公克(g)", "環境部", "2020"),
  cfp("廢（污）水處理服務（高雄市楠梓污水處理廠）", "0.4", "立方公尺(m3)", "環境部", "2018"),
  cfp("廢水處理排放服務(南部科學工業園區管理局-台南園區)", "0.77", "公噸(mt)", "環境部", "2014"),
  cfp("包裝飲用水", "0.0004379", "毫升(ml)", "環境部氣候變遷署", "2026"),
  cfp("瓶裝水（600ml，PET包裝）", "0.14", "瓶", "名牌食品股份有限公司", "2019"),
  cfp("洗手乳", "0.001133", "毫升(ml)", "環境部氣候變遷署", "2026"),
  cfp("洗碗精（1000ml）", "2", "瓶", "德大生技有限公司", "2018"),
  cfp("洗衣粉", "1.34", "公斤(kg)", "清淨海生技股份有限公司", "2017"),
  cfp("潤滑油(未燃燒，2022)", "1.09", "公斤(kg)", "環境部氣候變遷署", "2025"),
  cfp("再生料-廢電子電器暨廢資訊物品-廢潤滑油", "0.1", "公斤(kg)", "環境部", "2015"),
  cfp("筆記型電腦(11.6吋)", "81", "台", "環境部、宏碁股份有限公司、廣達電腦股份有限公司", "2016"),
  cfp("筆記型電腦鍵盤", "0.89", "個", "環境部、宏碁股份有限公司", "2016"),
  cfp("OPP膠帶", "0.385", "平方公尺(m2)", "環境部", "2016"),
  cfp("OPP膠帶", "0.648", "卷", "環境部", "2016"),
  cfp("紙碗", "1.91", "公斤(kg)", "環境部", "2019"),
  cfp("紙盤", "1.89", "公斤(kg)", "環境部", "2019"),
  cfp("單結晶矽電池太陽光電模組(60片6吋)", "418", "片", "環境部", "2019"),
  cfp("薄膜型太陽光電模組", "407", "片", "環境部", "2018"),
  cfp("太陽光電模組發電(10KW，2014)", "0.00998", "度(kwh)", "環境部", "2016"),
  cfp("焊帶(太陽光電模組材料)", "12", "公斤(kg)", "環境部", "2023"),
  cfp("3.49噸低溫貨車服務(裝載率77％，包含營業據點排放)", "1.55", "延噸公里(tkm)", "交通部運輸研究所", "2017"),
  cfp("國內海運貨物運輸服務(柴油動力)", "0.0334", "延噸公里(tkm)", "環境部", "2016"),
  cfp("航空貨物運輸服務", "1.16", "延噸公里(tkm)", "環境部", "2017"),
  cfp("柴油(於公路運輸移動源使用，2022)", "3.324", "公升(L)", "環境部氣候變遷署", "2025"),
  cfp("以柴油動力垃圾車清除運輸一般廢棄物", "1.31", "延噸公里(tkm)", "環境部", "2018"),
  cfp("鋼板", "2.415", "公斤(kg)", "中國鋼鐵股份有限公司", "2013"),
  cfp("熱軋鋼捲", "2.38", "公斤(kg)", "中國鋼鐵股份有限公司", "2013"),
  cfp("不銹鋼焊接管", "1.75", "公斤(kg)", "環境部", "2016"),
  cfp("不鏽鋼冷軋鋼捲", "1.46", "公斤(kg)", "環境部", "2013"),
  cfp("氫氧化鈉，32％", "0.667", "公斤(kg)", "環境部", "2022"),
  cfp("次氯酸鈉(工業用)", "0.51", "公斤(kg)", "經濟部工業局", "2015"),
  cfp("乙醇", "2.57", "公斤(kg)", "經濟部工業局", "2014"),
  cfp("多元氯化鋁", "3.57", "公斤(kg)", "經濟部工業局", "2014"),
  cfp("食用大豆油", "1.23", "公斤(kg)", "衛生福利部食品藥物管理署", "2014"),
  cfp("大豆沙拉油（2L）", "3.4", "瓶", "環境部、台灣糖業股份有限公司小港廠", "2019"),
  cfp("團體膳食服務(不區分供應的對象) (2019)", "1.29", "每人每餐", "環境部", "2022"),
  cfp("石膏板", "0.51", "公斤(kg)", "環境部", "2015"),
  cfp("纖維水泥板/矽酸鈣板", "1.12", "公斤(kg)", "環境部", "2014"),
  cfp("中密度纖維板", "1.12", "公斤(kg)", "經濟部工業局", "2015"),
  cfp("磨石子地磚(30cm*30cm*2cm)", "1", "片"),
  cfp("污泥掩埋處理服務", "0.3", "公斤(kg)", "環境部", "2016"),
  cfp("廢溶劑蒸餾回收處理服務", "0.212", "公斤(kg)", "環境部", "2020"),
  cfp("廢棄物焚化處理服務(岡山垃圾焚化廠)", "1", "公噸(mt)"),
  cfp("氟化鈣污泥處理服務(物理處理)", "1", "公噸(mt)"),
  cfp("鹽酸，32％（工業級，廢氣/廢液焚化回收法）", "1", "公斤(kg)"),
  cfp("廢棄物焚化清理服務(南部科學工業園區-台南園區)", "1", "公噸(mt)"),
  cfp("水性水泥漆", "1", "公斤(kg)"),
  cfp("水泥(不分型號)", "1", "公斤(kg)"),
  cfp("R45水泥混凝土", "1", "立方公尺(m3)"),
  cfp("密級配瀝青混凝土(混和料比例1.9％)", "1", "公斤(kg)"),
  cfp("冷軋塗漆鋼捲", "1", "公斤(kg)"),
  cfp("PVC塑膠管、PVC板", "1", "公斤(kg)"),
  cfp("人身保險服務", "1", "件"),
  cfp("單層瓦楞紙箱(加權平均)", "1", "公斤(kg)"),
  cfp("奶茶(250ml，鋁箔包裝)", "1", "包"),
  cfp("食品包裝紙容器", "1", "公斤(kg)"),
  cfp("食品包裝紙容器", "2", "平方公尺(m2)"),
  cfp("伸縮膜(LLDPE)", "1", "公斤(kg)"),
  cfp("發泡聚苯乙烯", "1", "公斤(kg)"),
  cfp("馬口鐵", "1", "公斤(kg)"),
  cfp("馬口鐵（鍍錫鋼板）", "1", "公斤(kg)"),
  cfp("寶特瓶瓶身", "1", "公斤(kg)"),
  cfp("純銅線", "1", "公斤(kg)"),
  cfp("不鏽鋼衛生紙架(9307S，抽取式)", "1", "公斤(kg)"),
  cfp("不鏽鋼雙層牆角架(5326S)", "1", "公斤(kg)"),
  cfp("反應性黑色紡織染料(適用於印花染色，紙箱包裝)", "1", "公斤(kg)"),
  cfp("鋁質水泥", "1", "公斤(kg)"),
  cfp("鋁錠", "1", "公斤(kg)"),
  cfp("經典台灣啤酒(600 ml，玻璃瓶裝)", "1", "瓶"),
  cfp("平板玻璃", "1", "公斤(kg)"),
  cfp("再生料-廢冰箱-廢R12冷媒", "1", "公斤(kg)"),
  cfp("再生料-廢電視機暨廢顯示器-錐管玻璃", "1", "公斤(kg)"),
  cfp("再生料-廢電子電器暨廢資訊物品-廢鋁", "1", "公斤(kg)"),
  cfp("再生料-廢電子電器暨廢資訊物品-廢銅", "1", "公斤(kg)"),
  cfp("再生料-廢照明光源-廢玻璃", "1", "公斤(kg)"),
  cfp("再生料-廢輪胎-再生碳黑", "1", "公斤(kg)"),
  cfp("再生料-廢輪胎-橡膠粉", "1", "公斤(kg)"),
  cfp("再生料-廢容器-PET廢塑膠片（含容器廢棄階段）", "1", "公斤(kg)"),
  cfp("白肉雞", "1", "公斤(kg)"),
  cfp("鮮乳", "1", "公斤(kg)"),
  cfp("優酪乳", "1", "公斤(kg)"),
  cfp("蔗糖", "1", "公斤(kg)"),
  cfp("精鹽(食用鹽)", "1", "公斤(kg)"),
  cfp("過氧化氫，30％", "1", "公斤(kg)"),
  cfp("碳酸氫鈉", "1", "公斤(kg)"),
  cfp("碳酸鈉", "1", "公斤(kg)"),
  cfp("紅茶", "1", "公斤(kg)"),
  cfp("紅茶(250ml，鋁箔包裝)", "1", "包"),
  cfp("綠茶（品種：青心大冇）", "1", "袋(pcs)"),
  cfp("綠茶擂茶", "1", "包"),
  cfp("綠茶洗髮精（1000ml）", "1", "瓶"),
  cfp("高山烏龍茶(有烘培-部分發酵)", "1", "包"),
  cfp("茶葉蛋", "1", "包"),
  cfp("養殖冷凍白蝦", "1", "公斤(kg)"),
  cfp("冷凍毛豆仁", "1", "包(pcs)"),
  cfp("二甲苯", "1", "公斤(kg)"),
  cfp("對二甲苯/鄰二甲苯", "1", "公斤(kg)"),
  cfp("硫酸，98％", "1", "公斤(kg)"),
  cfp("濃硫酸", "1", "公斤(kg)"),
  cfp("發煙硫酸", "1", "公斤(kg)"),
  cfp("硫酸鈉", "1", "公斤(kg)"),
  cfp("亞硫酸鈉", "1", "公斤(kg)"),
  cfp("硫酸銨", "1", "公斤(kg)"),
  cfp("過硫酸鈉", "1", "公斤(kg)"),
  cfp("硫代硫酸鈉(結晶、無水)", "1", "公斤(kg)"),
  cfp("硫酸酯鹽界面活性劑", "1", "公斤(kg)"),
  cfp("闊葉樹漂白硫酸鹽紙漿", "1", "公斤(kg)"),
  cfp("硝酸，98％", "1", "公斤(kg)"),
  cfp("硝酸銨", "1", "公斤(kg)"),
  cfp("硝酸鈉 (非肥料用)", "1", "公斤(kg)"),
  cfp("亞硝酸鹽(工業鹽)", "1", "公斤(kg)"),
  cfp("冰醋酸(甲醇羰基化法)", "1", "公斤(kg)"),
  cfp("冰醋酸(醋酸甲酯與甲醇共沸物羰基合成法)", "1", "公斤(kg)"),
  cfp("醋酸乙烯單體", "1", "公斤(kg)"),
  cfp("乙烯醋酸乙烯酯共聚物(EVA)", "1", "公斤(kg)"),
  cfp("環氧氯丙烷(醋酸丙烯酯製程)", "1", "公斤(kg)"),
  cfp("甲醇", "1", "公斤(kg)"),
  cfp("乙醇胺", "1", "公斤(kg)"),
  cfp("鹽酸，37％", "1", "公斤(kg)"),
  cfp("多元氯化鋁(鋁灰鹽酸法)", "1", "公斤(kg)"),
  cfp("尿素", "1", "公斤(kg)"),
  cfp("尿素甲醛樹脂(65％固形物)", "1", "公斤(kg)"),
  cfp("硝酸銨鈣(肥料用)", "1", "公斤(kg)"),
  cfp("過磷酸鈣", "1", "公斤(kg)"),
  cfp("過硫酸銨", "1", "公斤(kg)"),
  cfp("氯化鉀(肥料用)", "1", "公斤(kg)"),
  cfp("氯化鉀(非肥料用)", "1", "公斤(kg)"),
  cfp("有機廢棄物免發酵轉化肥料處理服務", "1", "公噸(mt)"),
  cfp("丁腈橡膠手套", "1", "雙"),
  cfp("香皂（200公克）", "1", "顆"),
  cfp("不鏽鋼置物毛巾架(9322S，雙管)", "1", "公斤(kg)"),
  cfp("磷酸，85％", "1", "公斤(kg)"),
  cfp("矽酸鈉", "1", "公斤(kg)"),
  cfp("偏矽酸鈉", "1", "公斤(kg)"),
  cfp("丁酮", "1", "公斤(kg)"),
  cfp("甲基異丁酮", "1", "公斤(kg)"),
  cfp("甲醛，37％", "1", "公斤(kg)"),
  cfp("聚甲醛", "1", "公斤(kg)"),
  cfp("乙二醇", "1", "公斤(kg)"),
  cfp("乙二醇丁醚", "1", "公斤(kg)"),
  cfp("聚乙二醇(PEG)", "1", "公斤(kg)"),
  cfp("聚丙烯腈棉", "1", "公斤(kg)"),
  cfp("低密度聚乙烯(LDPE)", "1", "公斤(kg)"),
  cfp("聚醯胺6", "1", "公斤(kg)"),
  cfp("聚醯胺66(尼龍66)", "1", "公斤(kg)"),
  cfp("再生影印紙", "1", "公斤(kg)"),
  cfp("門窗鋁框", "1", "公斤(kg)"),
  cfp("門窗鋁框", "1", "平方公尺(m2)"),
  cfp("黑咖啡", "1", "杯"),
  cfp("咖啡菇(秀珍菇)", "1", "盒"),
  cfp("單晶矽太陽能電池", "1", "片"),
  cfp("單結晶矽電池(6吋)", "1", "片"),
  cfp("電池感應式水龍頭(HB-4100LR)", "1", "公斤(kg)"),
  cfp("再生料-廢乾電池-鋅", "1", "公斤(kg)"),
  cfp("筆記型電腦包裝紙箱(三層一浪)", "1", "個"),
  cfp("筆記型電腦觸控板", "1", "片"),
  cfp("聚氯乙烯(膠膜，膠布，電線電纜用)", "1", "公斤(kg)"),
  cfp("食用醋(糯米醋)", "1", "公斤(kg)"),
  cfp("食用醋(酒粕醋)", "1", "公斤(kg)"),
  cfp("竹醋液(以土窯生產)", "1", "公斤(kg)"),
  cfp("有機越光米", "1", "公斤(kg)"),
  cfp("良質米(高雄139號品種)", "1", "包"),
  cfp("可樂(寶特瓶裝，600ml)", "1", "瓶"),
  cfp("柳橙汁(寶特瓶裝，450ml)", "1", "瓶"),
  cfp("豆漿(450ml，鋁箔包裝)", "1", "盒"),
  cfp("綠茶(250ml，鋁箔包裝)", "1", "包"),
  cfp("沐浴乳(15ml，鋁箔包裝)", "1", "包"),
  cfp("高粱酒(58度，600ml)", "1", "瓶"),
  cfp("醬油(黃豆釀造)", "1", "公斤(kg)"),
  cfp("味噌", "1", "公斤(kg)"),
  cfp("新型高爐水泥(50kg，紙袋裝)", "1", "包"),
  cfp("地質改良處理劑(50kg，紙袋裝)", "1", "包"),
  cfp("未漂白牛皮紙袋和麻袋用紙", "1", "公斤(kg)"),
  cfp("緩衝材料組裝用熱熔膠", "1", "公斤(kg)"),
  cfp("綠茶（300ml，鋁箔包裝）", "1", "包"),
  cfp("再生料-廢鋁容器-鋁錠", "1.19", "公斤(kg)"),
  cfp("再生料-廢鋁容器-鋁錠（含容器廢棄階段）", "1.23", "公斤(kg)"),
  cfp("經典台灣啤酒(330 ml，紙箱24罐裝)", "0.21", "罐"),
  cfp("金牌台灣啤酒(330 ml，收縮膜6罐裝)", "0.22", "罐"),
  cfp("金牌台灣啤酒(600 ml，紙箱12瓶裝)", "0.5", "瓶"),
  cfp("生鐵", "1", "公斤(kg)"),
  cfp("氧化鐵粉", "1", "公斤(kg)"),
  cfp("受阻胺光安定劑 (53gal鐵桶包裝)", "1", "公斤(kg)"),
  cfp("鐵渣(煤灰礦泥拌合料，散裝)", "1", "公斤(kg)"),
  cfp("再生料-廢鐵容器-碎鐵", "1", "公斤(kg)"),
  // 台糖的砂糖與液糖，數值、單位、發布單位、年份照官方：2022 年那幾筆在單位疑似錯誤的清單裡，同步後只能查。
  cfp("精製二砂(25公斤)", "28.9", "公斤(kg)", "台灣糖業股份有限公司小港廠", "2022"),
  cfp("精製二砂(25公斤)", "14.67", "包", "台灣糖業公司", "2014"),
  cfp("自產二砂(50公斤)", "57.95", "包", "台灣糖業公司", "2014"),
  cfp("精製特砂(1公噸，太空袋裝)", "606.55", "公噸(mt)", "台灣糖業公司", "2014"),
  cfp("精製特砂(50公斤)", "29.6", "包", "台灣糖業公司", "2014"),
  cfp("精製特砂(50公斤)", "57.7", "公斤(kg)", "台灣糖業股份有限公司小港廠", "2022"),
  cfp("精製特砂(25公斤)", "28.9", "公斤(kg)", "台灣糖業股份有限公司小港廠", "2022"),
  cfp("精製細砂(25公斤)", "15.47", "包", "台灣糖業公司", "2014"),
  cfp("精製細砂(25公斤)", "28.9", "公斤(kg)", "台灣糖業股份有限公司小港廠", "2022"),
  cfp("特製液糖(20公噸)", "7.03", "公噸(mt)", "台灣糖業公司", "2014"),
  cfp("特製液糖(20公噸)", "23800", "公噸(mt)", "台灣糖業股份有限公司小港廠", "2022"),
  cfp("轉化液糖(20公噸)", "23800", "公噸(mt)", "台灣糖業股份有限公司小港廠", "2022"),
  cfp("水泥砂漿(1:2)", "1", "立方公尺(m3)"),
  cfp("混凝土及水泥砂漿用水淬高爐爐碴粉(散裝)", "1", "公斤(kg)"),
  cfp("再生料-廢玻璃容器-玻璃砂", "1", "公斤(kg)"),
  // 官方全名超過 D1 的 LIKE 樣式上限（50 bytes）；照全名查曾經回 500。
  cfp("廢(污)水處理服務(羅東地區水資源回收中心)", "0.3", "立方公尺(m3)", "山林水環境工程股份有限公司", "2017"),
  cfp("廢(污)水處理服務(羅東地區水資源回收中心)", "0.34", "立方公尺(m3)", "山林水環境工程股份有限公司", "2020"),
  // 中聯資源同名級配料的兩個公告年份，數值照官方，ID 與正式環境相同（雜湊排序是 2016 在前）。
  cfp("氣冷轉爐石級配料(散裝)", "1.58", "公噸(mt)", "中聯資源股份有限公司", "2016"),
  cfp("氣冷轉爐石級配料(散裝)", "5.77", "公噸(mt)", "中聯資源股份有限公司", "2022"),
  cfp("氣冷高爐石級配料(散裝)", "1.69", "公噸(mt)", "中聯資源股份有限公司", "2016"),
  cfp("氣冷高爐石級配料(散裝)", "4.98", "公噸(mt)", "中聯資源股份有限公司", "2022"),
];

let db: D1Database;
beforeAll(async () => {
  db = createTestDb();
  await importReviewed(db);
  const respond = (async () => new Response(JSON.stringify(CFP_FIXTURE))) as unknown as typeof fetch;
  await syncCarbonFootprint(db, "k", respond);
});

type Match = Extract<Awaited<ReturnType<typeof matchActivity>>, { ok: true }>;
const match = async (description: string, extra: { unit?: string; year?: number; limit?: number } = {}): Promise<Match> => {
  const r = await matchActivity(db, { description, ...extra });
  if (!r.ok) throw new Error(`expected candidates, got ${r.error.code}`);
  return r;
};
const names = (m: Match) => m.candidates.map((c) => c.factor.name);

describe("plastic resin, the case literal search cannot answer", () => {
  it("literal search finds nothing for 塑膠原料 but points to the names to try", async () => {
    const r = await search(db, { query: "塑膠原料" });
    if (!("total" in r)) throw new Error("expected a search result");
    expect(r.total).toBe(0);
    expect(r.related_terms).toEqual(expect.arrayContaining(["聚丙烯", "聚乙烯"]));
    expect(r.related_terms_note).toContain("非官方");
  });

  it("match_activity lists polypropylene and polyethylene as candidates and does not pick one", async () => {
    const m = await match("塑膠原料採購", { unit: "kg" });
    expect(names(m)).toEqual(expect.arrayContaining(["聚丙烯(PP)", "線性低密度聚乙烯(LLDPE)", "再生料-廢容器-PET廢塑膠片"]));
    expect(m.requires_confirmation).toBe(true);
    expect(m.candidates.filter((c) => c.factor.name === "聚丙烯(PP)").map((c) => c.factor.value).sort()).toEqual(["1.95", "2.01"]);
    expect(m.questions_to_resolve.join()).toContain("哪一種品項");
    expect(m.candidates[0].matched_by).toContain("非官方");
  });

  it("never returns a factor whose official name lacks the mapped word", async () => {
    const m = await match("塑膠原料", { limit: 25 });
    const words = CONCEPTS.find((c) => c.id === "plastic")!.selectors.map((s) => s.keyword!.toLowerCase());
    for (const n of names(m)) expect(words.some((w) => n.toLowerCase().includes(w)), n).toBe(true);
  });
});

describe("ledger-style descriptions", () => {
  it("maps an electricity bill to the three 2025 factors and asks for the tariff class", async () => {
    const m = await match("10 月電費", { unit: "度", year: 2025 });
    const official = m.candidates.filter((c) => c.factor.category === "electricity");
    expect(official.map((c) => c.factor.value).sort()).toEqual(["0.466", "0.467", "0.471"]);
    expect(official.every((c) => c.unit_fit === "compatible")).toBe(true);
    expect(m.questions_to_resolve.join()).toContain("電價種類");
    expect(m.candidates[0].factor.category).toBe("electricity");
  });

  it("without a year shows only the latest year, lists the others, and asks which year", async () => {
    const m = await match("電費", { limit: 25 });
    const years = new Set(m.candidates.filter((c) => c.factor.category === "electricity").map((c) => c.factor.reference_year));
    expect([...years]).toEqual([2025]);
    expect(m.available_years?.["moea-electricity"]?.length).toBe(21);
    expect(m.questions_to_resolve.join()).toContain("哪一年");
  });

  it("maps 水電費 to both electricity and water and keeps the two water utilities apart", async () => {
    const m = await match("水電費", { year: 2025, limit: 25 });
    expect(new Set(m.candidates.map((c) => c.factor.category))).toEqual(new Set(["electricity", "water", "product_footprint"]));
    expect(m.questions_to_resolve.join()).toContain("供水單位");
  });

  it("maps fleet fuel in litres to combustion factors that need a heating value and to the per-litre footprint", async () => {
    const m = await match("公務車加油", { unit: "公升", limit: 25 });
    const byFit = Object.fromEntries(m.candidates.map((c) => [c.factor.name, c.unit_fit]));
    expect(byFit["車用汽油(於移動源使用，2020)"]).toBe("compatible");
    expect(byFit["車用汽油（固定燃燒）"]).toBe("needs_heating_value");
    const q = m.questions_to_resolve.join();
    expect(q).toContain("低位熱值");
    expect(q).toContain("固定設備");
    expect(q).toContain("組織溫室氣體盤查");
  });
});

describe("which candidates are shown when there are more than the limit", () => {
  it("shows every kind of factor, so the official combustion factors are not crowded out by footprints", async () => {
    const m = await match("公務車加油", { unit: "公升", limit: 3 });
    expect(new Set(m.candidates.map((c) => c.factor.factor_type))).toEqual(new Set(["product_carbon_footprint", "stationary_combustion", "mobile_combustion"]));
    expect(m.total_candidates).toBeGreaterThan(3);
  });

  it("asks the questions raised by all candidates, not only the ones shown", async () => {
    const m = await match("公務車加油", { unit: "公升", limit: 1 });
    expect(m.questions_to_resolve.join()).toContain("低位熱值");
  });
});

describe("unit fit", () => {
  it("ranks usable candidates first and still shows why the others are not usable", async () => {
    const m = await match("影印紙", { unit: "kg" });
    expect(m.candidates.map((c) => [c.factor.unit, c.unit_fit])).toEqual([["公斤(kg)", "compatible"], ["公斤(kg)", "compatible"], ["包", "lookup_only"]]);
    expect(m.candidates[2].next_step).toContain("不能用本服務計算");
  });

  it("marks a per-kWh factor incompatible with litres and convertible from MWh", async () => {
    const litres = await match("電費", { unit: "L", year: 2025 });
    expect(litres.candidates.every((c) => c.unit_fit === "incompatible")).toBe(true);
    const mwh = await match("電費", { unit: "MWh", year: 2025 });
    expect(mwh.candidates[0].unit_fit).toBe("convertible");
  });

  it("gives a next step that names the factor ID to calculate with", async () => {
    const m = await match("電費", { unit: "kWh", year: 2025 });
    expect(m.candidates[0].next_step).toContain(m.candidates[0].factor.id);
  });
});

describe("specific versus general wording", () => {
  it("returns only the named item when the description names one", async () => {
    expect(names(await match("影印紙")).sort()).toEqual(["再生影印紙", "原生木漿影印紙", "原生木漿影印紙"]);
  });

  it("expands a general word to the whole family", async () => {
    expect(names(await match("紙張採購", { limit: 25 }))).toEqual(expect.arrayContaining(["原生木漿影印紙", "抽取式衛生紙"]));
  });
});

describe("business travel", () => {
  it("narrows 高鐵 to the high-speed rail factor, which the official name spells out in full", async () => {
    const m = await match("出差搭高鐵", { unit: "pkm" });
    expect(names(m)).toEqual(["高速鐵路運輸服務"]);
    expect(m.candidates[0].factor.value).toBe("0.034");
    expect(m.candidates[0].unit_fit).toBe("compatible");
  });

  it("expands a general travel expense to every passenger transport factor", async () => {
    expect(names(await match("差旅交通費", { limit: 25 }))).toEqual(
      expect.arrayContaining(["高速鐵路運輸服務", "臺灣鐵路運輸服務(電聯車)", "營業大客車(市區公車及公路客運-柴油)", "營業小客車(汽油)", "自用小客車(汽油)"]),
    );
  });

  it("narrows a taxi ride to the commercial passenger car factor and a private car to the private one", async () => {
    const taxi = await match("出差搭計程車", { unit: "pkm" });
    expect(names(taxi)).toEqual(["營業小客車(汽油)"]);
    expect(taxi.candidates[0].factor.value).toBe("0.133");
    expect(taxi.candidates[0].unit_fit).toBe("compatible");
    expect(names(await match("自駕通勤", { unit: "pkm" }))).toEqual(["自用小客車(汽油)"]);
  });

  it("lists the ferry factor but says it can only be looked up, since it is counted per trip", async () => {
    const m = await match("搭船到綠島");
    expect(names(m)).toEqual(["客船服務（台東富岡-綠島）"]);
    expect(m.candidates[0].unit_fit).toBe("lookup_only");
  });
});

describe("accommodation, postage and wastewater", () => {
  it("maps a hotel stay to the accommodation factors, which are per room-night and cannot be calculated", async () => {
    const m = await match("飯店住宿 3 晚");
    expect(names(m).sort()).toEqual(["住宿服務", "住宿服務(二人房)"]);
    expect(m.candidates.every((c) => c.unit_fit === "lookup_only")).toBe(true);
    expect(m.requires_confirmation).toBe(true);
  });

  it("reads 出差 and 差旅 as the occasion, not as transport, when the description names lodging", async () => {
    for (const d of ["出差住飯店 3 晚", "差旅住宿費"]) {
      const m = await match(d, { unit: "晚" });
      expect(m.matched_concepts, d).toEqual(["住宿"]);
      expect(names(m).sort(), d).toEqual(["住宿服務", "住宿服務(二人房)"]);
    }
  });

  it("still lists transport when the trip names a way of travelling as well as lodging", async () => {
    const m = await match("出差搭高鐵住飯店");
    expect(m.matched_concepts).toEqual(["差旅與通勤（旅客運輸）", "住宿"]);
    expect(names(m).sort()).toEqual(["住宿服務", "住宿服務(二人房)", "高速鐵路運輸服務"]);
  });

  it("reads a business-trip fuel purchase as fuel only", () => {
    expect(conceptsIn("出差加油").map((c) => c.id)).toEqual(["gasoline"]);
  });

  it("points literal search for 飯店 to the official word", async () => {
    const r = await search(db, { query: "飯店" });
    if (!("total" in r)) throw new Error("expected a search result");
    expect(r.total).toBe(0);
    expect(r.related_terms).toEqual(["住宿服務"]);
  });

  it("maps postage to the post office factor, which is per gram", async () => {
    const m = await match("郵資", { unit: "kg" });
    expect(names(m)).toEqual(["郵局郵件遞送服務"]);
    expect(m.candidates[0].unit_fit).toBe("convertible");
  });

  it("does not take email or a hospital registration fee for postage", () => {
    expect(conceptsIn("電子郵件服務費").map((c) => c.id)).not.toContain("postal");
    expect(conceptsIn("醫院掛號費").map((c) => c.id)).not.toContain("postal");
  });

  it("does not read wastewater as tap water or solid waste", () => {
    for (const d of ["污水費", "廢水費", "wastewater treatment"]) expect(conceptsIn(d).map((c) => c.id), d).toEqual(["wastewater"]);
  });

  it("finds both official spellings of wastewater treatment and checks each unit", async () => {
    const m = await match("污水處理費", { unit: "m3" });
    const fit = Object.fromEntries(m.candidates.map((c) => [c.factor.name, c.unit_fit]));
    expect(fit).toEqual({
      "廢（污）水處理服務（高雄市楠梓污水處理廠）": "compatible",
      "廢(污)水處理服務(羅東地區水資源回收中心)": "compatible",
      "廢水處理排放服務(南部科學工業園區管理局-台南園區)": "incompatible",
    });
  });
});

describe("office consumables and equipment", () => {
  it("maps drinking water to packaged drinking water, not tap water", async () => {
    expect(conceptsIn("飲用水").map((c) => c.id)).toEqual(["drinking-water"]);
    expect(conceptsIn("辦公室用水").map((c) => c.id)).toEqual(["water"]);
    const m = await match("辦公室飲用水", { unit: "L" });
    expect(m.candidates.every((c) => c.factor.category === "product_footprint")).toBe(true);
    const fit = Object.fromEntries(m.candidates.map((c) => [c.factor.name, c.unit_fit]));
    expect(fit).toEqual({ 包裝飲用水: "convertible", "瓶裝水（600ml，PET包裝）": "lookup_only" });
  });

  it("keeps tap water for 用水 and 自來水, where the user does mean tap water", async () => {
    for (const d of ["辦公室用水", "自來水"]) expect((await match(d)).candidates.some((c) => c.factor.category === "water"), d).toBe(true);
  });

  it("reads the official name 包裝飲用水 as drinking water, not packaging", () => {
    expect(conceptsIn("包裝飲用水").map((c) => c.id)).toEqual(["drinking-water"]);
  });

  it("does not take a generator's fuel use for engine oil", () => {
    expect(conceptsIn("發電機油耗").map((c) => c.id)).toEqual([]);
    expect(conceptsIn("柴油發電機").map((c) => c.id)).toEqual(["diesel"]);
    expect(conceptsIn("發電機換機油").map((c) => c.id)).toEqual(["lubricant"]);
  });

  it("maps 礦泉水 to the same candidates", async () => {
    expect(names(await match("礦泉水")).sort()).toEqual(["包裝飲用水", "瓶裝水（600ml，PET包裝）"]);
  });

  it("expands 清潔用品 to every cleaning product and narrows a named one", async () => {
    expect(names(await match("清潔用品")).sort()).toEqual(["洗手乳", "洗碗精（1000ml）", "洗衣粉"].sort());
    const m = await match("洗手乳補充", { unit: "L" });
    expect(names(m)).toEqual(["洗手乳"]);
    expect(m.candidates[0].unit_fit).toBe("convertible");
  });

  it("maps engine oil to lubricant factors, recycled lubricant included for the user to rule out", async () => {
    const m = await match("公務車換機油", { unit: "kg" });
    expect(m.matched_concepts).toEqual(["潤滑油"]);
    expect(names(m).sort()).toEqual(["再生料-廢電子電器暨廢資訊物品-廢潤滑油", "潤滑油(未燃燒，2022)"]);
    expect(m.candidates.every((c) => c.unit_fit === "compatible")).toBe(true);
  });

  it("maps a laptop purchase to the laptop factors, which are per unit and cannot be calculated", async () => {
    const m = await match("採購筆電 5 台");
    expect(names(m)).toEqual(["筆記型電腦(11.6吋)"]);
    expect(m.candidates.every((c) => c.unit_fit === "lookup_only")).toBe(true);
  });

  it("still finds nothing for stationery or general computer equipment", async () => {
    for (const d of ["文具用品", "電腦設備"]) {
      const r = await matchActivity(db, { description: d });
      expect(r.ok, d).toBe(false);
    }
  });
});

describe("tape, disposable tableware and solar panels", () => {
  it("maps packing tape to the tape factors only, area-based ones calculable", async () => {
    const m = await match("封箱膠帶", { unit: "m2" });
    expect(new Set(names(m))).toEqual(new Set(["OPP膠帶"]));
    expect(m.candidates.map((c) => c.unit_fit).sort()).toEqual(["compatible", "lookup_only"]);
  });

  it("maps disposable tableware to paper bowls and plates", async () => {
    const m = await match("免洗餐具", { unit: "kg" });
    expect(names(m).sort()).toEqual(["紙盤", "紙碗"].sort());
    expect(m.candidates.every((c) => c.unit_fit === "compatible")).toBe(true);
    expect(conceptsIn("paper plate").map((c) => c.id)).toEqual(["disposable-tableware"]);
  });

  it("maps solar panels to the modules, not to solar generation or module materials", async () => {
    const m = await match("屋頂太陽能板");
    expect(names(m).sort()).toEqual(["單結晶矽電池太陽光電模組(60片6吋)", "薄膜型太陽光電模組"].sort());
    expect(m.candidates.every((c) => c.unit_fit === "lookup_only")).toBe(true);
  });

  it("still does not map green electricity purchases to solar generation", async () => {
    const r = await matchActivity(db, { description: "購買綠電" });
    expect(r.ok).toBe(false);
  });
});

describe("freight", () => {
  const FREIGHT = ["3.49噸低溫貨車服務(裝載率77％，包含營業據點排放)", "國內海運貨物運輸服務(柴油動力)", "營業大貨車(柴油)", "航空貨物運輸服務"];

  it("lists only freight services for 運費, not passenger transport, transport fuel or refuse trucks", async () => {
    expect(names(await match("10 月運費", { limit: 25 })).sort()).toEqual([...FREIGHT].sort());
  });

  it("narrows cold chain, sea and air freight to their own factors", async () => {
    expect(names(await match("冷鏈物流費"))).toEqual(["3.49噸低溫貨車服務(裝載率77％，包含營業據點排放)"]);
    expect(names(await match("海運費"))).toEqual(["國內海運貨物運輸服務(柴油動力)"]);
    expect(names(await match("空運費"))).toEqual(["航空貨物運輸服務"]);
    expect(names(await match("卡車運輸", { unit: "tkm" })).sort()).toEqual(["3.49噸低溫貨車服務(裝載率77％，包含營業據點排放)", "營業大貨車(柴油)"]);
  });

  it("reads fuel for the company truck as fuel, and frozen freight as freight", async () => {
    expect(conceptsIn("公司貨車加油").map((c) => c.id)).toEqual(["gasoline"]);
    expect(conceptsIn("冷凍貨運").map((c) => c.id)).toEqual(["freight"]);
    expect(names(await match("冷凍貨運費"))).toEqual(["3.49噸低溫貨車服務(裝載率77％，包含營業據點排放)"]);
    expect(names(await match("貨車", { unit: "tkm" })).sort()).toEqual(["3.49噸低溫貨車服務(裝載率77％，包含營業據點排放)", "營業大貨車(柴油)"]);
  });
});

describe("steel, chemicals and edible oil", () => {
  it("narrows steel plate, coil and pipe purchases", async () => {
    expect(names(await match("鋼板採購")).sort()).toEqual(["鋼板", "馬口鐵（鍍錫鋼板）"]);
    expect(names(await match("鋼捲採購")).sort()).toEqual(["不鏽鋼冷軋鋼捲", "冷軋塗漆鋼捲", "熱軋鋼捲"]);
    expect(names(await match("鋼管採購"))).toEqual(["不銹鋼焊接管"]);
  });

  it("finds stainless steel under both official spellings", async () => {
    for (const d of ["不鏽鋼材料", "不銹鋼材料"]) expect(names(await match(d)).sort(), d).toEqual(["不銹鋼焊接管", "不鏽鋼冷軋鋼捲"]);
  });

  it("maps common chemical names to the official ones", async () => {
    expect(names(await match("液鹼採購"))).toEqual(["氫氧化鈉，32％"]);
    expect(names(await match("燒鹼"))).toEqual(["氫氧化鈉，32％"]);
    expect(names(await match("漂白水"))).toEqual(["次氯酸鈉(工業用)"]);
    expect(names(await match("消毒酒精"))).toEqual(["乙醇"]);
    expect(names(await match("聚氯化鋁採購")).sort()).toEqual(["多元氯化鋁", "多元氯化鋁(鋁灰鹽酸法)"]);
  });

  it("maps salad and cooking oil to soybean oil", async () => {
    const m = await match("沙拉油採購", { unit: "kg" });
    expect(Object.fromEntries(m.candidates.map((c) => [c.factor.name, c.unit_fit]))).toEqual({ 食用大豆油: "compatible", "大豆沙拉油（2L）": "lookup_only" });
    expect(conceptsIn("食用油").map((c) => c.id)).toEqual(["edible-oil"]);
  });
});

describe("catering, boards and tiles, sludge and solvents", () => {
  it("maps staff meals to group catering, which is per person per meal and cannot be calculated", async () => {
    const m = await match("員工伙食費");
    expect(names(m)).toEqual(["團體膳食服務(不區分供應的對象) (2019)"]);
    expect(m.candidates[0].unit_fit).toBe("lookup_only");
  });

  it("does not take a restaurant meal or a staff dinner for group catering", async () => {
    for (const d of ["餐費", "部門聚餐"]) expect((await matchActivity(db, { description: d })).ok, d).toBe(false);
  });

  it("narrows board purchases by the user's word", async () => {
    const m = await match("隔間石膏板", { unit: "kg" });
    expect(names(m)).toEqual(["石膏板"]);
    expect(m.candidates[0].unit_fit).toBe("compatible");
    expect(names(await match("密集板"))).toEqual(["中密度纖維板"]);
    expect(names(await match("矽酸鈣板採購"))).toEqual(["纖維水泥板/矽酸鈣板"]);
    expect(names(await match("地磚採購"))).toEqual(["磨石子地磚(30cm*30cm*2cm)"]);
  });

  it("expands a partition board to every board and tile", async () => {
    expect(names(await match("隔間板")).sort()).toEqual(["中密度纖維板", "石膏板", "磨石子地磚(30cm*30cm*2cm)", "纖維水泥板/矽酸鈣板"].sort());
  });

  it("maps sludge and spent solvent to their own treatment services", async () => {
    const sludge = await match("污泥處理費", { unit: "kg" });
    expect(Object.fromEntries(sludge.candidates.map((c) => [c.factor.name, c.unit_fit]))).toEqual({
      污泥掩埋處理服務: "compatible",
      "氟化鈣污泥處理服務(物理處理)": "convertible",
    });
    expect(names(await match("廢溶劑處理"))).toEqual(["廢溶劑蒸餾回收處理服務"]);
  });

  it("keeps sludge and solvent treatment out of general refuse collection", async () => {
    const n = names(await match("垃圾清運", { limit: 25 }));
    expect(n).toContain("廢棄物焚化處理服務(岡山垃圾焚化廠)");
    // 污泥掩埋處理服務的名稱含「掩埋」，照一般掩埋處理列出；只因為點名污泥才列的不會出現。
    expect(n).not.toContain("氟化鈣污泥處理服務(物理處理)");
    expect(n).not.toContain("廢溶劑蒸餾回收處理服務");
  });

  it("lists only waste treatment for incineration, not products made by it", async () => {
    // 鹽酸的製程名稱含「焚化」，但它是化學品，不是廢棄物處理服務。
    for (const description of ["垃圾清運", "廢棄物焚化"]) {
      const n = names(await match(description, { limit: 25 }));
      expect(n).toContain("廢棄物焚化處理服務(岡山垃圾焚化廠)");
      expect(n).toContain("廢棄物焚化清理服務(南部科學工業園區-台南園區)");
      expect(n).not.toContain("鹽酸，32％（工業級，廢氣/廢液焚化回收法）");
    }
  });

  it("still finds the hydrochloric acid by its own name", async () => {
    const r = await search(db, { query: "鹽酸", limit: 10 });
    if (!("factors" in r)) throw new Error("expected a search result");
    expect(r.factors.map((f) => f.name)).toContain("鹽酸，32％（工業級，廢氣/廢液焚化回收法）");
  });
});

describe("garbage bags and plastic pipes", () => {
  it("treats garbage bags as plastic, not as refuse collection", async () => {
    for (const description of ["垃圾袋", "垃圾袋採購"]) {
      const r = await match(description, { limit: 25 });
      expect(r.matched_concepts).toEqual(["塑膠原料"]);
      expect(names(r)).toContain("聚丙烯(PP)");
      expect(names(r)).not.toContain("廢棄物焚化處理服務(岡山垃圾焚化廠)");
    }
  });

  it("still maps refuse collection to waste treatment", async () => {
    expect((await match("垃圾清運")).matched_concepts).toEqual(["廢棄物處理"]);
  });

  it("maps water pipes and PVC pipes to the PVC pipe factor", async () => {
    for (const description of ["水管", "PVC管", "pvc管材", "塑膠管採購"]) {
      const r = await match(description);
      expect(r.matched_concepts, description).toEqual(["塑膠管"]);
      expect(names(r), description).toEqual(["PVC塑膠管、PVC板"]);
    }
  });
});

describe("life insurance", () => {
  it("maps life and group insurance to the life insurance service, lookup only", async () => {
    for (const description of ["人身保險", "壽險保費", "團體保險", "員工團保", "員工保險"]) {
      const r = await match(description);
      expect(r.matched_concepts, description).toEqual(["人身保險"]);
      expect(names(r), description).toEqual(["人身保險服務"]);
      expect(r.candidates[0].unit_fit, description).toBe("lookup_only");
    }
  });

  it("does not map insurance premiums in general or social insurance", async () => {
    // 保險費常是產險（火險、車險），官方沒有產險係數；勞健保是社會保險，不是人身保險服務。
    for (const description of ["保險費", "勞健保"]) {
      const r = await matchActivity(db, { description });
      expect(r.ok, description).toBe(false);
    }
  });
});

describe("packaging materials and coated paper", () => {
  it("treats coated paper as paper, not copper", async () => {
    const r = await match("銅版紙", { limit: 25 });
    expect(r.matched_concepts).toEqual(["紙"]);
    expect(names(r)).toContain("原生木漿影印紙");
    expect(names(r)).not.toContain("純銅線");
  });

  it("does not list drinks in foil packs as packaging material", async () => {
    // 官方名稱含「鋁箔」的全是鋁箔包飲料與沐浴乳，沒有鋁箔材料本身。
    for (const description of ["包材", "包裝材料費"]) {
      const n = names(await match(description, { limit: 25 }));
      expect(n).toContain("單層瓦楞紙箱(加權平均)");
      expect(n).not.toContain("奶茶(250ml，鋁箔包裝)");
    }
  });

  it("maps paper containers, stretch film, foam and PET bottles", async () => {
    const cases: [string, string[]][] = [
      ["紙盒", ["食品包裝紙容器"]],
      ["紙餐盒採購", ["食品包裝紙容器"]],
      ["食品紙容器", ["食品包裝紙容器"]],
      ["伸縮膜", ["伸縮膜(LLDPE)"]],
      ["棧板膜", ["伸縮膜(LLDPE)"]],
      ["保麗龍", ["發泡聚苯乙烯"]],
      ["PET瓶", ["寶特瓶瓶身"]],
    ];
    for (const [description, expected] of cases) {
      const r = await match(description);
      expect(r.matched_concepts, description).toEqual(["包裝材料"]);
      expect([...new Set(names(r))], description).toEqual(expected);
    }    // 「緩衝材」本身查不到，但描述點名了 EPS，候選仍是發泡聚苯乙烯。
    const eps = await match("EPS 緩衝材");
    expect(eps.matched_concepts).toEqual(["包裝材料", "緩衝材"]);
    expect([...new Set(names(eps))]).toEqual(["發泡聚苯乙烯"]);
  });

  it("lists the new packaging materials under packaging in general", async () => {
    const n = names(await match("包材", { limit: 25 }));
    expect(n).toEqual(expect.arrayContaining(["食品包裝紙容器", "伸縮膜(LLDPE)", "發泡聚苯乙烯", "寶特瓶瓶身"]));
  });

  it("maps tinplate to the 馬口鐵 factors under steel", async () => {
    const r = await match("馬口鐵");
    expect(r.matched_concepts).toEqual(["鋼鐵"]);
    expect(names(r).sort()).toEqual(["馬口鐵", "馬口鐵（鍍錫鋼板）"]);
    expect(names(await match("鍍錫鋼板"))).toEqual(expect.arrayContaining(["馬口鐵", "馬口鐵（鍍錫鋼板）"]));
  });
});

describe("names that contain the word but are something else", () => {
  it("does not list a toilet paper holder as paper", async () => {
    for (const description of ["紙張", "衛生紙"]) {
      const n = names(await match(description, { limit: 25 }));
      expect(n, description).toContain("抽取式衛生紙");
      expect(n, description).not.toContain("不鏽鋼衛生紙架(9307S，抽取式)");
    }
  });

  it("does not list goods shipped in cartons as packaging or paper", async () => {
    for (const description of ["包材", "紙箱", "紙張"]) {
      const n = names(await match(description, { limit: 25 }));
      expect(n, description).not.toContain("反應性黑色紡織染料(適用於印花染色，紙箱包裝)");
    }
    expect(names(await match("紙箱"))).toContain("單層瓦楞紙箱(加權平均)");
  });

  it("does not list aluminous cement, aluminium chemicals or foil-pack drinks as aluminium", async () => {
    const n = names(await match("鋁材", { limit: 25 }));
    expect(n).toContain("鋁錠");
    expect(n).not.toContain("鋁質水泥");
    expect(n).not.toContain("多元氯化鋁");
    expect(n).not.toContain("奶茶(250ml，鋁箔包裝)");
  });

  it("does not list bottled beer as glass or bottled water as PET", async () => {
    const glass = names(await match("玻璃", { limit: 25 }));
    expect(glass).toContain("平板玻璃");
    expect(glass).not.toContain("經典台灣啤酒(600 ml，玻璃瓶裝)");
    expect(names(await match("塑膠原料", { limit: 25 }))).not.toContain("瓶裝水（600ml，PET包裝）");
  });

  it("does not list trucks and ships as diesel", async () => {
    const n = names(await match("柴油", { limit: 25 }));
    expect(n).toContain("柴油(於公路運輸移動源使用，2022)");
    for (const vehicle of ["營業大貨車(柴油)", "營業大客車(市區公車及公路客運-柴油)", "國內海運貨物運輸服務(柴油動力)", "以柴油動力垃圾車清除運輸一般廢棄物"]) {
      expect(n).not.toContain(vehicle);
    }
    // 「公務車」不含排除的車種，排除照樣有效。
    expect(names(await match("公務車柴油", { limit: 25 }))).not.toContain("營業大貨車(柴油)");
  });

  it("does not list stainless steel racks unless the description names a rack", async () => {
    for (const description of ["不鏽鋼", "鋼材"]) {
      const n = names(await match(description, { limit: 25 }));
      expect(n, description).not.toContain("不鏽鋼雙層牆角架(5326S)");
      expect(n, description).not.toContain("不鏽鋼衛生紙架(9307S，抽取式)");
    }
    expect(names(await match("不鏽鋼置物架", { limit: 25 }))).toContain("不鏽鋼雙層牆角架(5326S)");
  });
});

describe("food, chemical nicknames and chemicals named inside other chemicals", () => {
  const sorted = async (description: string) => names(await match(description, { limit: 25 })).sort();
  const noCandidates = async (description: string) => {
    const r = await matchActivity(db, { description });
    expect(r.ok, description).toBe(false);
    if (!r.ok) expect(r.error.code).toBe("no_candidates");
  };

  it("maps chicken, milk, sugar and table salt to the official food names", async () => {
    for (const d of ["雞肉", "雞胸肉", "雞腿"]) expect(await sorted(d), d).toEqual(["白肉雞"]);
    for (const d of ["牛奶", "鮮奶"]) expect(await sorted(d), d).toEqual(["鮮乳"]);
    // 砂糖、白糖、二砂另見 granulated sugar。
    expect(await sorted("砂糖")).toContain("蔗糖");
    for (const d of ["食鹽", "鹽巴"]) expect(await sorted(d), d).toEqual(["精鹽(食用鹽)"]);
  });

  it("maps hydrogen peroxide, baking soda and soda ash nicknames", async () => {
    expect(await sorted("雙氧水")).toEqual(["過氧化氫，30％"]);
    expect(await sorted("小蘇打")).toEqual(["碳酸氫鈉"]);
    expect(await sorted("純鹼")).toEqual(["碳酸鈉"]);
  });

  it("maps tea leaves to tea, not to tea eggs, foil-pack drinks or shampoo", async () => {
    expect(await sorted("茶葉")).toEqual(["紅茶", "綠茶（品種：青心大冇）", "高山烏龍茶(有烘培-部分發酵)"].sort());
    expect(await sorted("茶葉蛋")).toEqual(["茶葉蛋"]);
  });

  it("does not treat frozen food as refrigerant", async () => {
    await noCandidates("冷凍食品");
    expect(await sorted("冷凍白蝦")).toEqual(["養殖冷凍白蝦"]);
    expect(await sorted("冷凍毛豆")).toEqual(["冷凍毛豆仁"]);
    expect((await match("冷凍庫冷媒")).total_candidates).toBe(46);
  });

  it("lists only the chemical itself, not chemicals whose names contain it", async () => {
    await noCandidates("甲苯");
    expect(await sorted("二甲苯")).toEqual(["二甲苯", "對二甲苯/鄰二甲苯"].sort());
    expect(await sorted("硫酸")).toEqual(["硫酸，98％", "濃硫酸", "發煙硫酸"].sort());
    expect(await sorted("硫酸鈉")).not.toContain("硫酸，98％");
    expect(await sorted("硝酸")).toEqual(["硝酸，98％"]);
    expect(await sorted("醋酸")).toEqual(["冰醋酸(甲醇羰基化法)", "冰醋酸(醋酸甲酯與甲醇共沸物羰基合成法)"].sort());
    for (const d of ["乙醇", "酒精"]) expect(await sorted(d), d).toEqual(["乙醇"]);
    expect(await sorted("乙醇胺")).toEqual(["乙醇胺"]);
    expect(await sorted("甲醇")).toEqual(["甲醇"]);
    expect(await sorted("鹽酸")).toEqual(["鹽酸，32％（工業級，廢氣/廢液焚化回收法）", "鹽酸，37％"].sort());
  });
});

describe("fertilizer, gloves, soap and the towel rack that is not a towel", () => {
  const sorted = async (description: string) => names(await match(description, { limit: 25 })).sort();
  const noCandidates = async (description: string) => {
    const r = await matchActivity(db, { description });
    expect(r.ok, description).toBe(false);
    if (!r.ok) expect(r.error.code).toBe("no_candidates");
  };
  const FERTILIZERS = ["尿素", "硫酸銨", "硝酸銨鈣(肥料用)", "過磷酸鈣", "氯化鉀(肥料用)"].sort();

  it("maps fertilizer to the fertilizer chemicals, not to non-fertilizer grades, resin or a treatment service", async () => {
    for (const d of ["肥料", "化肥", "化學肥料"]) expect(await sorted(d), d).toEqual(FERTILIZERS);
  });

  it("narrows to nitrogen, phosphate or potash fertilizer", async () => {
    expect(await sorted("氮肥")).toEqual(["尿素", "硫酸銨", "硝酸銨鈣(肥料用)"].sort());
    expect(await sorted("磷肥")).toEqual(["過磷酸鈣"]);
    expect(await sorted("鉀肥")).toEqual(["氯化鉀(肥料用)"]);
  });

  it("does not offer chemical fertilizer for organic fertilizer", async () => {
    await noCandidates("有機肥料");
  });

  it("maps medical and disposable gloves to nitrile gloves but not latex gloves", async () => {
    for (const d of ["醫療手套", "檢驗手套", "拋棄式手套", "丁腈手套"]) expect(await sorted(d), d).toEqual(["丁腈橡膠手套"]);
    await noCandidates("乳膠手套");
  });

  it("maps soap to the bar soap", async () => {
    expect(await sorted("肥皂")).toEqual(["香皂（200公克）"]);
  });

  it("finds no towel instead of a towel rack, and no ethanol for alcohol swabs", async () => {
    await noCandidates("毛巾");
    expect(await sorted("毛巾架")).toContain("不鏽鋼置物毛巾架(9322S，雙管)");
    await noCandidates("酒精棉片");
    expect(await sorted("消毒酒精")).toEqual(["乙醇"]);
  });
});

describe("chemicals whose official name is part of another chemical's name", () => {
  const sorted = async (description: string) => names(await match(description, { limit: 25 })).sort();

  it("lists only the named chemical, not the longer names that contain it", async () => {
    const cases: [string, string[]][] = [
      ["硫酸鈉", ["硫酸鈉"]],
      ["硫酸銨", ["硫酸銨"]],
      ["硝酸銨", ["硝酸銨"]],
      ["磷酸", ["磷酸，85％"]],
      ["矽酸鈉", ["矽酸鈉"]],
      ["丁酮", ["丁酮"]],
      ["甲醛", ["甲醛，37％"]],
      ["尿素", ["尿素"]],
      ["乙二醇", ["乙二醇"]],
      ["聚丙烯", ["聚丙烯(PP)", "聚丙烯(PP)"]],
      ["低密度聚乙烯", ["低密度聚乙烯(LDPE)"]],
      ["聚醯胺6", ["聚醯胺6"]],
    ];
    for (const [d, expected] of cases) expect(await sorted(d), d).toEqual(expected);
  });

  it("still lists the longer chemical when the description names it", async () => {
    expect(await sorted("亞硫酸鈉")).toEqual(["亞硫酸鈉"]);
    expect(await sorted("過硫酸銨")).toEqual(["過硫酸銨"]);
    expect(await sorted("線性低密度聚乙烯")).toEqual(["線性低密度聚乙烯(LLDPE)"]);
    expect(await sorted("聚醯胺66")).toEqual(["聚醯胺66(尼龍66)"]);
    expect(await sorted("聚丙烯腈棉")).toEqual(["聚丙烯腈棉"]);
    expect(await sorted("尿素甲醛樹脂")).toEqual(["尿素甲醛樹脂(65％固形物)"]);
  });

  it("does not list acrylic fibre as plastic resin", async () => {
    const n = names(await match("塑膠原料", { limit: 25 }));
    expect(n).toContain("聚丙烯(PP)");
    expect(n).not.toContain("聚丙烯腈棉");
  });
});

describe("recycled materials named after what they were recovered from", () => {
  // 「再生料-廢冰箱-廢R12冷媒」算的是從廢冰箱回收的冷媒，不是冰箱。
  it("does not offer recycled materials for the product they were recovered from", async () => {
    for (const description of ["冰箱", "電視", "電器", "照明", "輪胎"]) {
      const r = await matchActivity(db, { description });
      if (r.ok) throw new Error(`${description}: expected no candidates, got ${r.candidates.map((c) => c.factor.name).join("、")}`);
      expect(r.error.code).toBe("no_candidates");
      expect(r.error.message).toContain("回收再生料");
      expect(r.error.message).toContain("再生料-");
    }
  });

  it("still offers recycled materials named by what they are", async () => {
    expect(names(await match("鋁", { limit: 25 }))).toContain("再生料-廢電子電器暨廢資訊物品-廢鋁");
    expect(names(await match("玻璃", { limit: 25 }))).toContain("再生料-廢照明光源-廢玻璃");
    expect(names(await match("碳黑"))).toEqual(["再生料-廢輪胎-再生碳黑"]);
    expect(names(await match("銅材", { limit: 25 }))).toContain("再生料-廢電子電器暨廢資訊物品-廢銅");
  });

  it("offers them all when the description says 再生料 or 再生", async () => {
    expect(names(await match("再生料", { limit: 25 }))).toContain("再生料-廢冰箱-廢R12冷媒");
    expect(names(await match("再生 輪胎"))).toEqual(expect.arrayContaining(["再生料-廢輪胎-再生碳黑", "再生料-廢輪胎-橡膠粉"]));
  });

  it("ignores the bracketed note after the recycled product", async () => {
    // 「（含容器廢棄階段）」是說明，再生產物是 PET 廢塑膠片，不是容器。
    const r = await matchActivity(db, { description: "容器" });
    expect(r.ok ? r.candidates.map((c) => c.factor.name) : []).not.toContain("再生料-廢容器-PET廢塑膠片（含容器廢棄階段）");
    expect(names(await match("PET廢塑膠片"))).toContain("再生料-廢容器-PET廢塑膠片（含容器廢棄階段）");
  });

  it("leaves literal search unchanged", async () => {
    const r = await search(db, { query: "冰箱", limit: 10 });
    if (!("factors" in r)) throw new Error("expected a search result");
    expect(r.factors.map((f) => f.name)).toEqual(["再生料-廢冰箱-廢R12冷媒"]);
  });
});

describe("paint, asphalt and the cement that is not paint", () => {
  it("maps paint and coatings to the water-based cement paint", async () => {
    for (const description of ["油漆費", "外牆塗料", "乳膠漆", "paint"]) {
      const r = await match(description);
      expect(r.matched_concepts).toEqual(["油漆與塗料"]);
      expect(names(r)).toEqual(["水性水泥漆"]);
    }
  });

  it("does not list the paint for cement, whether said alone or in a ledger line", async () => {
    for (const description of ["水泥", "水泥採購"]) {
      const n = names(await match(description, { limit: 25 }));
      expect(n).toContain("水泥(不分型號)");
      expect(n).not.toContain("水性水泥漆");
    }
  });

  it("lists the paint when the description names cement paint", async () => {
    expect(names(await match("水泥漆"))).toEqual(["水性水泥漆"]);
  });

  it("maps 柏油 to asphalt concrete only", async () => {
    const r = await match("柏油路面");
    expect(r.matched_concepts).toEqual(["水泥與混凝土"]);
    expect(names(r)).toEqual(["密級配瀝青混凝土(混和料比例1.9％)"]);
    // 說「瀝青」時，燃料「瀝青（固定燃燒）」是字面上符合的，照列；水泥與一般混凝土不列。
    const n = names(await match("瀝青鋪設"));
    expect(n).toContain("密級配瀝青混凝土(混和料比例1.9％)");
    expect(n).not.toContain("R45水泥混凝土");
  });

  it("still finds the paint by literal search for 水泥", async () => {
    const r = await search(db, { query: "水泥", limit: 20 });
    if (!("factors" in r)) throw new Error("expected a search result");
    expect(r.factors.map((f) => f.name)).toContain("水性水泥漆");
  });
});

describe("literal search through official aliases", () => {
  const categories = async (query: string) => {
    const r = await search(db, { query, limit: 50 });
    if (!("factors" in r)) throw new Error("expected a search result");
    return new Set(r.factors.map((f) => f.category));
  };

  it("does not return tap water for 飲用水, whose 用水 is only part of a longer term", async () => {
    const r = await search(db, { query: "飲用水", limit: 50 });
    if (!("factors" in r)) throw new Error("expected a search result");
    expect(r.factors.map((f) => f.name)).toEqual(["包裝飲用水"]);
    expect(r.total).toBe(1);
  });

  it("still finds tap water and electricity when the alias is the user's own word", async () => {
    expect(await categories("辦公室用水")).toContain("water");
    expect(await categories("自來水")).toContain("water");
    expect(await categories("辦公室一年的用電")).toContain("electricity");
  });
});

describe("refrigerants", () => {
  it("maps air conditioning to refrigerant GWP factors and asks which refrigerant and on what basis", async () => {
    const m = await match("辦公室冷氣冷媒補充", { unit: "kg" });
    expect(m.candidates.every((c) => c.factor.factor_type === "fugitive_emission")).toBe(true);
    expect(m.total_candidates).toBe(46);
    expect(m.questions_to_resolve.join()).toContain("哪一種冷媒");
    expect(m.candidates[0].next_step).toContain("optional_context.refrigerant");
  });

  it("narrows to the named refrigerant", async () => {
    expect(names(await match("R-32"))).toEqual(["二氟甲烷（HFC-32）"]);
  });
});

describe("no match", () => {
  it("says so instead of offering something unrelated", async () => {
    const r = await matchActivity(db, { description: "員工聚餐便當" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.code).toBe("no_candidates");
  });

  it("says the data is not loaded on an empty database", async () => {
    const r = await matchActivity(createTestDb(), { description: "電費" });
    if (r.ok) throw new Error("expected a failure");
    expect(r.error.code).toBe("data_not_loaded");
  });
});

describe("term table", () => {
  it("has unique concept IDs and no empty terms or selectors", () => {
    expect(new Set(CONCEPTS.map((c) => c.id)).size).toBe(CONCEPTS.length);
    for (const c of CONCEPTS) expect(c.terms.length > 0 && c.selectors.length > 0, c.id).toBe(true);
  });

  it("still credits a term that belongs to two concepts to both", () => {
    expect(conceptsIn("水電費").map((c) => c.id)).toEqual(["electricity", "water"]);
    expect(conceptsIn("瓦斯費").map((c) => c.id)).toEqual(["natural-gas", "lpg"]);
    expect(conceptsIn("桶裝瓦斯").map((c) => c.id)).toEqual(["lpg"]);
  });

  it("suggests nothing for a query that already names an official word or matches no concept", () => {
    expect(relatedTerms("聚丙烯")).toEqual([]);
    expect(relatedTerms("員工旅遊")).toEqual([]);
  });
});

describe("copy paper, aluminium windows, gear oil and coffee; batteries, laptop parts and cable resin that are not what was asked", () => {
  const none = async (d: string) => {
    const r = await matchActivity(db, { description: d });
    expect(r.ok, d).toBe(false);
  };

  it("maps A4 paper and similar to copy paper only", async () => {
    for (const d of ["A4紙", "A3紙 10 包", "列印紙", "影印用紙", "copy paper"]) {
      expect(names(await match(d)).sort(), d).toEqual(["再生影印紙", "原生木漿影印紙", "原生木漿影印紙"]);
    }
  });

  it("maps aluminium windows and doors to window frames, not ingots or recycled aluminium", async () => {
    for (const d of ["鋁門窗", "鋁窗更換", "鋁門", "門窗工程"]) {
      expect(names(await match(d)), d).toEqual(["門窗鋁框", "門窗鋁框"]);
    }
    expect(names(await match("鋁材"))).toContain("鋁錠");
  });

  it("maps gear and hydraulic oil to lubricating oil", async () => {
    for (const d of ["齒輪油", "液壓油", "油壓油"]) {
      const m = await match(d);
      expect(m.matched_concepts, d).toEqual(["潤滑油"]);
      expect(names(m), d).toContain("潤滑油(未燃燒，2022)");
    }
  });

  it("maps coffee to black coffee and leaves out coffee mushrooms; beans and grounds find nothing", async () => {
    for (const d of ["咖啡", "美式咖啡", "coffee"]) expect(names(await match(d)), d).toEqual(["黑咖啡"]);
    expect(names(await match("咖啡菇"))).toEqual(["咖啡菇(秀珍菇)"]);
    for (const d of ["咖啡豆", "咖啡粉"]) await none(d);
  });

  it("finds nothing for vehicle urea solution, which is not solid urea", async () => {
    for (const d of ["尿素水", "車用尿素"]) await none(d);
    expect(names(await match("尿素"))).toEqual(["尿素"]);
  });

  it("does not list solar cells or a battery-powered faucet for batteries", async () => {
    for (const d of ["電池", "乾電池", "鋰電池"]) {
      const r = await matchActivity(db, { description: d });
      if (r.ok) throw new Error(`expected nothing for ${d}, got ${names(r).join()}`);
      expect(r.error.code, d).toBe("no_candidates");
    }
    const dry = await matchActivity(db, { description: "乾電池" });
    if (!dry.ok) expect(dry.error.message).toContain("再生料-廢乾電池-鋅");
    expect(names(await match("太陽能電池"))).toEqual(["單晶矽太陽能電池"]);
    expect(names(await match("電池感應式水龍頭"))).toEqual(["電池感應式水龍頭(HB-4100LR)"]);
  });

  it("lists the laptop itself, not its packaging or parts, unless a part is named", async () => {
    for (const d of ["筆電", "電腦"]) expect(names(await match(d)), d).toEqual(["筆記型電腦(11.6吋)"]);
    expect(names(await match("筆電鍵盤"))).toContain("筆記型電腦鍵盤");
    for (const d of ["電腦設備", "桌上型電腦", "電腦主機", "電腦螢幕"]) await none(d);
  });

  it("finds nothing for wire and cable instead of the PVC resin made for them", async () => {
    for (const d of ["電線", "電纜", "電線電纜"]) await none(d);
    expect(names(await match("電線電纜用聚氯乙烯"))).toContain("聚氯乙烯(膠膜，膠布，電線電纜用)");
  });
});

describe("vinegar, rice, drinks, liquor and seasoning; paper bags and cushioning that are not what was asked", () => {
  const none = async (d: string) => {
    const r = await matchActivity(db, { description: d });
    expect(r.ok, d).toBe(false);
  };
  const VINEGAR = ["食用醋(糯米醋)", "食用醋(酒粕醋)"];

  it("maps vinegar to table vinegar, not acetic acid chemicals or bamboo vinegar", async () => {
    for (const d of ["醋", "白醋", "烏醋", "糯米醋", "vinegar"]) expect(names(await match(d)).sort(), d).toEqual(VINEGAR);
    expect(names(await match("竹醋液"))).toEqual(["竹醋液(以土窯生產)"]);
    expect(names(await match("冰醋酸"))).toContain("冰醋酸(甲醇羰基化法)");
  });

  it("maps white rice to the rice factors and leaves out rice vinegar", async () => {
    for (const d of ["白米", "稻米", "食米"]) expect(names(await match(d)).sort(), d).toEqual(["有機越光米", "良質米(高雄139號品種)"]);
  });

  it("maps drinks to soft drinks, juice, carton tea and soy milk, not body wash, water or liquor", async () => {
    const n = names(await match("飲料", { limit: 25 })).sort();
    expect(n).toEqual(["可樂(寶特瓶裝，600ml)", "奶茶(250ml，鋁箔包裝)", "柳橙汁(寶特瓶裝，450ml)", "紅茶(250ml，鋁箔包裝)", "綠茶(250ml，鋁箔包裝)", "綠茶（300ml，鋁箔包裝）", "豆漿(450ml，鋁箔包裝)"]);
    expect(names(await match("飲品"))).toEqual(expect.arrayContaining(["可樂(寶特瓶裝，600ml)"]));
    expect(names(await match("果汁"))).toEqual(["柳橙汁(寶特瓶裝，450ml)"]);
  });

  it("maps liquor to beer and sorghum liquor", async () => {
    for (const d of ["酒類", "酒水"]) expect(names(await match(d)).sort(), d).toEqual(["經典台灣啤酒(330 ml，紙箱24罐裝)", "經典台灣啤酒(600 ml，玻璃瓶裝)", "金牌台灣啤酒(330 ml，收縮膜6罐裝)", "金牌台灣啤酒(600 ml，紙箱12瓶裝)", "高粱酒(58度，600ml)"]);
  });

  it("maps seasoning to soy sauce, vinegar, salt, sugar and miso", async () => {
    for (const d of ["調味料", "調味品"]) {
      expect(names(await match(d, { limit: 25 })).sort(), d).toEqual(["味噌", "精鹽(食用鹽)", "蔗糖", "醬油(黃豆釀造)", ...VINEGAR].sort());
    }
  });

  it("does not list cement or soil treatment sold in paper bags for paper bags", async () => {
    expect(names(await match("紙袋"))).toEqual(["未漂白牛皮紙袋和麻袋用紙"]);
    const bagged = names(await match("紙袋裝水泥"));
    expect(bagged).toContain("新型高爐水泥(50kg，紙袋裝)");
    expect(bagged).not.toContain("未漂白牛皮紙袋和麻袋用紙");
    expect(bagged).not.toContain("地質改良處理劑(50kg，紙袋裝)");
  });

  it("finds nothing for cushioning instead of the hot-melt glue used to assemble it", async () => {
    for (const d of ["緩衝材", "緩衝材料"]) await none(d);
    expect(names(await match("緩衝材料組裝用熱熔膠"))).toEqual(["緩衝材料組裝用熱熔膠"]);
  });
});

describe("foil packs are carton drinks, not aluminium; foil itself has no factor", () => {
  const FOIL_DRINKS = ["奶茶(250ml，鋁箔包裝)", "紅茶(250ml，鋁箔包裝)", "綠茶(250ml，鋁箔包裝)", "綠茶（300ml，鋁箔包裝）", "豆漿(450ml，鋁箔包裝)"].sort();

  it("maps foil packs to the foil-pack drinks only, not body wash, aluminium ingots or recycled aluminium", async () => {
    for (const d of ["鋁箔包", "鋁箔包裝", "鋁箔包飲料"]) {
      const r = await match(d, { limit: 25 });
      expect(names(r).sort(), d).toEqual(FOIL_DRINKS);
      expect(r.matched_concepts, d).toEqual(["飲料"]);
    }
  });

  it("finds nothing for foil and says the official data has no factor for foil itself", async () => {
    for (const d of ["鋁箔", "鋁箔紙"]) {
      const r = await matchActivity(db, { description: d });
      expect(r.ok, d).toBe(false);
      if (r.ok) continue;
      expect(r.error.code, d).toBe("no_candidates");
      expect(r.error.message, d).toContain("官方沒有鋁箔材料本身的係數");
    }
  });

  it("keeps aluminium, packaging and drinks as they were", async () => {
    const al = names(await match("鋁材", { limit: 25 }));
    expect(al).toContain("鋁錠");
    for (const f of FOIL_DRINKS) expect(al).not.toContain(f);
    const pack = names(await match("包材", { limit: 25 }));
    expect(pack).toContain("單層瓦楞紙箱(加權平均)");
    for (const f of FOIL_DRINKS) expect(pack).not.toContain(f);
    expect(names(await match("飲料", { limit: 25 }))).not.toContain("沐浴乳(15ml，鋁箔包裝)");
  });

  it("still finds the foil-pack body wash when it is named", async () => {
    expect(names(await match("沐浴乳(15ml，鋁箔包裝)", { limit: 25 }))[0]).toBe("沐浴乳(15ml，鋁箔包裝)");
  });
});

describe("aluminium cans have no factor; canned goods are beer and waste containers are recycled ingots", () => {
  const CAN_INGOTS = ["再生料-廢鋁容器-鋁錠", "再生料-廢鋁容器-鋁錠（含容器廢棄階段）"].sort();

  it("finds nothing for aluminium cans and says the official data has no factor for them", async () => {
    for (const d of ["鋁罐", "鋁罐裝", "易開罐", "鋁容器"]) {
      const r = await matchActivity(db, { description: d });
      expect(r.ok, d).toBe(false);
      if (r.ok) continue;
      expect(r.error.code, d).toBe("no_candidates");
      expect(r.error.message, d).toContain("官方沒有鋁罐");
      expect(r.error.message, d).toContain("台灣啤酒");
      expect(r.error.message, d).toContain("再生鋁錠");
    }
  });

  it("says an aluminium container only appears as the source of recycled ingots", async () => {
    const r = await matchActivity(db, { description: "鋁容器" });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.error.message).toContain("只有回收再生料");
    expect((r.error.details as { recycled_materials_only?: string[] }).recycled_materials_only?.sort()).toEqual(CAN_INGOTS);
  });

  it("still lists the recycled ingots from cans when recycled material is asked for", async () => {
    expect(names(await match("鋁罐再生料", { limit: 25 })).sort()).toEqual(CAN_INGOTS);
  });

  it("keeps aluminium, drinks and beer as they were", async () => {
    const al = names(await match("鋁材", { limit: 25 }));
    expect(al).toContain("鋁錠");
    expect(al).toEqual(expect.arrayContaining(CAN_INGOTS));
    expect(names(await match("飲料", { limit: 25 }))).not.toContain("經典台灣啤酒(330 ml，紙箱24罐裝)");
    expect(names(await match("啤酒", { limit: 25 })).sort()).toEqual(["經典台灣啤酒(330 ml，紙箱24罐裝)", "經典台灣啤酒(600 ml，玻璃瓶裝)", "金牌台灣啤酒(330 ml，收縮膜6罐裝)", "金牌台灣啤酒(600 ml，紙箱12瓶裝)"]);
  });
});

describe("canned drinks are only beer; bottled drinks are the PET-bottled ones; canned and bottled beer", () => {
  const CANNED_BEER = ["經典台灣啤酒(330 ml，紙箱24罐裝)", "金牌台灣啤酒(330 ml，收縮膜6罐裝)"].sort();
  const BOTTLED_BEER = ["經典台灣啤酒(600 ml，玻璃瓶裝)", "金牌台灣啤酒(600 ml，紙箱12瓶裝)"].sort();
  const PET_DRINKS = ["可樂(寶特瓶裝，600ml)", "柳橙汁(寶特瓶裝，450ml)"].sort();

  it("finds nothing for canned drinks and says the only canned products are Taiwan beer", async () => {
    for (const d of ["罐裝飲料", "飲料罐", "鋁罐飲料", "鋁罐裝飲料"]) {
      const r = await matchActivity(db, { description: d });
      expect(r.ok, d).toBe(false);
      if (r.ok) continue;
      expect(r.error.code, d).toBe("no_candidates");
      expect(r.error.message, d).toContain("官方沒有非酒精罐裝飲料");
      expect(r.error.message, d).toContain("台灣啤酒");
    }
  });

  it("maps bottled drinks to the PET-bottled drinks only, not foil packs, water or beer", async () => {
    for (const d of ["瓶裝飲料", "寶特瓶飲料"]) expect(names(await match(d, { limit: 25 })).sort(), d).toEqual(PET_DRINKS);
  });

  it("maps canned beer to the canned Taiwan beer and bottled beer to the 600 ml bottles", async () => {
    for (const d of ["罐裝啤酒", "啤酒罐", "鋁罐裝啤酒"]) expect(names(await match(d, { limit: 25 })).sort(), d).toEqual(CANNED_BEER);
    expect(names(await match("瓶裝啤酒", { limit: 25 })).sort()).toEqual(BOTTLED_BEER);
  });

  it("keeps drinks, beer and aluminium cans as they were", async () => {
    const drinks = names(await match("飲料", { limit: 25 }));
    expect(drinks).toEqual(expect.arrayContaining([...PET_DRINKS, "奶茶(250ml，鋁箔包裝)"]));
    for (const b of [...CANNED_BEER, ...BOTTLED_BEER]) expect(drinks).not.toContain(b);
    expect(names(await match("啤酒", { limit: 25 })).sort()).toEqual([...CANNED_BEER, ...BOTTLED_BEER].sort());
    const can = await matchActivity(db, { description: "鋁罐" });
    expect(can.ok).toBe(false);
    if (!can.ok) expect(can.error.message).toContain("官方沒有鋁罐");
  });
});

describe("packaged coffee has no factor; canned tea and juice share the canned-drink explanation", () => {
  const noCandidates = async (d: string, ...phrases: string[]) => {
    const r = await matchActivity(db, { description: d });
    expect(r.ok, d).toBe(false);
    if (r.ok) return;
    expect(r.error.code, d).toBe("no_candidates");
    for (const p of phrases) expect(r.error.message, d).toContain(p);
  };

  it("finds nothing for canned, bottled or instant coffee and says only a cup of black coffee is listed", async () => {
    for (const d of ["罐裝咖啡", "咖啡罐", "瓶裝咖啡", "即溶咖啡", "罐裝黑咖啡", "瓶裝黑咖啡"]) {
      await noCandidates(d, "以杯計的黑咖啡", "罐裝、瓶裝或即溶咖啡", "台灣啤酒");
    }
  });

  it("explains canned tea, milk tea and juice with the canned-drink note", async () => {
    for (const d of ["罐裝茶", "罐裝奶茶", "罐裝果汁"]) await noCandidates(d, "官方沒有非酒精罐裝飲料");
  });

  it("keeps coffee, coffee beans and canned drinks as they were", async () => {
    for (const d of ["咖啡", "美式咖啡"]) expect(names(await match(d)), d).toEqual(["黑咖啡"]);
    await noCandidates("咖啡豆");
    await noCandidates("罐裝飲料", "官方沒有非酒精罐裝飲料");
  });
});

describe("single characters: steel, iron, pens and sand", () => {
  const noCandidates = async (d: string, ...phrases: string[]) => {
    const r = await matchActivity(db, { description: d });
    expect(r.ok, d).toBe(false);
    if (r.ok) return;
    expect(r.error.code, d).toBe("no_candidates");
    for (const p of phrases) expect(r.error.message, d).toContain(p);
  };
  const IRON = ["再生料-廢鐵容器-碎鐵", "生鐵", "馬口鐵", "馬口鐵（鍍錫鋼板）"].sort();

  it("maps steel to the steel concept, same as steel material, without household racks", async () => {
    const steel = await match("鋼", { limit: 25 });
    expect(steel.matched_concepts).toEqual(["鋼鐵"]);
    expect(names(steel).sort()).toEqual(names(await match("鋼材", { limit: 25 })).sort());
    expect(names(steel)).toContain("鋼板");
    expect(names(steel)).not.toContain("不鏽鋼衛生紙架(9307S，抽取式)");
  });

  it("maps iron to iron materials, not railways, drums, slag or iron oxide", async () => {
    for (const d of ["鐵", "鐵材"]) expect(names(await match(d, { limit: 25 })).sort(), d).toEqual(IRON);
    // 鐵桶、鐵路、鐵渣、氧化鐵是別的東西的名稱，照直接搜尋列出它們自己，不帶出鐵材。
    expect(names(await match("鐵桶")).sort()).toEqual(["受阻胺光安定劑 (53gal鐵桶包裝)"]);
    expect(names(await match("鐵渣"))).toEqual(["鐵渣(煤灰礦泥拌合料，散裝)"]);
    expect(names(await match("氧化鐵"))).toEqual(["氧化鐵粉"]);
    expect(names(await match("鐵路", { limit: 25 }))).not.toContain("生鐵");
  });

  it("finds nothing for pens and says there is no stationery factor", async () => {
    await noCandidates("筆", "官方沒有文具", "筆記型電腦");
    expect((await match("電費一筆", { limit: 25 })).matched_concepts).not.toContain("筆");
  });

  it("finds nothing for sand and gravel and says what the names with sand are", async () => {
    for (const d of ["砂", "砂石", "河砂"]) await noCandidates(d, "官方沒有砂石", "砂糖", "水泥砂漿", "再生玻璃砂");
  });

  it("keeps steel material, laptops, sugar, high-speed rail, mortar and named sugar as they were", async () => {
    expect(names(await match("鋼材", { limit: 25 }))).not.toContain("不鏽鋼衛生紙架(9307S，抽取式)");
    expect(names(await match("筆電"))).toEqual(["筆記型電腦(11.6吋)"]);
    expect(names(await match("砂糖", { limit: 25 }))).toContain("蔗糖");
    expect(names(await match("高鐵"))).toEqual(["高速鐵路運輸服務"]);
    expect(names(await match("水泥砂漿"))).toContain("水泥砂漿(1:2)");
    expect(names(await match("精製特砂(25公斤)"))).toContain("精製特砂(25公斤)");
  });
});

describe("granulated sugar", () => {
  const TSC_SUGAR = ["精製二砂(25公斤)", "精製二砂(25公斤)", "自產二砂(50公斤)", "精製特砂(1公噸，太空袋裝)", "精製特砂(50公斤)", "精製特砂(50公斤)", "精製特砂(25公斤)", "精製細砂(25公斤)", "精製細砂(25公斤)"];
  const sorted = async (description: string, unit?: string) => names(await match(description, { limit: 25, unit })).sort();

  it("lists sucrose and Taiwan Sugar's refined and raw sugar for 砂糖, 白糖 and sugar", async () => {
    for (const d of ["砂糖", "白糖", "sugar"]) expect(await sorted(d), d).toEqual(["蔗糖", ...TSC_SUGAR].sort());
  });

  it("keeps the 2022 records with a suspected unit error lookup-only and ranks the calculable ones first", async () => {
    const m = await match("砂糖", { unit: "kg", limit: 25 });
    expect(m.candidates.slice(0, 2).map((c) => [c.factor.name, c.unit_fit])).toEqual([["蔗糖", "compatible"], ["精製特砂(1公噸，太空袋裝)", "convertible"]]);
    const of2022 = m.candidates.filter((c) => c.factor.announcement_year === 2022);
    expect(of2022.map((c) => c.unit_fit)).toEqual(Array(4).fill("lookup_only"));
  });

  it("lists only the three 二砂 records for 二砂", async () => {
    expect(await sorted("二砂")).toEqual(["精製二砂(25公斤)", "精製二砂(25公斤)", "自產二砂(50公斤)"]);
  });

  it("keeps 特砂, 細砂 and 液糖 as they were", async () => {
    expect(await sorted("特砂")).toEqual(["精製特砂(1公噸，太空袋裝)", "精製特砂(25公斤)", "精製特砂(50公斤)", "精製特砂(50公斤)"]);
    expect(await sorted("細砂")).toEqual(["精製細砂(25公斤)", "精製細砂(25公斤)"]);
    expect(await sorted("液糖")).toEqual(["特製液糖(20公噸)", "特製液糖(20公噸)", "轉化液糖(20公噸)"]);
  });
});

describe("one product announced in several years", () => {
  const MULTI = "同一品項有多個公告年份";

  it("lists the newer announcement first for 級配料, without the fixed hash order putting 2016 first", async () => {
    const m = await match("級配料", { limit: 25 });
    expect(m.candidates.map((c) => [c.factor.id, c.factor.announcement_year])).toEqual([
      ["cfp-292d9a13fd15d0ec", 2022],
      ["cfp-1393abb15f4ea068", 2016],
      ["cfp-d9551d595edde03c", 2022],
      ["cfp-a4ac40d9cae0c674", 2016],
    ]);
  });

  it("asks which year's assessment to use and lists the years of each product", async () => {
    for (const unit of [undefined, "t"]) {
      const q = (await match("級配料", { limit: 25, unit })).questions_to_resolve;
      const multi = q.filter((x) => x.includes(MULTI));
      expect(multi, String(unit)).toHaveLength(1);
      expect(multi[0]).toContain("氣冷轉爐石級配料(散裝)（中聯資源股份有限公司）：2022、2016");
      expect(multi[0]).toContain("氣冷高爐石級配料(散裝)（中聯資源股份有限公司）：2022、2016");
      expect(multi[0]).toContain("本服務不會代為選擇");
    }
  });

  it("does not ask when the same name comes from different departments or only one year", async () => {
    // 聚丙烯(PP)：環境部 2015 與經濟部工業局 2013，是不同發布單位，不算同一品項。
    expect((await match("聚丙烯(PP)", { limit: 25 })).questions_to_resolve.join()).not.toContain(MULTI);
    // 台糖 2014 與 2022 的發布單位寫法不同（台灣糖業公司、台灣糖業股份有限公司小港廠），照官方視為不同。
    expect((await match("砂糖", { limit: 25 })).questions_to_resolve.join()).not.toContain(MULTI);
    expect((await match("鋼板")).questions_to_resolve.join()).not.toContain(MULTI);
  });

  it("does not let a newer lookup-only record jump ahead of a calculable one", async () => {
    const m = await match("砂糖", { unit: "kg", limit: 25 });
    expect(m.candidates.slice(0, 2).map((c) => c.factor.name)).toEqual(["蔗糖", "精製特砂(1公噸，太空袋裝)"]);
  });
});

describe("official names longer than D1's LIKE pattern limit", () => {
  const LUODONG = "廢(污)水處理服務(羅東地區水資源回收中心)";
  const NANZI = "廢（污）水處理服務（高雄市楠梓污水處理廠）";

  it("the test database enforces the same 50-byte limit as D1, so these names would fail with LIKE", () => {
    expect(new TextEncoder().encode(`%${LUODONG}%`).length).toBeGreaterThan(50);
    expect(new TextEncoder().encode(`%${NANZI}%`).length).toBeGreaterThan(50);
  });

  it("search_emission_factors finds a record by its full official name", async () => {
    const r = await search(db, { query: LUODONG });
    if (!("total" in r)) throw new Error(`expected a search result, got ${JSON.stringify(r)}`);
    expect(r.total).toBe(2);
    const n = await search(db, { query: NANZI });
    if (!("total" in n)) throw new Error(`expected a search result, got ${JSON.stringify(n)}`);
    expect(n.total).toBe(1);
  });

  it("match_activity lists both years for the full name, newer first, with the several-years question", async () => {
    const m = await match(LUODONG, { limit: 25 });
    expect(m.candidates.map((c) => [c.factor.value, c.factor.announcement_year])).toEqual([["0.34", 2020], ["0.3", 2017]]);
    expect(m.questions_to_resolve.join()).toContain("同一品項有多個公告年份");
  });

  it("still treats % and _ in a query as plain characters", async () => {
    for (const q of ["%", "_", "水處理%"]) {
      const r = await search(db, { query: q });
      if (!("total" in r)) throw new Error("expected a search result");
      expect(r.total, q).toBe(0);
    }
  });
});

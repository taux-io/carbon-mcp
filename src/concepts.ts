/**
 * 用詞對照表：使用者（或 ERP 的會計科目）怎麼說 → 官方係數的名稱裡找什麼。
 *
 * 這是本服務整理的對照，不是官方資料。它只用來「找候選」，絕不用來替使用者選定係數：
 * 「塑膠原料」對到聚丙烯、聚乙烯、聚氯乙烯……哪一個才對，只有使用者知道。
 *
 * 規則：keyword 必須確實出現在已收錄係數的名稱裡。產品碳足跡的名稱來自環境部的即時資料，
 * 離線測試看不到，所以用 `npm run check-concepts` 對跑著的服務檢查每個 keyword 都找得到係數。
 * selectors 的順序就是候選的排序。
 */
import type { Category } from "./types";

export interface Selector {
  category: Category;
  /** 係數名稱需包含的字。不給就是該類別全部。 */
  keyword?: string;
  /** 概括用的字（「紙」「鋼」）：只在描述沒有點名更具體的品項時才用。 */
  broad?: boolean;
  /** 使用者對這個品項的說法（「高鐵」→「高速鐵路運輸服務」）。描述裡出現就只取這個品項，與點名 keyword 同效。 */
  aliases?: string[];
  /** 只在描述點名這個品項時才列（「污泥」不屬於一般的「垃圾清運」）。 */
  specific?: boolean;
  /**
   * 名稱含 keyword、但其實是別的東西時要排除的字（「水泥」不列「水性水泥漆」）。
   * 描述本身說了這個字就不排除。描述直接搜尋到的係數也照這條排除，見 match.ts。
   */
  excluding?: string[];
}

export interface Concept {
  id: string;
  label: string;
  /** 使用者的說法。出現在描述裡就算符合（不分大小寫）。 */
  terms: string[];
  /**
   * 只說明場合的說法（「出差」「差旅」）。描述裡沒有別的品項時才算符合；
   * 「出差住飯店」要的是住宿，「出差加油」要的是汽油，不是把旅客運輸也列進來。
   */
  occasionTerms?: string[];
  selectors: Selector[];
  /** 官方沒有這項的係數時，查不到要附上的說明（「鋁箔」只有鋁箔包飲料，沒有鋁箔材料本身）。 */
  noFactor?: string;
}

const footprint = (...keywords: string[]): Selector[] => keywords.map((keyword) => ({ category: "product_footprint", keyword }));
const named = (keyword: string, ...aliases: string[]): Selector => ({ category: "product_footprint", keyword, aliases });
const broad = (keyword: string): Selector => ({ category: "product_footprint", keyword, broad: true });
const specific = (keyword: string, ...aliases: string[]): Selector => ({ ...named(keyword, ...aliases), specific: true });
const excluding = (selector: Selector, ...words: string[]): Selector => ({ ...selector, excluding: words });
const fp = (keyword: string): Selector => ({ category: "product_footprint", keyword });

// 名稱含這個字、但東西不是它的：字只出現在包裝說明裡（「紙箱包裝」「PET包裝」「玻璃瓶裝」），
// 或是另一個東西的名稱（「衛生紙架」「鋁質水泥」「多元氯化鋁」「貨車(柴油)」）。不用「包裝」當排除字：
// 「食品包裝紙容器」「筆記型電腦包裝紙箱」是真的包材。
const COPY_PAPER = ["A4紙", "A3紙", "列印紙", "影印用紙", "copy paper", "printer paper"];
const NOT_PAPER = ["紙架", "紙箱包裝", "紙袋裝", "罐裝", "瓶裝"];
// 柴油不排除「車」：「公務車柴油」的描述含「車」，排除就會失效。
const NOT_FUEL = ["貨車", "客車", "遊覽車", "垃圾車", "運輸服務"];
// 「茶葉」不是茶葉蛋，也不是鋁箔包裝的茶飲料、擂茶與綠茶洗髮精。
const NOT_TEA = ["茶葉蛋", "鋁箔包裝", "擂茶", "洗髮精"];
// 「氯化鉀(非肥料用)」「硝酸鈉 (非肥料用)」不是肥料；「轉化肥料處理服務」是廢棄物處理；尿素甲醛樹脂是樹脂；
// 過硫酸銨是氧化劑，名稱含「硫酸銨」但不是肥料。
const NOT_FERTILIZER = ["非肥料用", "處理服務", "甲醛", "過硫酸"];

/**
 * 化學品的官方名稱直接搜尋就找得到，但它也是別的化學品名稱的一部分：「硫酸」之於「硫酸鈉」「亞硫酸鈉」，
 * 「甲苯」之於「二甲苯」。右邊是那些名稱裡的字，候選不列它們；描述說的就是其中之一（「硫酸鈉」）時，
 * 那個字會佔住描述（見 NOT_TERMS），不算這個化學品。
 */
const LOOKALIKES = {
  // 官方沒有甲苯的係數，名稱含「甲苯」的都是二甲苯；說「甲苯」查不到，不拿二甲苯代替。
  甲苯: ["二甲苯"],
  硫酸: ["亞硫酸", "過硫酸", "硫代硫酸", "硫酸鈉", "硫酸銨", "硫酸鹽", "硫酸酯"],
  硝酸: ["亞硝酸", "硝酸銨", "硝酸鈉"],
  // 冰醋酸就是醋酸，照列。
  醋酸: ["醋酸乙烯", "醋酸丙烯酯"],
  乙醇: ["乙醇胺"],
  // 「冰醋酸(甲醇羰基化法)」是用甲醇做的醋酸，不是甲醇。
  甲醇: ["冰醋酸"],
  // 「多元氯化鋁(鋁灰鹽酸法)」是用鹽酸做的多元氯化鋁。單說「鹽」不處理：只有一個字，會吃掉「鹽酸」這類說法。
  鹽酸: ["鹽酸法"],
  硫酸鈉: ["亞硫酸鈉", "過硫酸鈉", "硫代硫酸鈉"],
  硫酸銨: ["過硫酸銨"],
  硝酸銨: ["硝酸銨鈣"],
  磷酸: ["過磷酸"],
  矽酸鈉: ["偏矽酸鈉"],
  // 丁酮是甲基乙基酮（MEK），甲基異丁酮（MIBK）是另一種溶劑。
  丁酮: ["甲基異丁酮"],
  甲醛: ["尿素甲醛", "聚甲醛"],
  尿素: ["尿素甲醛"],
  乙二醇: ["乙二醇丁醚", "聚乙二醇"],
  // 聚丙烯腈棉是壓克力纖維，不是聚丙烯。
  聚丙烯: ["聚丙烯腈"],
  低密度聚乙烯: ["線性低密度聚乙烯"],
  聚醯胺6: ["聚醯胺66"],
  // 單體（乙烯、丙烯、丁二烯）不收：名稱含它們的是一長串聚合物，排除了「聚乙烯」又會字面帶出聚乙烯醇，沒完沒了。
};
const chemical = (id: string, keyword: keyof typeof LOOKALIKES, ...terms: string[]): Concept => ({
  id, label: keyword, terms: [keyword, ...terms], selectors: [excluding(fp(keyword), ...LOOKALIKES[keyword])],
});

export const CONCEPTS: Concept[] = [
  {
    id: "electricity", label: "購入電力",
    terms: ["電費", "水電費", "電力", "用電", "電度", "electricity", "power bill"],
    selectors: [{ category: "electricity" }, ...footprint("電力碳足跡")],
  },
  {
    id: "water", label: "自來水",
    terms: ["水費", "水電費", "自來水", "用水", "tap water", "water bill"],
    selectors: [{ category: "water" }, ...footprint("自來水")],
  },
  {
    id: "gasoline", label: "汽油",
    terms: ["汽油", "加油", "油料費", "油資", "無鉛", "gasoline", "petrol"],
    selectors: [{ category: "fuel_combustion", keyword: "汽油" }, ...footprint("車用汽油")],
  },
  {
    id: "diesel", label: "柴油",
    terms: ["柴油", "油料費", "油資", "diesel"],
    selectors: [{ category: "fuel_combustion", keyword: "柴油" }, excluding(fp("柴油"), ...NOT_FUEL)],
  },
  {
    id: "natural-gas", label: "天然氣",
    terms: ["天然氣", "瓦斯", "natural gas"],
    selectors: [{ category: "fuel_combustion", keyword: "天然氣" }, ...footprint("天然氣")],
  },
  {
    id: "lpg", label: "液化石油氣",
    terms: ["液化石油氣", "桶裝瓦斯", "瓦斯", "lpg"],
    selectors: [{ category: "fuel_combustion", keyword: "液化石油氣" }, ...footprint("液化石油氣")],
  },
  {
    id: "fuel-oil", label: "燃料油",
    terms: ["燃料油", "重油", "fuel oil"],
    selectors: [{ category: "fuel_combustion", keyword: "燃料油" }, excluding(fp("燃料油"), "運輸服務")],
  },
  {
    id: "plastic", label: "塑膠原料",
    // 官方沒有塑膠袋與垃圾袋的係數，只能從原料找；「垃圾袋」列在這裡，才不會因為含「垃圾」被當成垃圾清運。
    terms: ["塑膠原料", "塑膠粒", "塑膠", "塑料", "垃圾袋", "plastic"],
    selectors: [
      excluding(fp("聚丙烯"), ...LOOKALIKES.聚丙烯),
      ...footprint("聚乙烯", "聚氯乙烯", "聚苯乙烯", "聚對苯二甲酸", "聚碳酸酯"),
      excluding(fp("PET"), "PET包裝"),
      fp("ABS"),
      excluding(broad("塑膠"), "桶包裝"),
    ],
  },
  // 官方只有人身保險服務（以件計，只能查）。「保險費」不列：常是產險（火險、車險），官方沒有產險係數；勞健保是社會保險。
  { id: "life-insurance", label: "人身保險", terms: ["人身保險", "壽險", "團體保險", "團保", "員工保險", "life insurance"], selectors: footprint("人身保險") },
  // 官方只有 PVC 管。「水管」也可能是金屬管，由使用者確認。
  { id: "plastic-pipe", label: "塑膠管", terms: ["水管", "PVC管", "塑膠管", "PVC pipe"], selectors: footprint("PVC塑膠管") },
  // 官方名稱「不鏽鋼」「不銹鋼」兩種寫法都有，說其中一個就兩個都列。沒有名稱含「鋼管」的係數，鋼管對到焊接管。
  {
    id: "steel", label: "鋼鐵",
    terms: ["鋼材", "鋼鐵", "鋼筋", "不鏽鋼", "不銹鋼", "鋼板", "鋼捲", "鋼管", "馬口鐵", "鍍錫鋼板", "tinplate", "steel", "鋼"],
    selectors: [
      ...footprint("鋼筋", "鋼胚"),
      // 不鏽鋼牆角架、置物架、衛生紙架是家用品；描述說了「架」才列。
      excluding(named("不鏽鋼", "不銹鋼"), "架"),
      excluding(named("不銹鋼", "不鏽鋼"), "架"),
      named("鋼板"),
      named("鋼捲"),
      named("焊接管", "鋼管"),
      named("馬口鐵", "鍍錫鋼板", "tinplate"),
      excluding(broad("鋼"), "架"),
    ],
  },
  // 名稱含「鐵」的還有鐵路運輸、鐵路用柴油、鐵桶包裝的化學品、鐵渣拌合料與氧化鐵粉，都不是鐵材。
  // 高鐵、台鐵由旅客運輸的說法先佔住。
  { id: "iron", label: "鐵", terms: ["鐵", "鐵材"], selectors: [excluding(fp("鐵"), "鐵路", "鐵桶", "鐵渣", "氧化鐵")] },
  // 「銅版紙」是塗布紙，官方沒有它的係數；列在這裡，才不會因為含「銅」被當成銅材。
  // A4紙、列印紙這些說的是影印紙，只取影印紙，不展開到衛生紙。
  {
    id: "paper", label: "紙", terms: ["紙張", "用紙", "影印紙", "衛生紙", "銅版紙", "paper", ...COPY_PAPER],
    selectors: [named("影印紙", ...COPY_PAPER), excluding(fp("衛生紙"), ...NOT_PAPER), excluding(broad("紙"), ...NOT_PAPER)],
  },
  // 不用「鋁箔」：官方名稱含「鋁箔」的全是鋁箔包飲料與沐浴乳（以包計），沒有鋁箔材料本身。
  {
    id: "packaging", label: "包裝材料",
    terms: [
      "包材", "包裝", "紙箱", "膠帶", "封箱膠帶", "紙盒", "紙餐盒", "紙容器", "伸縮膜", "拉伸膜", "棧板膜",
      "保麗龍", "發泡塑膠", "EPS", "PET瓶", "packaging", "stretch film",
    ],
    selectors: [
      excluding(fp("紙箱"), "紙箱包裝", "罐裝", "瓶裝"),
      ...footprint("瓦楞", "膠帶"),
      named("食品包裝紙容器", "紙盒", "紙餐盒", "紙容器"),
      named("伸縮膜", "拉伸膜", "棧板膜", "stretch film"),
      named("發泡聚苯乙烯", "保麗龍", "發泡塑膠", "EPS"),
      named("寶特瓶瓶身", "PET瓶"),
    ],
  },
  // 水性水泥漆是油漆，名稱含「水泥」但不是水泥，列在「油漆與塗料」。
  {
    id: "cement", label: "水泥與混凝土", terms: ["水泥", "混凝土", "瀝青", "柏油", "cement", "concrete", "asphalt"],
    selectors: [excluding(fp("水泥"), "水泥漆"), ...footprint("混凝土"), named("瀝青", "柏油", "asphalt")],
  },
  // 官方只有水性水泥漆一種油漆。
  { id: "paint", label: "油漆與塗料", terms: ["油漆", "塗料", "水泥漆", "乳膠漆", "噴漆", "paint", "coating"], selectors: footprint("水泥漆") },
  // 官方沒有鋁罐的係數；說了「再生料」時排除字拿掉，照列回收鋁罐做成的再生鋁錠。
  // 「鋁容器」直接搜尋會找到這兩筆再生料，由 match.ts 說明只有回收再生料。
  {
    id: "aluminium-can", label: "鋁罐", terms: ["鋁罐", "鋁罐裝", "易開罐", "鋁容器", "aluminium can", "aluminum can"],
    selectors: [excluding(fp("廢鋁容器"), "再生料")],
    noFactor: "官方沒有鋁罐或空罐本身的係數：名稱含「罐裝」的只有台灣啤酒（以罐、箱計），名稱含「廢鋁容器」的是回收鋁罐做成的再生鋁錠。",
  },
  // 鋁門窗只取門窗鋁框，不列鋁錠與再生鋁。
  { id: "aluminium-window", label: "門窗鋁框", terms: ["鋁門窗", "鋁窗", "鋁門", "門窗"], selectors: footprint("門窗鋁框") },
  { id: "aluminium", label: "鋁", terms: ["鋁材", "鋁", "aluminium", "aluminum"], selectors: [excluding(fp("鋁"), "鋁箔包裝", "鋁質", "氯化鋁", "氫氧化鋁")] },
  { id: "glass", label: "玻璃", terms: ["玻璃", "glass"], selectors: [excluding(fp("玻璃"), "玻璃瓶裝")] },
  { id: "copper", label: "銅", terms: ["銅材", "銅", "copper"], selectors: footprint("銅") },
  // 只列貨運。官方沒有鐵路貨運的係數，名稱含「鐵路」「運輸」的是旅客運輸、運輸用柴油與垃圾車，不放進來。
  // 「貨車」「卡車」只當場合：「公司貨車加油」是燃料，不是貨運服務。「冷凍貨運」要單獨列，否則會被當成冷媒的「冷凍」。
  {
    id: "freight", label: "貨物運輸",
    occasionTerms: ["貨車", "卡車"],
    terms: [
      "貨運", "運費", "物流", "運輸", "陸運", "冷鏈", "低溫物流", "冷藏車", "冷凍貨運", "冷凍運輸", "海運", "空運", "航空貨運",
      "freight", "shipping", "air freight", "sea freight",
    ],
    selectors: [
      named("貨車", "卡車", "陸運"),
      named("低溫貨車服務", "冷鏈", "低溫物流", "冷藏車", "冷凍貨運", "冷凍運輸"),
      named("海運貨物", "海運", "sea freight"),
      named("航空貨物", "空運", "航空貨運", "air freight"),
    ],
  },
  {
    id: "passenger-travel", label: "差旅與通勤（旅客運輸）",
    occasionTerms: ["差旅", "出差", "business travel"],
    terms: [
      "通勤", "高鐵", "台鐵", "臺鐵", "火車", "公車", "客運", "機票", "搭機", "飛機",
      "計程車", "自駕", "開車", "搭船", "船票", "渡輪",
      "commute", "commuting", "taxi", "ferry",
    ],
    selectors: [
      named("高速鐵路運輸服務", "高鐵"),
      named("臺灣鐵路運輸服務", "台鐵", "臺鐵", "火車"),
      named("市區公車運輸服務", "公車"),
      named("營業大客車", "公車", "客運"),
      named("航空旅客運輸服務", "機票", "搭機", "飛機"),
      named("營業小客車", "計程車", "taxi"),
      named("自用小客車", "自駕", "開車"),
      // 官方只有單一航線（台東富岡-綠島）、以人次計，只能查不能算；列出來讓使用者知道有這筆。
      named("客船服務", "搭船", "船票", "渡輪", "ferry"),
    ],
  },
  // 官方的住宿服務以「每房-每天」「每坪-每天」計，只能查不能算；對到它們，使用者至少知道有哪幾筆、為什麼算不了。
  { id: "accommodation", label: "住宿", terms: ["住宿", "旅館", "飯店", "酒店", "旅宿", "民宿", "hotel", "lodging", "accommodation"], selectors: footprint("住宿服務") },
  // 不放「掛號」（醫院也有掛號費）與「郵件」（會配到電子郵件）；快遞、宅配也不對到郵局的係數，那是不同的服務。
  { id: "postal", label: "郵件寄送", terms: ["郵資", "郵寄", "郵票", "postage"], selectors: footprint("郵件遞送") },
  // 官方名稱有「廢（污）水處理服務」與「廢水處理排放服務」兩種寫法，括號還分全形半形，共同的字只有「水處理」。
  // 「污水費」「廢水費」要單獨列：「污水」與自來水的「水費」一樣長，不列的話會被當成水費。
  { id: "wastewater", label: "廢（污）水處理", terms: ["污水費", "廢水費", "污水", "廢水", "下水道", "wastewater", "sewage"], selectors: footprint("水處理") },
  // 「飲用水」要單獨列：它含有自來水的「用水」，不列的話瓶裝飲用水會被當成自來水。
  // 「包裝飲用水」也要單獨列，否則剩下的「包裝」會帶出包裝材料。桶裝水沒有官方係數，不收。
  {
    id: "drinking-water", label: "包裝飲用水",
    terms: ["包裝飲用水", "飲用水", "瓶裝水", "礦泉水", "包裝水", "bottled water", "mineral water", "drinking water"],
    selectors: footprint("包裝飲用水", "瓶裝水"),
  },
  // 不收「清潔費」：那多半是清潔服務或垃圾清運，不是清潔用品。
  {
    id: "cleaning", label: "清潔用品",
    terms: ["清潔用品", "清潔劑", "洗手乳", "洗碗精", "洗潔精", "洗衣粉", "cleaning supplies", "detergent", "hand soap"],
    selectors: footprint("洗手乳", "洗碗精", "洗潔精", "洗衣粉"),
  },
  // 名稱含「潤滑油」的也有再生料（廢潤滑油），一併列出，由使用者排除。
  { id: "lubricant", label: "潤滑油", terms: ["潤滑油", "機油", "齒輪油", "液壓油", "油壓油", "lubricant", "engine oil", "gear oil", "hydraulic oil"], selectors: footprint("潤滑油") },
  // 官方只有一款 11.6 吋筆電與它的零件、包材，都以件數計；說「筆電」「電腦」只列筆電本身，點名零件才列零件。
  // 「電腦設備」「桌上型電腦」這類說法放在 NOT_TERMS：桌機、螢幕、伺服器都沒有係數，帶出筆電會誤導。
  {
    id: "laptop", label: "筆記型電腦", terms: ["筆電", "筆記型電腦", "電腦", "laptop", "notebook computer"],
    selectors: [excluding(fp("筆記型電腦"), "包裝紙箱", "照相機模組", "觸控板", "鍵盤", "電源線")],
  },
  // 官方只有紙碗、紙盤；塑膠餐具、免洗筷、紙杯都沒有係數。「paper plate」要單獨列，否則會被當成紙張的「paper」。
  {
    id: "disposable-tableware", label: "免洗餐具",
    terms: ["免洗餐具", "紙餐具", "一次性餐具", "紙碗", "紙盤", "disposable tableware", "paper plate", "paper bowl"],
    selectors: footprint("紙碗", "紙盤"),
  },
  // 只取模組本身。名稱含「太陽光電模組」的還有「太陽光電模組發電」（每度電）與焊帶等材料，
  // 前者拿來算購買的綠電是方法學上的選擇，不由用詞對照替使用者決定。模組都以片計，只能查。
  {
    id: "solar-module", label: "太陽光電模組",
    terms: ["太陽能板", "太陽光電板", "太陽光電模組", "太陽能模組", "光電板", "solar panel", "pv module"],
    selectors: footprint("矽電池太陽光電模組", "BIPV鋼板太陽光電模組", "薄膜型太陽光電模組"),
  },
  // 化學品的俗名 → 官方名稱。官方名稱本身（硫酸、鹽酸、氮氣）直接搜尋就找得到，不用列。
  // 不收「PAC」：英文比對不分大小寫，會配到 package、space。
  { id: "sodium-hydroxide", label: "氫氧化鈉", terms: ["液鹼", "燒鹼", "片鹼", "苛性鈉", "caustic soda"], selectors: footprint("氫氧化鈉") },
  { id: "sodium-hypochlorite", label: "次氯酸鈉", terms: ["漂白水", "bleach"], selectors: footprint("次氯酸鈉") },
  { id: "hydrogen-peroxide", label: "過氧化氫", terms: ["雙氧水"], selectors: footprint("過氧化氫") },
  // 不收單說「蘇打」：蘇打餅乾、蘇打水都不是化學品，「小蘇打」與「純鹼」也是不同的東西。
  { id: "sodium-bicarbonate", label: "碳酸氫鈉", terms: ["小蘇打", "蘇打粉", "baking soda"], selectors: footprint("碳酸氫鈉") },
  { id: "sodium-carbonate", label: "碳酸鈉", terms: ["純鹼", "蘇打灰", "soda ash"], selectors: footprint("碳酸鈉") },
  chemical("toluene", "甲苯", "toluene"),
  chemical("sulfuric-acid", "硫酸"),
  chemical("nitric-acid", "硝酸"),
  chemical("acetic-acid", "醋酸"),
  chemical("ethanol", "乙醇", "酒精"),
  chemical("methanol", "甲醇"),
  chemical("hydrochloric-acid", "鹽酸"),
  chemical("sodium-sulfate", "硫酸鈉"),
  chemical("ammonium-sulfate", "硫酸銨"),
  chemical("ammonium-nitrate", "硝酸銨"),
  chemical("phosphoric-acid", "磷酸"),
  chemical("sodium-silicate", "矽酸鈉"),
  chemical("butanone", "丁酮"),
  chemical("formaldehyde", "甲醛"),
  chemical("urea", "尿素"),
  chemical("ethylene-glycol", "乙二醇"),
  chemical("polypropylene", "聚丙烯"),
  chemical("ldpe", "低密度聚乙烯"),
  chemical("polyamide-6", "聚醯胺6"),
  { id: "polyaluminium-chloride", label: "多元氯化鋁", terms: ["聚氯化鋁"], selectors: footprint("多元氯化鋁") },
  // 大豆沙拉油以瓶、桶計，只能查；食用大豆油以公斤計，可算。
  { id: "edible-oil", label: "食用油", terms: ["沙拉油", "食用油", "大豆油", "cooking oil", "soybean oil"], selectors: footprint("大豆沙拉油", "食用大豆油") },
  // 官方以公斤計的食品；「雞腿」也可能是帶骨的，由使用者確認。牛肉、蔬菜、水果沒有官方係數，不收。
  { id: "chicken", label: "雞肉", terms: ["雞肉", "雞胸", "雞腿", "chicken"], selectors: footprint("白肉雞") },
  { id: "milk", label: "鮮乳", terms: ["牛奶", "鮮奶", "牛乳", "milk"], selectors: footprint("鮮乳") },
  // 「醋」也是醋酸的字，只取食用醋；冰醋酸、醋酸乙烯由化學品的說法佔住，竹醋液放在 NOT_TERMS。
  { id: "vinegar", label: "食用醋", terms: ["醋", "白醋", "烏醋", "糯米醋", "食用醋", "vinegar"], selectors: [excluding(fp("食用醋"), "醋酸", "竹醋液")] },
  // 官方的米都以品種命名（越光米、良質米、香米），沒有共同的字，只能取名稱含「米」的，再排除糯米醋。不收單一個「米」，會撞到米酒、糯米醋。
  { id: "rice", label: "米", terms: ["白米", "稻米", "食米", "white rice"], selectors: [excluding(fp("米"), "醋")] },
  // 官方的飲料只有可樂、柳橙汁、鋁箔包茶飲與豆漿，都以件數計。瓶裝水與酒類各有自己的說法，不放在這裡；鋁箔包裝的還有沐浴乳。
  // 「鋁箔包」說的是鋁箔包飲料，不是鋁材：不收它，單一個「鋁」會把它對到鋁錠。
  {
    id: "beverage", label: "飲料",
    terms: ["飲料", "飲品", "果汁", "beverage", "soft drink", "juice", "鋁箔包", "鋁箔包裝", "鋁箔包飲料", "瓶裝飲料", "寶特瓶飲料"],
    selectors: [
      named("可樂"), named("柳橙汁", "果汁", "juice"), excluding(named("鋁箔包裝", "鋁箔包"), "沐浴乳"),
      // 瓶裝飲料只取寶特瓶裝的；瓶裝水與瓶裝啤酒各有自己的說法。
      specific("寶特瓶裝", "瓶裝飲料", "寶特瓶飲料"),
    ],
  },
  // 官方名稱含「罐裝」的只有台灣啤酒，沒有非酒精的罐裝飲料；不拿啤酒代替。說法比「飲料」「鋁罐」長，先佔住字。
  {
    id: "canned-drink", label: "罐裝飲料", terms: ["罐裝飲料", "飲料罐", "鋁罐飲料", "鋁罐裝飲料", "罐裝茶", "罐裝奶茶", "罐裝果汁"],
    selectors: [excluding(fp("罐裝"), "啤酒")],
    noFactor: "官方沒有非酒精罐裝飲料的係數：名稱含「罐裝」的只有台灣啤酒（以罐、箱、組計）。要查罐裝啤酒，請寫「罐裝啤酒」。",
  },
  // 單說「啤酒」由直接搜尋列出全部；說了罐裝或瓶裝才分開。「鋁罐裝啤酒」比鋁罐的說法長，不會被當成鋁罐。
  { id: "canned-beer", label: "罐裝啤酒", terms: ["罐裝啤酒", "啤酒罐", "鋁罐裝啤酒", "鋁罐啤酒"], selectors: [excluding(fp("啤酒"), "瓶裝")] },
  { id: "bottled-beer", label: "瓶裝啤酒", terms: ["瓶裝啤酒"], selectors: [excluding(fp("啤酒"), "罐裝")] },
  // 官方名稱含「鋁箔」的全是鋁箔包飲料與沐浴乳（以件數計），沒有鋁箔材料本身；鋁箔也不是鋁錠。
  {
    id: "foil", label: "鋁箔", terms: ["鋁箔", "鋁箔紙", "aluminium foil", "aluminum foil"],
    selectors: [excluding(fp("鋁箔"), "鋁箔包裝")],
    noFactor: "官方沒有鋁箔材料本身的係數：名稱含「鋁箔」的都是鋁箔包飲料與沐浴乳（以件數計）。要查鋁箔包飲料，請寫「鋁箔包」。",
  },
  // 不收單一個「酒」：「酒精」是乙醇，「酒粕醋」是醋。
  { id: "liquor", label: "酒類", terms: ["酒類", "酒水", "alcoholic beverage", "liquor"], selectors: footprint("啤酒", "高粱酒") },
  { id: "seasoning", label: "調味料", terms: ["調味料", "調味品", "seasoning", "condiment"], selectors: footprint("醬油", "食用醋", "精鹽", "蔗糖", "味噌") },
  // 台糖的砂糖叫精製二砂、精製特砂、精製細砂，名稱沒有「蔗糖」。說「二砂」時只取二砂（named 的效果）。
  // 2022 年那幾筆單位疑似錯誤，在 data/cfp-unit-review.ts 裡只能查，所以可以放心列為候選。
  { id: "sugar", label: "蔗糖", terms: ["砂糖", "白糖", "二砂", "sugar"], selectors: [...footprint("蔗糖"), named("二砂"), named("特砂"), named("細砂")] },
  { id: "table-salt", label: "食鹽", terms: ["食鹽", "鹽巴", "食用鹽", "table salt"], selectors: footprint("精鹽") },
  {
    id: "tea", label: "茶葉", terms: ["茶葉", "tea leaves"],
    selectors: [excluding(fp("紅茶"), ...NOT_TEA), excluding(fp("烏龍茶"), ...NOT_TEA), excluding(fp("綠茶"), ...NOT_TEA)],
  },
  // 官方只有化學肥料。有機肥、堆肥沒有係數，「有機肥」放在 NOT_TERMS，不拿化學肥料代替。
  {
    id: "fertilizer", label: "肥料", terms: ["肥料", "化肥", "化學肥料", "氮肥", "磷肥", "鉀肥", "fertilizer"],
    selectors: [
      excluding(named("尿素", "氮肥"), ...NOT_FERTILIZER),
      excluding(named("硫酸銨", "氮肥"), ...NOT_FERTILIZER),
      excluding(named("硝酸銨鈣", "氮肥"), ...NOT_FERTILIZER),
      excluding(named("過磷酸鈣", "磷肥"), ...NOT_FERTILIZER),
      excluding(named("氯化鉀(肥料用)", "鉀肥"), ...NOT_FERTILIZER),
    ],
  },
  // 官方只有丁腈橡膠手套（以雙計，只能查）。醫療手套也可能是乳膠或 PVC，由使用者確認；「乳膠手套」不對到這裡。
  { id: "nitrile-gloves", label: "丁腈橡膠手套", terms: ["醫療手套", "檢驗手套", "拋棄式手套", "丁腈手套", "NBR手套", "nitrile gloves"], selectors: footprint("丁腈橡膠手套") },
  { id: "soap", label: "香皂", terms: ["肥皂", "soap"], selectors: footprint("香皂") },
  // 官方沒有毛巾的係數，名稱含「毛巾」的都是毛巾架；說「毛巾」查不到，不列毛巾架。
  { id: "towel", label: "毛巾", terms: ["毛巾", "towel"], selectors: [excluding(fp("毛巾"), "毛巾架")] },
  // 官方只有杯裝黑咖啡（只能查）。名稱含「咖啡」的其他係數都是咖啡菇；咖啡豆、咖啡粉放在 NOT_TERMS，不拿杯裝咖啡代替。
  { id: "coffee", label: "黑咖啡", terms: ["咖啡", "coffee"], selectors: [excluding(fp("黑咖啡"), "咖啡菇")] },
  // 罐裝、瓶裝咖啡多半含奶含糖、另有容器，即溶咖啡是粉，都不是杯裝黑咖啡；說法比「咖啡」長，先佔住字。
  {
    id: "packaged-coffee", label: "罐裝或即溶咖啡",
    terms: ["罐裝咖啡", "咖啡罐", "瓶裝咖啡", "即溶咖啡", "罐裝黑咖啡", "瓶裝黑咖啡"],
    selectors: [excluding(fp("罐裝"), "啤酒")],
    noFactor: "官方只有以杯計的黑咖啡，沒有罐裝、瓶裝或即溶咖啡的係數；名稱含「罐裝」的只有台灣啤酒。",
  },
  // 官方沒有電池本身的係數（只有廢乾電池的再生料）。名稱含「電池」的是太陽能電池、光電模組與感應式水龍頭，說「電池」不列它們，也不列再生料。
  { id: "battery", label: "電池", terms: ["電池", "乾電池", "鋰電池", "battery"], selectors: [excluding(fp("電池"), "太陽", "矽電池", "水龍頭", "再生料")] },
  // 官方沒有電線電纜的係數，名稱含「電線」的只有做電線用的聚氯乙烯原料。
  // 名稱含「紙袋」的多半是以紙袋包裝的水泥與地質改良劑；剩下的「未漂白牛皮紙袋和麻袋用紙」是做紙袋的紙，由使用者確認。
  { id: "paper-bag", label: "紙袋", terms: ["紙袋"], selectors: [excluding(fp("紙袋"), "紙袋裝")] },
  // 官方沒有緩衝材的係數，名稱含「緩衝材」的只有組裝用的熱熔膠。
  // 官方沒有文具的係數，名稱含「筆」的都是筆記型電腦；「筆電」由筆電的說法先佔住。「一筆」這類量詞放在 NOT_TERMS。
  {
    id: "pen", label: "筆", terms: ["筆"], selectors: [excluding(fp("筆"), "筆記型電腦")],
    noFactor: "官方沒有文具（筆）的係數：名稱含「筆」的都是筆記型電腦與它的零件。",
  },
  // 官方沒有砂石的係數。名稱含「砂」的是台糖的二砂、特砂、細砂（砂糖）、水泥砂漿、爐碴粉、再生玻璃砂與燃料的焦油砂，不拿來代替。
  {
    id: "sand", label: "砂石", terms: ["砂", "砂石", "河砂"],
    selectors: [excluding(fp("砂"), "砂漿", "二砂", "特砂", "細砂", "玻璃砂", "焦油砂")],
    noFactor: "官方沒有砂石的係數：名稱含「砂」的是砂糖（二砂、特砂、細砂）、水泥砂漿、爐碴粉、再生玻璃砂與燃料的油頁岩／焦油砂。",
  },
  { id: "cushioning", label: "緩衝材", terms: ["緩衝材"], selectors: [excluding(fp("緩衝材"), "熱熔膠")] },
  { id: "cable", label: "電線電纜", terms: ["電線", "電纜"], selectors: [excluding(fp("電線"), "電線電纜用")] },
  { id: "refrigerant", label: "冷媒", terms: ["冷媒", "冷氣", "空調", "冰水主機", "冰水機", "冷凍", "refrigerant", "air conditioning"], selectors: [{ category: "refrigerant" }] },
  // 不用「焚化」當 selector：官方的焚化處理服務名稱都含「廢棄物」，而含「焚化」的另一筆是鹽酸（廢液焚化回收法），是化學品。
  {
    id: "waste", label: "廢棄物處理",
    terms: ["廢棄物", "垃圾", "清運", "污泥", "廢溶劑", "waste", "sludge"],
    selectors: [...footprint("廢棄物", "掩埋"), specific("污泥", "sludge"), specific("廢溶劑")],
  },
  // 官方只有團體膳食服務（每人每餐，只能查）。「餐費」「聚餐」「員工餐敘」不收：上館子吃飯不是團膳。
  { id: "catering", label: "團體膳食", terms: ["團膳", "團體膳食", "伙食", "員工餐廳", "catering"], selectors: footprint("團體膳食服務") },
  // 這些本身就是官方名稱，但描述多一個字（「隔間石膏板」）就對不到。「密集板」是中密度纖維板的俗稱。
  {
    id: "board", label: "板材與地磚",
    terms: ["石膏板", "矽酸鈣板", "纖維板", "密集板", "隔間板", "地磚"],
    selectors: [named("石膏板"), named("矽酸鈣板"), named("纖維板", "密集板"), named("地磚")],
  },
];

interface TermOwner { concept: Concept; occasion: boolean }

/**
 * 不屬於任何概念、只用來佔住字的詞：「發電機油耗」的「機油」不是潤滑油，「冷凍食品」的「冷凍」不是冷媒。
 * 冷凍設備、冷凍庫照樣是冷媒。化學品名稱裡含另一個化學品的（「硫酸鈉」）也在這裡，見 chemical()。
 */
const NOT_TERMS = [
  "發電機",
  "冷凍食品", "冷凍食材", "冷凍蔬菜", "冷凍蝦", "冷凍白蝦", "冷凍毛豆", "冷凍魚", "冷凍肉", "冷凍水餃",
  "茶葉蛋",
  // 酒精棉片是產品，不是以公斤計的乙醇；有機肥不是化學肥料。
  "酒精棉", "有機肥",
  // 車用尿素水是 32.5% 的尿素水溶液，不是固體尿素；咖啡豆、咖啡粉不是杯裝咖啡；咖啡菇是菇。
  "尿素水", "車用尿素", "咖啡豆", "咖啡粉", "咖啡菇", "coffee bean",
  "電腦設備", "桌上型電腦", "電腦主機", "電腦螢幕", "電腦周邊",
  "太陽能電池", "矽電池",
  // 「紙袋裝水泥」說的是包裝方式，不是紙袋。
  "竹醋液", "紙袋裝",
  // 「一筆」是量詞，不是筆；砂漿、特砂、細砂是別的東西的名稱，不是砂石；鐵路、鐵桶、鐵渣、氧化鐵也不是鐵材。
  "一筆", "這筆", "每筆", "筆數", "砂漿", "特砂", "細砂", "鐵路", "鐵桶", "鐵渣", "氧化鐵",
  ...Object.values(LOOKALIKES).flat(),
];

/** 每個說法屬於哪些概念（「水電費」「瓦斯」屬於兩個），長的在前。 */
const TERMS_LONGEST_FIRST: [string, TermOwner[]][] = (() => {
  const owners = new Map<string, TermOwner[]>(NOT_TERMS.map((t) => [t, []]));
  const add = (t: string, owner: TermOwner) => owners.set(t.toLowerCase(), [...(owners.get(t.toLowerCase()) ?? []), owner]);
  for (const concept of CONCEPTS) {
    for (const t of concept.terms) add(t, { concept, occasion: false });
    for (const t of concept.occasionTerms ?? []) add(t, { concept, occasion: true });
  }
  return [...owners].sort(([a], [b]) => b.length - a.length);
})();

function scan(description: string) {
  let text = description.toLowerCase();
  const named = new Set<Concept>();
  const occasion = new Set<Concept>();
  const claimed: string[] = [];
  for (const [term, owners] of TERMS_LONGEST_FIRST) {
    if (!text.includes(term)) continue;
    for (const o of owners) (o.occasion ? occasion : named).add(o.concept);
    claimed.push(term);
    text = text.replaceAll(term, "\u0000");
  }
  return { named, occasion, claimed };
}

/**
 * 描述裡認出了哪些說法（小寫）。搜尋用它判斷官方別名是不是只出現在更長的說法之內：
 * 「飲用水」裡的「用水」不是在說自來水。
 */
export function claimedTerms(description: string): string[] {
  return scan(description).claimed;
}

/**
 * 描述裡提到了哪些概念。
 * 長的說法先比對，比對到的字就不再算給短的說法：「污水費」是污水不是自來水的「水費」，
 * 「wastewater」不是廢棄物的「waste」，「桶裝瓦斯」是液化石油氣而不是天然氣的「瓦斯」。
 * 只靠 occasionTerms 符合的概念，在描述裡另有品項時拿掉。
 */
export function conceptsIn(description: string): Concept[] {
  const { named, occasion } = scan(description);
  return CONCEPTS.filter((c) => named.has(c) || (named.size === 0 && occasion.has(c)));
}

/**
 * 這段描述該用概念裡的哪些 selector。
 * 描述已經點名具體品項（「影印紙」「鋼筋」）時只取那個品項，否則「影印紙」會連衛生紙一起列出來；
 * 只說了概括的詞（「紙張」「塑膠原料」）才展開成整個概念。
 */
export function selectorsFor(concept: Concept, description: string): Selector[] {
  const text = description.toLowerCase();
  const said = (word: string) => text.includes(word.toLowerCase());
  const picked = concept.selectors.filter((s) => s.keyword && !s.broad && (said(s.keyword) || (s.aliases ?? []).some(said)));
  const chosen = picked.length ? picked : concept.selectors.filter((s) => !s.specific);
  return chosen.map((s) => (s.excluding ? { ...s, excluding: s.excluding.filter((word) => !said(word)) } : s));
}

/** 描述裡認出的概念要排除的字（描述本身說了的不算）。直接搜尋到的係數名稱含這些字就不列。 */
export function excludedWords(concepts: Concept[], description: string): string[] {
  return concepts.flatMap((c) => selectorsFor(c, description).flatMap((s) => s.excluding ?? []));
}

/** 給字面搜尋用：這個查詢可以改查哪些官方名稱裡的字。 */
export function relatedTerms(query: string): string[] {
  const text = query.toLowerCase();
  const out = new Set<string>();
  for (const c of conceptsIn(query)) {
    for (const s of c.selectors) if (s.keyword && !text.includes(s.keyword.toLowerCase())) out.add(s.keyword);
  }
  return [...out];
}

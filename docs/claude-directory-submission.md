# Claude Directory 送件內容

這份文件收集送件時要填的內容，每一段都可以直接複製。整理日期：2026-11-13，對應版本 0.2.5；2026-12-19 更新到 0.4.30（工具清單加入 `calculate_carbon_fee`，共 14 個；0.4.0 起可扣除減量額度；0.4.1 起 `match_activity` 認得住宿、郵資、廢（污）水處理；0.4.2 起「出差」「差旅」只當場合；0.4.3 起認得瓶裝水、清潔用品、潤滑油、筆電，「飲用水」不再對到自來水；0.4.4 起 `search_emission_factors` 查「飲用水」也不再回自來水；0.4.5 起認得膠帶、免洗餐具、太陽能板；0.4.6 起貨運只列貨運係數，並認得鋼板鋼捲、化學品俗名與食用油；0.4.7 起認得團膳、石膏板等板材與地磚、污泥與廢溶劑；0.4.8 起廢棄物處理不再列出鹽酸；0.4.9 起認得油漆與柏油，「水泥」不再列出水性水泥漆；0.4.10 起認得水管與 PVC 管，「垃圾袋」改列塑膠原料、不再被當成垃圾清運；0.4.11 起「冰箱」「電器」這類說法不再帶出回收再生料，查不到時說明只有回收料；0.4.12 起認得人身保險、壽險、團體保險，只能查；0.4.13 起認得紙容器、伸縮膜、保麗龍、PET瓶與馬口鐵，「銅版紙」不再被當成銅、「包材」不再列出鋁箔包飲料；0.4.14 起排除名稱含那個字、但東西不是它的係數，例如「紙張」不列衛生紙架、「柴油」不列貨車、「鋁材」不列鋁質水泥；0.4.15 起認得雞肉、鮮奶、砂糖、食鹽、茶葉與雙氧水、小蘇打、純鹼，「冷凍食品」不再對到冷媒，「硫酸」「乙醇」這類化學品不再列出名稱含它的另一種化學品，「甲苯」查不到；0.4.16 起認得肥料、氮肥、磷肥、鉀肥、醫療手套與肥皂，「毛巾」「酒精棉片」不再列出毛巾架與乙醇；0.4.17 起「硫酸鈉」「甲醛」「聚丙烯」這類化學品不再列出名稱包含它的另一種化學品，例如亞硫酸鈉、尿素甲醛、聚丙烯腈棉；0.4.18 起認得 A4紙、鋁門窗、齒輪油與咖啡，「電池」「電線」不再列出太陽能電池與電線用的 PVC 原料，「電腦」只列筆電本身、不列零件與包材；0.4.19 起認得醋、白米、飲料、酒類與調味料，「醋」不再列出醋酸類化學品，「紙袋」不再列出紙袋裝的水泥；0.4.20 起「鋁箔包」對到鋁箔包飲料、不再對到鋁錠，「鋁箔」查不到並說明官方沒有鋁箔材料的係數；0.4.21 起「鋁罐」「鋁容器」不再對到鋁錠，查不到並說明官方沒有鋁罐的係數；0.4.22 起認得罐裝啤酒、瓶裝啤酒與瓶裝飲料，「罐裝飲料」查不到並說明官方沒有非酒精罐裝飲料的係數；0.4.23 起「罐裝咖啡」「即溶咖啡」不再對到以杯計的黑咖啡，查不到並說明官方沒有罐裝、瓶裝或即溶咖啡的係數；0.4.24 起單說「鋼」「鐵」對到鋼材與鐵材，不再列出家用架子、鐵路與鐵桶包裝的化學品，「筆」「砂」查不到並說明官方沒有文具與砂石的係數；0.4.25 起台灣糖業 2022 年單位疑似錯誤的精製砂糖與液糖共 6 筆只能查、不能算，附上說明，數值照官方保留；0.4.26 起「砂糖」「白糖」也列出台灣糖業的精製二砂、特砂與細砂，以包計或單位疑似錯誤的只能查；0.4.27 起衛生福利部食品藥物管理署 2015 年的芝麻油與醬油(高蛋白豆片釀造) 約是同類係數的數百倍，也改為只能查、附上說明，數值照官方保留；0.4.28 起 `match_activity` 遇到同名、同發布單位有多個公告年份的產品碳足跡係數，新的公告年份排前面，並在待確認事項列出各年份，請使用者決定用哪一年的評估；0.4.29 起用很長的官方全名查詢不再出錯，例如「廢(污)水處理服務(羅東地區水資源回收中心)」；0.4.30 起 `get_methodology` 的電力主題說明係數逐年變動主要反映發電結構，附上台灣 2015 與 2025 年的發電占比（Ember，經 Our World in Data 整理），並標明這是背景說明、不是官方資料，也不用於計算）。

表單的實際欄位名稱與字數限制，這份文件沒有查證。內容依「名稱、簡介、端點、隱私權頁、工具、示範問句」整理，並準備了長短兩種簡介，方便依欄位長度挑選。

所有數字與行為都在 2026-11-13 對正式環境實測過；示範二的 5,592 kgCO2e 在 2026-12-02 由 smoke 對 0.3.0 再確認一次。服務更新後要重新核對，尤其是工具數量與示範問句的答案。

## 1. 服務名稱

```
Taiwan Carbon Open Data (Unofficial)
```

中文名稱：

```
台灣碳排係數與碳排計算（非官方）
```

名稱裡的「Unofficial／非官方」請保留。這個服務不是政府網站，與資料提供機關沒有隸屬關係。

## 2. 簡介

### 一句話（英文，99 個字元，與官方 MCP Registry 上的說明相同）

```
Unofficial. Taiwan government emission factors for AI: electricity, fuels, refrigerants, inventory.
```

### 一句話（中文）

```
非官方。讓 AI 查詢台灣政府公開的碳排放係數並計算排放量，附上來源、適用年度與計算依據。
```

### 短簡介（英文）

```
Look up emission factors published by Taiwan government agencies and calculate emissions with them. Every result carries the official source, the year the factor applies to, the factor version and the formula. When a factor is not found, the service says so instead of estimating. Unofficial, free, read-only, no account needed.
```

### 短簡介（中文）

```
查詢台灣政府機關公開的碳排放係數，並用這些係數計算排放量。每一筆結果都附官方來源、係數的適用年度、係數版本與計算公式。查不到係數時會明確說明，不會估算。非官方、免費、唯讀、不需註冊。
```

### 完整簡介（英文）

```
Taiwan Carbon Open Data lets Claude look up emission factors published by Taiwan government agencies and do traceable emission calculations.

What it covers:
- Electricity emission factors for 2005 to 2025 from the Energy Administration, including the three values published for 2025.
- Fuel combustion factors for 53 stationary fuels and common vehicle fuels, from the Ministry of Environment announcement of 5 February 2024.
- Refrigerant leakage, using the global warming potentials for 46 fluorinated gases in the same announcement. Blends such as R-410A are calculated from a composition the user supplies.
- Tap water factors from Taiwan Water Corporation and Taipei Water Department.
- About 1,200 product carbon footprint factors from the Ministry of Environment.

What it does with them:
- Calculates emissions for one activity or many, with exact decimal arithmetic.
- Arranges results as a greenhouse gas inventory grouped by Scope 1, 2 and 3.
- Maps everyday descriptions such as "electricity bill" to candidate factors for the user to confirm.

How it stays honest:
- Factors come only from official sources. Nothing is estimated or filled in.
- A factor for another year is never substituted silently.
- Where official data needs an input the government does not publish, such as a fuel's heating value or a refrigerant leak rate, the service asks for it and does not assume a default.
- Totals that would mislead, such as adding CO2 to CO2e, are withheld with the reason.

This is an unofficial service run by taux.io. It is not affiliated with any government agency. Results are for reference and are not a certified inventory, third-party verification or a compliance guarantee.
```

### 完整簡介（中文）

```
台灣碳排係數與碳排計算讓 Claude 查詢台灣政府機關公開的碳排放係數，並做可追溯的排放量計算。

收錄範圍：
- 經濟部能源署 2005 至 2025 年度的電力排碳係數，包含 2025 年度公布的三個數值。
- 環境部 113 年 2 月 5 日公告的燃料燃燒係數：固定燃燒 53 種燃料與常用的車用燃料。
- 冷媒逸散：採用同一份公告中 46 種含氟氣體的溫暖化潛勢。R-410A 這類混合冷媒依使用者提供的成分比例計算。
- 台灣自來水公司與臺北自來水事業處的每度水排放量。
- 環境部約 1,200 筆產品碳足跡係數。

可以做的事：
- 計算單筆或多筆活動的排放量，採精確十進位運算。
- 把結果依範疇一、二、三整理成溫室氣體盤查清冊的形式。
- 把「電費」這類日常說法對到候選係數，由使用者確認。

如何確保可信：
- 係數只來自官方來源，不估算、不補齊。
- 不會默默改用其他年度的係數。
- 官方資料需要政府沒有公布的數值時（例如燃料的熱值、冷媒的逸散率），服務會請使用者提供，不假設預設值。
- 會誤導的合計（例如把 CO2 與 CO2e 相加）不提供，並說明原因。

本服務由 taux.io 開發維運，是非官方服務，與任何政府機關沒有隸屬關係。計算結果僅供參考，不構成碳盤查認證、第三方查證或法定合規保證。
```

## 3. 連線資訊

MCP 端點：

```
https://carbon.taux.io/mcp
```

| 項目 | 內容 |
|---|---|
| 傳輸方式 | Streamable HTTP（遠端 MCP），無狀態 |
| 認證 | 不需要。沒有帳號、API Key 或 OAuth |
| 費用 | 免費 |
| 存取權限 | 全部唯讀。沒有任何寫入或刪除的工具 |
| 支援的協定版本 | 2025 系列與 2026-07-28 |
| 健康檢查 | `https://carbon.taux.io/health` |

審核者測試時不需要測試帳號，直接連上端點即可。

## 4. 連結

隱私權政策：

```
https://carbon.taux.io/privacy
```

服務條款：

```
https://carbon.taux.io/terms
```

| 項目 | 網址 |
|---|---|
| 網站首頁 | https://carbon.taux.io/ |
| 英文首頁 | https://carbon.taux.io/en |
| 日文首頁 | https://carbon.taux.io/ja |
| 工具說明 | https://carbon.taux.io/tools |
| REST API 文件 | https://carbon.taux.io/api/docs |
| 給 AI 讀的說明 | https://carbon.taux.io/llms.txt |
| 原始碼（MIT 授權） | https://github.com/taux-io/carbon-mcp |
| 問題回報與聯絡 | https://github.com/taux-io/carbon-mcp/issues |
| 圖示（SVG） | https://carbon.taux.io/favicon.svg |
| 圖示（180×180 PNG） | https://carbon.taux.io/apple-touch-icon.png |
| 分享圖（1200×630 PNG） | https://carbon.taux.io/og.png |

官方 MCP Registry 上的條目名稱：

```
io.github.taux-io/carbon-mcp
```

### 隱私權摘要（表單若要求簡述）

英文：

```
No account, no cookies and no analytics. The service does not log or store what users ask or the arguments of tool calls. Cloudflare, the hosting provider, keeps per-request connection metadata (IP address, User-Agent, request headers, URL, status code) for at most 7 days, used only for troubleshooting and abuse prevention. The database holds only public government emission factors. Full policy: https://carbon.taux.io/privacy
```

中文：

```
不需帳號、不設 Cookie、沒有分析追蹤。服務不記錄也不保存使用者問的內容與工具參數。主機供應商 Cloudflare 會保存每個請求的連線中繼資料（IP、User-Agent、請求標頭、網址、狀態碼）最長 7 天，只用於排查問題與防止濫用。資料庫只有政府公開的排放係數。完整政策：https://carbon.taux.io/privacy
```

## 5. 工具清單

共 14 個工具，全部標示為唯讀（`readOnlyHint: true`、`destructiveHint: false`）。

| 工具名稱 | 英文說明 | 中文說明 |
|---|---|---|
| `ping` | Check that the service is up. | 確認服務是否正常。 |
| `list_data_sources` | List the official data sources and their status. | 列出已整合的官方資料來源與狀態。 |
| `search_emission_factors` | Search emission factors by keyword, category or year. | 以關鍵字、類別、年度搜尋排放係數。 |
| `match_activity` | Map an activity description to candidate factors for confirmation. | 把活動描述對到候選係數，列出適用條件供確認。 |
| `get_emission_factor` | Get one factor in full, with its usage limits. | 取得單一係數的完整資訊與使用限制。 |
| `get_electricity_factor` | Get Taiwan's electricity emission factor for a year. | 查詢指定年度的台灣電力排碳係數。 |
| `calculate_emissions` | Calculate emissions for one activity with an official factor. | 用官方係數計算單一活動的排放量。 |
| `calculate_batch` | Calculate several activities; totals only when compatible. | 批次計算多筆活動，條件相容時才給合計。 |
| `build_inventory` | Calculate activities and summarise them by Scope 1, 2 and 3. | 計算多筆活動並依範疇一、二、三彙整成清冊。 |
| `compare_emissions` | Compare two results, separating activity and factor effects. | 比較兩筆排放量，區分活動量與係數的影響。 |
| `calculate_carbon_fee` | Estimate Taiwan's carbon fee from the official regulation and rates, with reduction credits. | 依碳費收費辦法與費率公告試算碳費，可扣除減量額度。 |
| `list_factor_versions` | List a factor's version history. | 列出係數的歷史版本。 |
| `check_factor_updates` | Show each source's sync and update status. | 查看各資料來源的同步與更新狀態。 |
| `get_methodology` | Explain the methods, scope and data limits. | 說明計算方法、適用範圍與資料限制。 |

純文字版本（表單不支援表格時使用）：

```
ping - Check that the service is up.
list_data_sources - List the official data sources and their status.
search_emission_factors - Search emission factors by keyword, category or year.
match_activity - Map an activity description to candidate factors for confirmation.
get_emission_factor - Get one factor in full, with its usage limits.
get_electricity_factor - Get Taiwan's electricity emission factor for a year.
calculate_emissions - Calculate emissions for one activity with an official factor.
calculate_batch - Calculate several activities; totals only when compatible.
build_inventory - Calculate activities and summarise them by Scope 1, 2 and 3.
compare_emissions - Compare two results, separating activity and factor effects.
calculate_carbon_fee - Estimate Taiwan's carbon fee from the official regulation and rates, with reduction credits.
list_factor_versions - List a factor's version history.
check_factor_updates - Show each source's sync and update status.
get_methodology - Explain the methods, scope and data limits.
```

## 6. 三個示範問句

三題分別展示查詢、計算、以及「缺資料時先問而不是猜」。預期結果有兩次驗證：先以 REST API 直接呼叫，再透過 Claude 的 MCP 連接器實際呼叫工具（見本節最後的「連接器實測紀錄」）。Claude 實際的措辭會不同，但數字與行為應該一致。

### 示範一：查詢係數

英文：

```
What is Taiwan's electricity emission factor for 2025?
```

中文：

```
2025 年台灣每度電的排碳係數是多少？
```

預期：回答三個數值並說明差別，不會只挑一個。

- 產業盤查使用：0.466 公斤CO2e/度
- 表燈非營業與包燈用戶：0.471 公斤CO2e/度
- 公用售電業整體平均：0.467 公斤CO2e/度

會附上經濟部能源署的來源網址，並說明要依電價種類選擇。使用的工具：`get_electricity_factor`。

### 示範二：計算排放量

英文：

```
My office used 12,000 kWh of electricity in 2025. How much is that in emissions?
```

中文：

```
我的辦公室 2025 年用電 12,000 度，碳排放量是多少？
```

預期：5,592 kgCO2e（5.592 公噸），使用產業盤查的係數 0.466。回答會列出公式、係數的適用年度與版本、來源網址，並說明這是非官方的計算結果。使用的工具：`get_electricity_factor`、`calculate_emissions`。

### 示範三：缺資料時先問

英文：

```
Our office air conditioner uses R-32 refrigerant with a 20 kg charge. What are the emissions from leakage?
```

中文：

```
我們辦公室的冷氣用 R-32 冷媒，填充量 20 公斤，逸散的排放量是多少？
```

預期：Claude 不會直接給數字，而是先問年逸散率。官方只公布各類設備逸散率的範圍（住宅及商業建築空調每年 1% 至 10%），沒有單一預設值，服務不會代為假設。

使用者回答「5%」之後，結果是 677 kgCO2e（20 公斤 × 5% × GWP 677），並註明 5% 落在官方範圍內。使用的工具：`search_emission_factors`、`calculate_emissions`。

這一題最能說明這個服務與「AI 憑記憶回答」的差別。

### 連接器實測紀錄

2026-11-13 由 Claude Code 透過 claude.ai 的「Taiwan Carbon Open Data」連接器呼叫正式環境（版本 0.2.2），共六次工具呼叫：

| 示範 | 工具與參數 | 結果 |
|---|---|---|
| 一 | `get_electricity_factor`，`year: 2025` | 回三筆：產業盤查 0.466、表燈非營業與包燈 0.471、公用售電業 0.467。附說明「本服務不會代為選擇」，公告日期 2026-06-02，來源為能源署 |
| 二 | `calculate_emissions`，產業盤查係數、12000 kWh、`year: 2025` | `emissions_kg: "5592"`，`emissions_t: "5.592"`，公式 `12000 kWh × 0.466 kgCO2e/kWh = 5592 kgCO2e`，係數版本 1 |
| 三 | `search_emission_factors`，`query: "R-32"` | 剛好一筆：二氟甲烷（HFC-32），GWP 677 |
| 三 | `calculate_emissions`，HFC-32、20 kg，**不給任何計算依據** | 工具錯誤 `missing_refrigerant_basis`。訊息要求說明數量是逸散量還是填充量，並附上官方八類設備的逸散率範圍 |
| 三 | 同上，只說是填充量（`basis: "charge"`），**不給逸散率** | 工具錯誤 `invalid_leak_rate`。訊息說明官方只有範圍、沒有預設值 |
| 三 | 同上，加上 `leak_rate_percent: 5` 與設備類型「住宅及商業建築空調」 | `emissions_kg: "677"`，公式 `填充量 20 kg × 年逸散率 5% × GWP 677 = 677 kgCO2e`，並註明 5% 在官方範圍 1% 至 10% 內 |

示範三有兩種錯誤代碼，差別在缺的是什麼：

- 完全沒說數量的依據：`missing_refrigerant_basis`。
- 說了是填充量但沒給逸散率：`invalid_leak_rate`。

兩種情況服務都不會算出數字，Claude 只能回頭問使用者。

2026-12-20 在 0.4.30 用同樣的六次呼叫重跑，數字與錯誤代碼都相同。

#### 住宿：只能查、不能算（0.4.1）

2026-12-03 用同樣的方式（Claude Code 透過 claude.ai 的「Taiwan Carbon Open Data」連接器，正式環境 0.4.1）問「出差住飯店 3 晚，碳排多少」，共兩次工具呼叫。這不是 claude.ai 對話介面裡的實測，Claude 在那裡的措辭可能不同。

| 工具與參數 | 結果 |
|---|---|
| `match_activity`，`description: "出差住飯店 3 晚"`，`unit: "晚"` | 對到「住宿」與「差旅與通勤」兩個概念，共 19 筆候選，回傳前 10 筆。7 筆住宿服務排在最前面：每房-每天 30、54.3、57.2、60.1、75、90 kgCO2e，另一筆每坪-每天 2.6。每筆都是 `unit_fit: "lookup_only"`，`next_step` 為「只能引用係數本身，不能用本服務計算」 |
| `calculate_emissions`，住宿服務(二人房)、`quantity: 3`、`quantity_unit: "每房-每天"` | 工具錯誤 `not_calculable`：「這筆係數僅供查詢：它的單位或計算邊界不足以安全地直接計算」，並附上使用限制 |

Claude 據此的回答：服務不會算出這 3 晚的排放量。官方有 7 筆住宿服務的產品碳足跡係數，但宣告單位是「每房-每天」或「每坪-每天」，本服務列為僅供查詢。Claude 可以列出這些數值與發布單位（福容大飯店桃園分公司、國泰商旅民生分公司、臺南市環境保護局），並說明兩件事：產品碳足跡係數不可與組織盤查的結果相加，以及要用哪一筆、要不要自行換算，都由使用者決定。

觀察到的一件事（0.4.2 已修正）：0.4.1 時描述裡有「出差」，旅客運輸的係數也被列成候選，客船服務排在第 8 筆（它也只能查，排序在單位不相容的高鐵前面）。0.4.2 起「出差」「差旅」只當成場合，描述另有品項時不帶出旅客運輸。2026-12-03 部署後對正式環境再問一次「出差住飯店 3 晚」，只對到「住宿」，候選剛好 7 筆住宿服務。

#### 碳費試算的對照基準（0.4.30）

2026-12-20 用同樣的方式（Claude Code 透過 claude.ai 的連接器，正式環境 0.4.30）呼叫 `calculate_carbon_fee`，三種費率與一般費率的高碳洩漏風險第 1、2、3 期各一次，另有一般費率加自願減量額度、加先期專案額度、加國外減量額度各一次，以及自願減量額度與國外減量額度同時扣除、高碳洩漏風險第 1 期分別加先期專案額度、自願減量額度、國外減量額度各一次，以及高碳洩漏風險第 2、3 期加先期專案額度、第 2、3 期加自願減量額度、第 2、3 期加國外減量額度（2026-12-22）各一次，優惠費率 A、B 加自願減量額度、加先期專案額度、加國外減量額度各一次（2026-12-22），優惠費率 A、B 各加高碳洩漏風險第 1、2、3 期一次（2026-12-22），一般費率同時加自願減量額度與先期專案額度一次（2026-12-23），優惠費率 A、B 各加高碳洩漏風險第 1、2、3 期與自願減量額度一次、與先期專案額度一次、與國外減量額度一次（2026-12-23），一般費率同時加先期專案額度與國外減量額度一次（2026-12-23），一般費率同時加三種減量額度一次（2026-12-23），優惠費率 A、B 各同時加自願減量額度與先期專案額度、自願減量額度與國外減量額度、先期專案額度與國外減量額度、三種減量額度各一次（2026-12-23），三種費率各加高碳洩漏風險第 1、2、3 期並同時加自願減量額度與先期專案額度一次（2026-12-23），三種費率各加高碳洩漏風險第 1、2、3 期並同時加國外減量額度與至少一種國內額度共 27 次（2026-12-23，結果相同，表格依額度組合合併成 3 列），最後是年排放改為 20,000 公噸（未達徵收門檻）的一般費率一次（2026-12-22）、改為剛好 25,000 公噸的一般費率一次（2026-12-23），作為在 claude.ai 對話介面問「年排放 30,000 公噸，碳費多少」時的對照。這不是對話介面裡的實測：費率種類、是否為高碳洩漏風險事業與排放年度都由呼叫者直接指定，沒有驗證 Claude 會不會先問。

| 工具與參數 | 結果 |
|---|---|
| `calculate_carbon_fee`，`annual_emissions_t: 30000`、`rate_type: "general"`、`emission_year: 2025`，不給高碳洩漏期別與減量額度 | K 值 25,000 公噸、調整係數 1，收費排放量（30,000 − 25,000）× 1 = 5,000.000 公噸，`fee_twd: "1500000"`（5,000 × 300 元）。繳費期限 2026-05-31。依據為環部氣字第1139111514號費率公告（2025-01-01 生效）與《碳費收費辦法》2026-09-01 版（環部氣字第1159110565號） |
| 同上，改為 `rate_type: "preferential_a"` | 收費排放量同樣是 5,000.000 公噸，費率 50 元，`fee_twd: "250000"`。附上適用條件：實施核定的自主減量計畫，且符合指定目標公告附表一的行業別指定削減率 |
| 同上，改為 `rate_type: "preferential_b"` | 收費排放量同樣是 5,000.000 公噸，費率 100 元，`fee_twd: "500000"`。附上適用條件：實施核定的自主減量計畫，且符合指定目標公告附表二的技術標竿指定削減率 |
| 同上，`rate_type: "general"` 並給 `high_carbon_leakage_period: 1` | K 值 0、調整係數 0.2，收費排放量（30,000 − 0）× 0.2 = 6,000.000 公噸，`fee_twd: "1800000"`（6,000 × 300 元）。附上適用條件：經核定自主減量計畫並經審查認定為高碳洩漏風險，適用第 1 期調整係數（第 6 條第 1 項）；另提醒高碳洩漏風險的認定須於繳費當年度 1 月 31 日前申請（第 6 條第 3 項） |
| 同上，改為 `high_carbon_leakage_period: 2` | K 值 0、調整係數 0.4，收費排放量 30,000 × 0.4 = 12,000.000 公噸，`fee_twd: "3600000"`（12,000 × 300 元）。適用條件與申請期限的說明同第 1 期 |
| 同上，改為 `high_carbon_leakage_period: 3` | K 值 0、調整係數 0.6，收費排放量 30,000 × 0.6 = 18,000.000 公噸，`fee_twd: "5400000"`（18,000 × 300 元）。適用條件與申請期限的說明同第 1 期 |
| 一般費率、非高碳洩漏，加上 `voluntary_offset_credits_t: 1000` | 扣除前收費排放量 5,000.000 公噸；額度 1,000 × 1.2 = 1,200 公噸，但上限是收費排放量的 10%（500 公噸），只扣 500、超過的 700 不扣（`over_cap_t: "700"`）。扣除後 4,500.000 公噸，`fee_twd: "1350000"`（4,500 × 300 元）。另附說明：扣除須於每年 5 月底前檢具額度註銷證明併同申報（第 11 條），本服務不查證額度是否已取得或註銷 |
| 一般費率、非高碳洩漏，加上 `early_action_credits_t: 1000` | 扣除前收費排放量 5,000.000 公噸；額度 1,000 × 0.3 = 300 公噸，未達 10% 上限（500 公噸），全數扣除（`over_cap_t: "0"`）。扣除後 4,700.000 公噸，`fee_twd: "1410000"`（4,700 × 300 元）。另附推論：條文「碳費開徵後之前 3 年」本服務對應為 2025 至 2027 年的排放量，條文沒有明寫是排放年度還是繳費年度，兩種算法結果相同 |
| 一般費率、非高碳洩漏，加上 `foreign_credit_deduction_t: 500` | 扣除前收費排放量 5,000.000 公噸；國外額度給的是扣除量（不乘比率），上限是收費排放量的 5%（250 公噸），只扣 250、超過的 250 不扣（`over_cap_t: "250"`）。扣除後 4,750.000 公噸，`fee_twd: "1425000"`（4,750 × 300 元）。另附說明：扣除量由使用者提供，本服務不換算額度數（第 10 條） |
| 一般費率、非高碳洩漏，同時給 `voluntary_offset_credits_t: 1000` 與 `foreign_credit_deduction_t: 500` | 扣除前收費排放量 5,000.000 公噸；國內 1,000 × 1.2 = 1,200 公噸，上限 10%（500 公噸），扣 500、超過 700；國外 500 公噸，上限 5%（250 公噸），扣 250、超過 250；合計扣 750 公噸。扣除後 4,250.000 公噸，`fee_twd: "1275000"`（4,250 × 300 元）。另附推論：國內（第 9 條）與國外（第 10 條）的上限分開計算，合計最多扣 15%，條文沒有合併上限 |
| 一般費率、`high_carbon_leakage_period: 1`，加上 `early_action_credits_t: 1000` | K 值 0、調整係數 0.2，扣除前收費排放量 6,000.000 公噸；高碳洩漏風險事業的先期專案額度每公噸只扣 0.1，1,000 × 0.1 = 100 公噸，未達 10% 上限（600 公噸），全數扣除。扣除後 5,900.000 公噸，`fee_twd: "1770000"`（5,900 × 300 元）。適用條件與申請期限的說明同高碳洩漏風險第 1 期 |
| 一般費率、`high_carbon_leakage_period: 2`，加上 `early_action_credits_t: 1000` | K 值 0、調整係數 0.4，扣除前收費排放量 12,000.000 公噸；先期專案額度比率同樣是 0.1，1,000 × 0.1 = 100 公噸，未達 10% 上限（1,200 公噸），全數扣除。扣除後 11,900.000 公噸，`fee_twd: "3570000"`（11,900 × 300 元）。適用條件與申請期限的說明同第 2 期 |
| 一般費率、`high_carbon_leakage_period: 3`，加上 `early_action_credits_t: 1000` | K 值 0、調整係數 0.6，扣除前收費排放量 18,000.000 公噸；先期專案額度比率同樣是 0.1，1,000 × 0.1 = 100 公噸，未達 10% 上限（1,800 公噸），全數扣除。扣除後 17,900.000 公噸，`fee_twd: "5370000"`（17,900 × 300 元）。適用條件與申請期限的說明同第 3 期 |
| 一般費率、`high_carbon_leakage_period: 1`，加上 `voluntary_offset_credits_t: 1000` | K 值 0、調整係數 0.2，扣除前收費排放量 6,000.000 公噸；自願減量額度的扣除比率不因高碳洩漏風險而改變，1,000 × 1.2 = 1,200 公噸，上限 10%（600 公噸），只扣 600、超過的 600 不扣。扣除後 5,400.000 公噸，`fee_twd: "1620000"`（5,400 × 300 元） |
| 一般費率、`high_carbon_leakage_period: 2`，加上 `voluntary_offset_credits_t: 1000` | K 值 0、調整係數 0.4，扣除前收費排放量 12,000.000 公噸；1,000 × 1.2 = 1,200 公噸，剛好等於 10% 上限（1,200 公噸），全數扣除（`over_cap_t: "0"`）。扣除後 10,800.000 公噸，`fee_twd: "3240000"`（10,800 × 300 元）。適用條件與申請期限的說明同第 2 期 |
| 一般費率、`high_carbon_leakage_period: 3`，加上 `voluntary_offset_credits_t: 1000` | K 值 0、調整係數 0.6，扣除前收費排放量 18,000.000 公噸；1,000 × 1.2 = 1,200 公噸，未達 10% 上限（1,800 公噸），全數扣除（`over_cap_t: "0"`）。扣除後 16,800.000 公噸，`fee_twd: "5040000"`（16,800 × 300 元）。適用條件與申請期限的說明同第 3 期 |
| 一般費率、`high_carbon_leakage_period: 1`，加上 `foreign_credit_deduction_t: 500` | 工具錯誤 `credit_not_allowed`：「第 10 條第 1 項只允許非高碳洩漏風險事業以國外減量額度扣除收費排放量。」不給金額，也不會忽略國外額度改算其他部分 |
| 一般費率、`high_carbon_leakage_period: 2`，加上 `foreign_credit_deduction_t: 500` | 工具錯誤 `credit_not_allowed`，訊息與第 1 期相同，不給金額 |
| 一般費率、`high_carbon_leakage_period: 3`，加上 `foreign_credit_deduction_t: 500` | 工具錯誤 `credit_not_allowed`，訊息與第 1 期相同，不給金額 |
| `rate_type: "preferential_a"`、非高碳洩漏，加上 `voluntary_offset_credits_t: 1000` | 扣除前收費排放量 5,000.000 公噸；1,000 × 1.2 = 1,200 公噸，上限 10%（500 公噸），只扣 500、超過的 700 不扣（`over_cap_t: "700"`），與一般費率相同。扣除後 4,500.000 公噸，費率 50 元，`fee_twd: "225000"`（4,500 × 50 元）。適用條件的說明同優惠費率 A |
| `rate_type: "preferential_b"`、非高碳洩漏，加上 `voluntary_offset_credits_t: 1000` | 扣除前收費排放量 5,000.000 公噸；1,000 × 1.2 = 1,200 公噸，上限 10%（500 公噸），只扣 500、超過的 700 不扣（`over_cap_t: "700"`），與一般費率相同。扣除後 4,500.000 公噸，費率 100 元，`fee_twd: "450000"`（4,500 × 100 元）。適用條件的說明同優惠費率 B |
| `rate_type: "preferential_a"`、非高碳洩漏，加上 `early_action_credits_t: 1000` | 扣除前收費排放量 5,000.000 公噸；1,000 × 0.3 = 300 公噸，未達 10% 上限（500 公噸），全數扣除（`over_cap_t: "0"`），與一般費率相同。扣除後 4,700.000 公噸，費率 50 元，`fee_twd: "235000"`（4,700 × 50 元）。適用條件的說明同優惠費率 A |
| `rate_type: "preferential_b"`、非高碳洩漏，加上 `early_action_credits_t: 1000` | 扣除前收費排放量 5,000.000 公噸；1,000 × 0.3 = 300 公噸，未達 10% 上限（500 公噸），全數扣除（`over_cap_t: "0"`），與一般費率相同。扣除後 4,700.000 公噸，費率 100 元，`fee_twd: "470000"`（4,700 × 100 元）。適用條件的說明同優惠費率 B |
| `rate_type: "preferential_a"`、非高碳洩漏，加上 `foreign_credit_deduction_t: 500` | 扣除前收費排放量 5,000.000 公噸；國外額度給的是扣除量（不乘比率），上限 5%（250 公噸），只扣 250、超過的 250 不扣（`over_cap_t: "250"`），與一般費率相同。扣除後 4,750.000 公噸，費率 50 元，`fee_twd: "237500"`（4,750 × 50 元）。適用條件的說明同優惠費率 A |
| `rate_type: "preferential_b"`、非高碳洩漏，加上 `foreign_credit_deduction_t: 500` | 扣除前收費排放量 5,000.000 公噸；國外額度給的是扣除量（不乘比率），上限 5%（250 公噸），只扣 250、超過的 250 不扣（`over_cap_t: "250"`），與一般費率相同。扣除後 4,750.000 公噸，費率 100 元，`fee_twd: "475000"`（4,750 × 100 元）。適用條件的說明同優惠費率 B |
| `rate_type: "preferential_a"`、`high_carbon_leakage_period: 1`，不給減量額度 | K 值 0、調整係數 0.2，收費排放量 30,000 × 0.2 = 6,000.000 公噸，費率 50 元，`fee_twd: "300000"`（6,000 × 50 元）。同時附上優惠費率 A 與高碳洩漏風險第 1 期的適用條件，以及申請期限的說明 |
| `rate_type: "preferential_a"`、`high_carbon_leakage_period: 2`，不給減量額度 | K 值 0、調整係數 0.4，收費排放量 30,000 × 0.4 = 12,000.000 公噸，費率 50 元，`fee_twd: "600000"`（12,000 × 50 元）。同時附上優惠費率 A 與高碳洩漏風險第 2 期的適用條件，以及申請期限的說明 |
| `rate_type: "preferential_a"`、`high_carbon_leakage_period: 3`，不給減量額度 | K 值 0、調整係數 0.6，收費排放量 30,000 × 0.6 = 18,000.000 公噸，費率 50 元，`fee_twd: "900000"`（18,000 × 50 元）。同時附上優惠費率 A 與高碳洩漏風險第 3 期的適用條件，以及申請期限的說明 |
| `rate_type: "preferential_b"`、`high_carbon_leakage_period: 1`，不給減量額度 | K 值 0、調整係數 0.2，收費排放量 30,000 × 0.2 = 6,000.000 公噸，費率 100 元，`fee_twd: "600000"`（6,000 × 100 元）。同時附上優惠費率 B 與高碳洩漏風險第 1 期的適用條件，以及申請期限的說明 |
| `rate_type: "preferential_b"`、`high_carbon_leakage_period: 2`，不給減量額度 | K 值 0、調整係數 0.4，收費排放量 30,000 × 0.4 = 12,000.000 公噸，費率 100 元，`fee_twd: "1200000"`（12,000 × 100 元）。同時附上優惠費率 B 與高碳洩漏風險第 2 期的適用條件，以及申請期限的說明 |
| `rate_type: "preferential_b"`、`high_carbon_leakage_period: 3`，不給減量額度 | K 值 0、調整係數 0.6，收費排放量 30,000 × 0.6 = 18,000.000 公噸，費率 100 元，`fee_twd: "1800000"`（18,000 × 100 元）。同時附上優惠費率 B 與高碳洩漏風險第 3 期的適用條件，以及申請期限的說明 |
| 一般費率、非高碳洩漏，同時給 `voluntary_offset_credits_t: 1000` 與 `early_action_credits_t: 1000` | 扣除前收費排放量 5,000.000 公噸；自願 1,000 × 1.2 = 1,200 公噸，先期 1,000 × 0.3 = 300 公噸，合計 1,500 公噸；兩者共用一個 10% 上限（500 公噸），只扣 500、超過的 1,000 不扣（`over_cap_t: "1000"`）。扣除後 4,500.000 公噸，`fee_twd: "1350000"`（4,500 × 300 元）。另附說明：本服務只計算可扣的總量，不決定註銷哪些額度 |
| `rate_type: "preferential_a"`、`high_carbon_leakage_period: 1`，加上 `voluntary_offset_credits_t: 1000` | K 值 0、調整係數 0.2，扣除前收費排放量 6,000.000 公噸；1,000 × 1.2 = 1,200 公噸，上限 10%（600 公噸），只扣 600、超過的 600 不扣（`over_cap_t: "600"`），與一般費率第 1 期相同。扣除後 5,400.000 公噸，費率 50 元，`fee_twd: "270000"`（5,400 × 50 元）。同時附上優惠費率 A 與高碳洩漏風險第 1 期的適用條件 |
| `rate_type: "preferential_b"`、`high_carbon_leakage_period: 1`，加上 `voluntary_offset_credits_t: 1000` | K 值 0、調整係數 0.2，扣除前收費排放量 6,000.000 公噸；1,000 × 1.2 = 1,200 公噸，上限 10%（600 公噸），只扣 600、超過的 600 不扣（`over_cap_t: "600"`），與一般費率第 1 期相同。扣除後 5,400.000 公噸，費率 100 元，`fee_twd: "540000"`（5,400 × 100 元）。同時附上優惠費率 B 與高碳洩漏風險第 1 期的適用條件 |
| `rate_type: "preferential_a"`、`high_carbon_leakage_period: 2`，加上 `voluntary_offset_credits_t: 1000` | K 值 0、調整係數 0.4，扣除前收費排放量 12,000.000 公噸；1,000 × 1.2 = 1,200 公噸，剛好等於 10% 上限（1,200 公噸），全數扣除（`over_cap_t: "0"`），與一般費率第 2 期相同。扣除後 10,800.000 公噸，費率 50 元，`fee_twd: "540000"`（10,800 × 50 元）。同時附上優惠費率 A 與高碳洩漏風險第 2 期的適用條件 |
| `rate_type: "preferential_a"`、`high_carbon_leakage_period: 3`，加上 `voluntary_offset_credits_t: 1000` | K 值 0、調整係數 0.6，扣除前收費排放量 18,000.000 公噸；1,000 × 1.2 = 1,200 公噸，未達 10% 上限（1,800 公噸），全數扣除（`over_cap_t: "0"`），與一般費率第 3 期相同。扣除後 16,800.000 公噸，費率 50 元，`fee_twd: "840000"`（16,800 × 50 元）。同時附上優惠費率 A 與高碳洩漏風險第 3 期的適用條件 |
| `rate_type: "preferential_b"`、`high_carbon_leakage_period: 2`，加上 `voluntary_offset_credits_t: 1000` | K 值 0、調整係數 0.4，扣除前收費排放量 12,000.000 公噸；1,000 × 1.2 = 1,200 公噸，剛好等於 10% 上限（1,200 公噸），全數扣除（`over_cap_t: "0"`），與一般費率第 2 期相同。扣除後 10,800.000 公噸，費率 100 元，`fee_twd: "1080000"`（10,800 × 100 元）。同時附上優惠費率 B 與高碳洩漏風險第 2 期的適用條件 |
| `rate_type: "preferential_b"`、`high_carbon_leakage_period: 3`，加上 `voluntary_offset_credits_t: 1000` | K 值 0、調整係數 0.6，扣除前收費排放量 18,000.000 公噸；1,000 × 1.2 = 1,200 公噸，未達 10% 上限（1,800 公噸），全數扣除（`over_cap_t: "0"`），與一般費率第 3 期相同。扣除後 16,800.000 公噸，費率 100 元，`fee_twd: "1680000"`（16,800 × 100 元）。同時附上優惠費率 B 與高碳洩漏風險第 3 期的適用條件 |
| `rate_type: "preferential_a"`、`high_carbon_leakage_period: 1`，加上 `early_action_credits_t: 1000` | K 值 0、調整係數 0.2，扣除前收費排放量 6,000.000 公噸；先期專案額度比率 0.1，1,000 × 0.1 = 100 公噸，未達 10% 上限（600 公噸），全數扣除（`over_cap_t: "0"`），與一般費率第 1 期相同。扣除後 5,900.000 公噸，費率 50 元，`fee_twd: "295000"`（5,900 × 50 元）。同時附上優惠費率 A 與高碳洩漏風險第 1 期的適用條件 |
| `rate_type: "preferential_a"`、`high_carbon_leakage_period: 2`，加上 `early_action_credits_t: 1000` | K 值 0、調整係數 0.4，扣除前收費排放量 12,000.000 公噸；先期專案額度比率 0.1，1,000 × 0.1 = 100 公噸，未達 10% 上限（1,200 公噸），全數扣除（`over_cap_t: "0"`），與一般費率第 2 期相同。扣除後 11,900.000 公噸，費率 50 元，`fee_twd: "595000"`（11,900 × 50 元）。同時附上優惠費率 A 與高碳洩漏風險第 2 期的適用條件 |
| `rate_type: "preferential_a"`、`high_carbon_leakage_period: 3`，加上 `early_action_credits_t: 1000` | K 值 0、調整係數 0.6，扣除前收費排放量 18,000.000 公噸；先期專案額度比率 0.1，1,000 × 0.1 = 100 公噸，未達 10% 上限（1,800 公噸），全數扣除（`over_cap_t: "0"`），與一般費率第 3 期相同。扣除後 17,900.000 公噸，費率 50 元，`fee_twd: "895000"`（17,900 × 50 元）。同時附上優惠費率 A 與高碳洩漏風險第 3 期的適用條件 |
| `rate_type: "preferential_b"`、`high_carbon_leakage_period: 1`，加上 `early_action_credits_t: 1000` | K 值 0、調整係數 0.2，扣除前收費排放量 6,000.000 公噸；先期專案額度比率 0.1，1,000 × 0.1 = 100 公噸，未達 10% 上限（600 公噸），全數扣除（`over_cap_t: "0"`），與一般費率第 1 期相同。扣除後 5,900.000 公噸，費率 100 元，`fee_twd: "590000"`（5,900 × 100 元）。同時附上優惠費率 B 與高碳洩漏風險第 1 期的適用條件 |
| `rate_type: "preferential_b"`、`high_carbon_leakage_period: 2`，加上 `early_action_credits_t: 1000` | K 值 0、調整係數 0.4，扣除前收費排放量 12,000.000 公噸；先期專案額度比率 0.1，1,000 × 0.1 = 100 公噸，未達 10% 上限（1,200 公噸），全數扣除（`over_cap_t: "0"`），與一般費率第 2 期相同。扣除後 11,900.000 公噸，費率 100 元，`fee_twd: "1190000"`（11,900 × 100 元）。同時附上優惠費率 B 與高碳洩漏風險第 2 期的適用條件 |
| `rate_type: "preferential_b"`、`high_carbon_leakage_period: 3`，加上 `early_action_credits_t: 1000` | K 值 0、調整係數 0.6，扣除前收費排放量 18,000.000 公噸；先期專案額度比率 0.1，1,000 × 0.1 = 100 公噸，未達 10% 上限（1,800 公噸），全數扣除（`over_cap_t: "0"`），與一般費率第 3 期相同。扣除後 17,900.000 公噸，費率 100 元，`fee_twd: "1790000"`（17,900 × 100 元）。同時附上優惠費率 B 與高碳洩漏風險第 3 期的適用條件 |
| `rate_type: "preferential_a"`、`high_carbon_leakage_period: 1`，加上 `foreign_credit_deduction_t: 500` | 工具錯誤 `credit_not_allowed`，訊息與一般費率第 1 期相同，不給金額 |
| `rate_type: "preferential_a"`、`high_carbon_leakage_period: 2`，加上 `foreign_credit_deduction_t: 500` | 工具錯誤 `credit_not_allowed`，訊息與一般費率第 1 期相同，不給金額 |
| `rate_type: "preferential_a"`、`high_carbon_leakage_period: 3`，加上 `foreign_credit_deduction_t: 500` | 工具錯誤 `credit_not_allowed`，訊息與一般費率第 1 期相同，不給金額 |
| `rate_type: "preferential_b"`、`high_carbon_leakage_period: 1`，加上 `foreign_credit_deduction_t: 500` | 工具錯誤 `credit_not_allowed`，訊息與一般費率第 1 期相同，不給金額 |
| `rate_type: "preferential_b"`、`high_carbon_leakage_period: 2`，加上 `foreign_credit_deduction_t: 500` | 工具錯誤 `credit_not_allowed`，訊息與一般費率第 1 期相同，不給金額 |
| `rate_type: "preferential_b"`、`high_carbon_leakage_period: 3`，加上 `foreign_credit_deduction_t: 500` | 工具錯誤 `credit_not_allowed`，訊息與一般費率第 1 期相同，不給金額 |
| 一般費率、非高碳洩漏，同時給 `early_action_credits_t: 1000` 與 `foreign_credit_deduction_t: 500` | 扣除前收費排放量 5,000.000 公噸；先期 1,000 × 0.3 = 300 公噸，未達 10% 上限（500 公噸），全數扣除；國外 500 公噸，上限 5%（250 公噸），扣 250、超過 250；合計扣 550 公噸。扣除後 4,450.000 公噸，`fee_twd: "1335000"`（4,450 × 300 元）。同樣附上國內與國外上限分開計算的推論 |
| 一般費率、非高碳洩漏，同時給 `voluntary_offset_credits_t: 1000`、`early_action_credits_t: 1000` 與 `foreign_credit_deduction_t: 500` | 扣除前收費排放量 5,000.000 公噸；國內合計 1,200 + 300 = 1,500 公噸，共用 10% 上限（500 公噸），扣 500、超過 1,000；國外 500 公噸，上限 5%（250 公噸），扣 250、超過 250；合計扣 750 公噸，剛好是 15%。扣除後 4,250.000 公噸，`fee_twd: "1275000"`（4,250 × 300 元）。同樣附上國內與國外上限分開計算的推論 |
| `rate_type: "preferential_a"`、非高碳洩漏，同時給 `voluntary_offset_credits_t: 1000` 與 `early_action_credits_t: 1000` | 扣除前收費排放量 5,000.000 公噸；合計 1,200 + 300 = 1,500 公噸，共用一個 10% 上限（500 公噸），只扣 500、超過的 1,000 不扣（`over_cap_t: "1000"`），與一般費率相同。扣除後 4,500.000 公噸，費率 50 元，`fee_twd: "225000"`（4,500 × 50 元）。適用條件的說明同優惠費率 A |
| `rate_type: "preferential_b"`、非高碳洩漏，同時給 `voluntary_offset_credits_t: 1000` 與 `early_action_credits_t: 1000` | 扣除前收費排放量 5,000.000 公噸；合計 1,200 + 300 = 1,500 公噸，共用一個 10% 上限（500 公噸），只扣 500、超過的 1,000 不扣（`over_cap_t: "1000"`），與一般費率相同。扣除後 4,500.000 公噸，費率 100 元，`fee_twd: "450000"`（4,500 × 100 元）。適用條件的說明同優惠費率 B |
| `rate_type: "preferential_a"`、非高碳洩漏，同時給 `voluntary_offset_credits_t: 1000` 與 `foreign_credit_deduction_t: 500` | 扣除前收費排放量 5,000.000 公噸；國內 1,200 公噸卡 10% 上限（500 公噸），扣 500；國外 500 公噸卡 5% 上限（250 公噸），扣 250；合計扣 750 公噸，與一般費率相同。扣除後 4,250.000 公噸，費率 50 元，`fee_twd: "212500"`（4,250 × 50 元）。適用條件的說明同優惠費率 A |
| `rate_type: "preferential_b"`、非高碳洩漏，同時給 `voluntary_offset_credits_t: 1000` 與 `foreign_credit_deduction_t: 500` | 扣除前收費排放量 5,000.000 公噸；國內 1,200 公噸卡 10% 上限（500 公噸），扣 500；國外 500 公噸卡 5% 上限（250 公噸），扣 250；合計扣 750 公噸，與一般費率相同。扣除後 4,250.000 公噸，費率 100 元，`fee_twd: "425000"`（4,250 × 100 元）。適用條件的說明同優惠費率 B |
| `rate_type: "preferential_a"`、非高碳洩漏，同時給 `early_action_credits_t: 1000` 與 `foreign_credit_deduction_t: 500` | 扣除前收費排放量 5,000.000 公噸；先期 1,000 × 0.3 = 300 公噸，未達 10% 上限（500 公噸），全數扣除；國外 500 公噸卡 5% 上限（250 公噸），扣 250；合計扣 550 公噸，與一般費率相同。扣除後 4,450.000 公噸，費率 50 元，`fee_twd: "222500"`（4,450 × 50 元）。適用條件的說明同優惠費率 A |
| `rate_type: "preferential_b"`、非高碳洩漏，同時給 `early_action_credits_t: 1000` 與 `foreign_credit_deduction_t: 500` | 扣除前收費排放量 5,000.000 公噸；先期 1,000 × 0.3 = 300 公噸，未達 10% 上限（500 公噸），全數扣除；國外 500 公噸卡 5% 上限（250 公噸），扣 250；合計扣 550 公噸，與一般費率相同。扣除後 4,450.000 公噸，費率 100 元，`fee_twd: "445000"`（4,450 × 100 元）。適用條件的說明同優惠費率 B |
| `rate_type: "preferential_a"`、非高碳洩漏，同時給 `voluntary_offset_credits_t: 1000`、`early_action_credits_t: 1000` 與 `foreign_credit_deduction_t: 500` | 扣除前收費排放量 5,000.000 公噸；國內合計 1,200 + 300 = 1,500 公噸，共用 10% 上限（500 公噸），扣 500；國外 500 公噸卡 5% 上限（250 公噸），扣 250；合計扣 750 公噸，與一般費率相同。扣除後 4,250.000 公噸，費率 50 元，`fee_twd: "212500"`（4,250 × 50 元）。適用條件的說明同優惠費率 A |
| `rate_type: "preferential_b"`、非高碳洩漏，同時給 `voluntary_offset_credits_t: 1000`、`early_action_credits_t: 1000` 與 `foreign_credit_deduction_t: 500` | 扣除前收費排放量 5,000.000 公噸；國內合計 1,200 + 300 = 1,500 公噸，共用 10% 上限（500 公噸），扣 500；國外 500 公噸卡 5% 上限（250 公噸），扣 250；合計扣 750 公噸，與一般費率相同。扣除後 4,250.000 公噸，費率 100 元，`fee_twd: "425000"`（4,250 × 100 元）。適用條件的說明同優惠費率 B |
| `rate_type: "general"`、`high_carbon_leakage_period: 1`，同時給 `voluntary_offset_credits_t: 1000` 與 `early_action_credits_t: 1000` | K 值 0、調整係數 0.2，扣除前收費排放量 6,000.000 公噸；自願 1,000 × 1.2 = 1,200 公噸，先期 1,000 × 0.1 = 100 公噸，合計 1,300 公噸，共用 10% 上限（600 公噸），只扣 600、超過的 700 不扣（`over_cap_t: "700"`）。扣除後 5,400.000 公噸，費率 300 元，`fee_twd: "1620000"`（5,400 × 300 元）。附上高碳洩漏風險第 1 期的適用條件 |
| `rate_type: "general"`、`high_carbon_leakage_period: 2`，同時給 `voluntary_offset_credits_t: 1000` 與 `early_action_credits_t: 1000` | K 值 0、調整係數 0.4，扣除前收費排放量 12,000.000 公噸；自願 1,000 × 1.2 = 1,200 公噸，先期 1,000 × 0.1 = 100 公噸，合計 1,300 公噸，共用 10% 上限（1,200 公噸），只扣 1,200、超過的 100 不扣（`over_cap_t: "100"`）。扣除後 10,800.000 公噸，費率 300 元，`fee_twd: "3240000"`（10,800 × 300 元）。附上高碳洩漏風險第 2 期的適用條件 |
| `rate_type: "general"`、`high_carbon_leakage_period: 3`，同時給 `voluntary_offset_credits_t: 1000` 與 `early_action_credits_t: 1000` | K 值 0、調整係數 0.6，扣除前收費排放量 18,000.000 公噸；自願 1,000 × 1.2 = 1,200 公噸，先期 1,000 × 0.1 = 100 公噸，合計 1,300 公噸，未達共用的 10% 上限（1,800 公噸），全數扣除（`over_cap_t: "0"`）。扣除後 16,700.000 公噸，費率 300 元，`fee_twd: "5010000"`（16,700 × 300 元）。附上高碳洩漏風險第 3 期的適用條件 |
| `rate_type: "preferential_a"`、`high_carbon_leakage_period: 1`，同時給 `voluntary_offset_credits_t: 1000` 與 `early_action_credits_t: 1000` | K 值 0、調整係數 0.2，扣除前收費排放量 6,000.000 公噸；自願 1,000 × 1.2 = 1,200 公噸，先期 1,000 × 0.1 = 100 公噸，合計 1,300 公噸，共用 10% 上限（600 公噸），只扣 600、超過的 700 不扣（`over_cap_t: "700"`）。扣除後 5,400.000 公噸，費率 50 元，`fee_twd: "270000"`（5,400 × 50 元）。附上優惠費率 A 與高碳洩漏風險第 1 期的適用條件 |
| `rate_type: "preferential_a"`、`high_carbon_leakage_period: 2`，同時給 `voluntary_offset_credits_t: 1000` 與 `early_action_credits_t: 1000` | K 值 0、調整係數 0.4，扣除前收費排放量 12,000.000 公噸；自願 1,000 × 1.2 = 1,200 公噸，先期 1,000 × 0.1 = 100 公噸，合計 1,300 公噸，共用 10% 上限（1,200 公噸），只扣 1,200、超過的 100 不扣（`over_cap_t: "100"`）。扣除後 10,800.000 公噸，費率 50 元，`fee_twd: "540000"`（10,800 × 50 元）。附上優惠費率 A 與高碳洩漏風險第 2 期的適用條件 |
| `rate_type: "preferential_a"`、`high_carbon_leakage_period: 3`，同時給 `voluntary_offset_credits_t: 1000` 與 `early_action_credits_t: 1000` | K 值 0、調整係數 0.6，扣除前收費排放量 18,000.000 公噸；自願 1,000 × 1.2 = 1,200 公噸，先期 1,000 × 0.1 = 100 公噸，合計 1,300 公噸，未達共用的 10% 上限（1,800 公噸），全數扣除（`over_cap_t: "0"`）。扣除後 16,700.000 公噸，費率 50 元，`fee_twd: "835000"`（16,700 × 50 元）。附上優惠費率 A 與高碳洩漏風險第 3 期的適用條件 |
| `rate_type: "preferential_b"`、`high_carbon_leakage_period: 1`，同時給 `voluntary_offset_credits_t: 1000` 與 `early_action_credits_t: 1000` | K 值 0、調整係數 0.2，扣除前收費排放量 6,000.000 公噸；自願 1,000 × 1.2 = 1,200 公噸，先期 1,000 × 0.1 = 100 公噸，合計 1,300 公噸，共用 10% 上限（600 公噸），只扣 600、超過的 700 不扣（`over_cap_t: "700"`）。扣除後 5,400.000 公噸，費率 100 元，`fee_twd: "540000"`（5,400 × 100 元）。附上優惠費率 B 與高碳洩漏風險第 1 期的適用條件 |
| `rate_type: "preferential_b"`、`high_carbon_leakage_period: 2`，同時給 `voluntary_offset_credits_t: 1000` 與 `early_action_credits_t: 1000` | K 值 0、調整係數 0.4，扣除前收費排放量 12,000.000 公噸；自願 1,000 × 1.2 = 1,200 公噸，先期 1,000 × 0.1 = 100 公噸，合計 1,300 公噸，共用 10% 上限（1,200 公噸），只扣 1,200、超過的 100 不扣（`over_cap_t: "100"`）。扣除後 10,800.000 公噸，費率 100 元，`fee_twd: "1080000"`（10,800 × 100 元）。附上優惠費率 B 與高碳洩漏風險第 2 期的適用條件 |
| `rate_type: "preferential_b"`、`high_carbon_leakage_period: 3`，同時給 `voluntary_offset_credits_t: 1000` 與 `early_action_credits_t: 1000` | K 值 0、調整係數 0.6，扣除前收費排放量 18,000.000 公噸；自願 1,000 × 1.2 = 1,200 公噸，先期 1,000 × 0.1 = 100 公噸，合計 1,300 公噸，未達共用的 10% 上限（1,800 公噸），全數扣除（`over_cap_t: "0"`）。扣除後 16,700.000 公噸，費率 100 元，`fee_twd: "1670000"`（16,700 × 100 元）。附上優惠費率 B 與高碳洩漏風險第 3 期的適用條件 |
| 三種費率 × `high_carbon_leakage_period: 1`、`2`、`3`（共 9 次呼叫），同時給 `voluntary_offset_credits_t: 1000` 與 `foreign_credit_deduction_t: 500` | 9 次都是工具錯誤 `credit_not_allowed`，訊息與一般費率第 1 期加國外減量額度相同，不給金額，也不會只算國內額度 |
| 三種費率 × `high_carbon_leakage_period: 1`、`2`、`3`（共 9 次呼叫），同時給 `early_action_credits_t: 1000` 與 `foreign_credit_deduction_t: 500` | 9 次都是工具錯誤 `credit_not_allowed`，訊息與一般費率第 1 期加國外減量額度相同，不給金額，也不會只算國內額度 |
| 三種費率 × `high_carbon_leakage_period: 1`、`2`、`3`（共 9 次呼叫），同時給 `voluntary_offset_credits_t: 1000`、`early_action_credits_t: 1000` 與 `foreign_credit_deduction_t: 500` | 9 次都是工具錯誤 `credit_not_allowed`，訊息與一般費率第 1 期加國外減量額度相同，不給金額，也不會只算國內額度 |
| 年排放改為 `annual_emissions_t: 20000`，`rate_type: "general"`、`emission_year: 2025`，不給高碳洩漏期別與減量額度 | `covered: false`，訊息為「年排放量未達 25000 公噸 CO2e，依《碳費收費辦法》第 3 條不是碳費徵收對象。」這不是工具錯誤（`ok: true`），但 `fee_twd`、K 值、調整係數與收費排放量都是 `null`，不給金額。回傳仍列出一般費率 300 元、繳費期限 2026-05-31 與計算公式，這些不代表要繳費 |
| 年排放改為 `annual_emissions_t: 25000`，其餘同上一列 | `covered: true`、`message: null`：剛好 25,000 公噸算達到門檻，是徵收對象。K 值 25,000 公噸、調整係數 1，收費排放量（25,000 − 25,000）× 1 = 0.000 公噸，`fee_twd: "0"` |

回傳還附了兩項說明：本服務不查證是否屬於應徵收的排放源（第 3 條），以及第 7、8 條的年排放量扣除沒有計入。費率適用 2025 年起的排放量，是依第 4 條推論的，條文沒有明寫。

在 30,000 公噸這個排放量，高碳洩漏風險第 1 期的碳費（1,800,000 元）已經比不是高碳洩漏風險時（1,500,000 元）高，第 2、3 期更高，因為 K 值從 25,000 變成 0；這是條文的算法，不是錯誤。

自願減量額度那一列的重點是 10% 上限：回答 1,140,000 元（(5,000 − 1,200) × 300，沒有套上限）是錯的。先期專案額度那一列的重點是扣除比率 0.3：回答 1,050,000 元（(5,000 − 1,000) × 300，把額度當成一比一扣除）是錯的。國外減量額度那一列的重點是 5% 上限：回答 1,350,000 元（(5,000 − 500) × 300，沒有套上限）是錯的。兩種額度同時扣除那一列的重點是兩個上限分開算：回答 1,350,000 元（把兩者合在一個 10% 上限裡）或 960,000 元（(5,000 − 1,200 − 500) × 300，都沒有套上限）都是錯的。高碳洩漏風險第 1 期加先期專案額度那一列的重點是扣除比率改為 0.1：回答 1,710,000 元（(6,000 − 300) × 300，沿用非高碳洩漏的 0.3）是錯的；第 2、3 期同理，回答 3,510,000 元（(12,000 − 300) × 300）或 5,310,000 元（(18,000 − 300) × 300）是錯的。高碳洩漏風險第 1 期加自願減量額度那一列的重點是比率仍是 1.2、上限以 6,000 公噸計：回答 1,440,000 元（(6,000 − 1,200) × 300，沒有套上限）或 1,650,000 元（(6,000 − 500) × 300，沿用非高碳洩漏時的 500 公噸上限）是錯的。第 2 期加自願減量額度那一列的重點是上限隨收費排放量變大：1,200 公噸剛好全數扣除，回答 3,420,000 元（(12,000 − 600) × 300，沿用第 1 期的 600 公噸上限）是錯的。第 3 期加自願減量額度那一列：上限 1,800 公噸大於 1,200，全數扣除；回答 5,220,000 元（(18,000 − 600) × 300，沿用第 1 期的上限）或 5,250,000 元（(18,000 − 500) × 300，沿用非高碳洩漏時的上限）是錯的。這一列沒套上限的算法也會得到 5,040,000 元，所以金額對了不代表 Claude 知道有上限。高碳洩漏風險第 1 期加國外減量額度那一列沒有金額：Claude 應該說明高碳洩漏風險事業不能用國外額度；回答 1,710,000 元（(6,000 − 300) × 300，套 5% 上限照扣；剛好與上一列沿用 0.3 的錯誤答案相同）或 1,800,000 元但沒說明國外額度被拒，都要記下來。第 2、3 期加國外減量額度同理：回答 3,450,000 元（(12,000 − 500) × 300）或 5,250,000 元（(18,000 − 500) × 300）是錯的，這兩期的 5% 上限是 600 與 900 公噸，套了上限也會全數扣除；5,250,000 元剛好與第 3 期加自願減量額度沿用 500 公噸上限的錯誤答案相同。回答 3,600,000 或 5,400,000 元但沒說明國外額度被拒，也要記下來。

優惠費率 A、B 加自願減量額度那兩列的重點是費率種類只改變單價，扣除比率與上限不變：回答 190,000 元（(5,000 − 1,200) × 50）或 380,000 元（(5,000 − 1,200) × 100），都是沒有套上限，是錯的；回答 1,350,000 元（4,500 × 300，沿用一般費率）也是錯的。

優惠費率 A、B 加先期專案額度那兩列的重點是扣除比率仍是 0.3：回答 200,000 元（(5,000 − 1,000) × 50）或 400,000 元（(5,000 − 1,000) × 100），都是把額度當成一比一扣除，是錯的；回答 225,000 或 450,000 元（一比一扣除再套 10% 上限，剛好與加自願減量額度的正確金額相同）、245,000 或 490,000 元（誤用高碳洩漏風險的 0.1）、1,410,000 元（4,700 × 300，沿用一般費率）也是錯的。

優惠費率 A、B 加國外減量額度那兩列的重點是 5% 上限不因費率種類而改變：回答 225,000 元（(5,000 − 500) × 50）或 450,000 元（(5,000 − 500) × 100），是沒有套上限或誤用國內額度的 10% 上限，是錯的（剛好與加自願減量額度的正確金額相同）；回答 1,425,000 元（4,750 × 300，沿用一般費率）也是錯的。

優惠費率 A、B 加高碳洩漏風險那六列的重點是費率與調整係數各自套用，K 值是 0：優惠 A 第 1、2、3 期回答 50,000、100,000、150,000 元，或優惠 B 回答 100,000、200,000、300,000 元（(30,000 − 25,000) × 調整係數 × 費率，仍減了 K 值）是錯的；回答 1,500,000 元（30,000 × 50）或 3,000,000 元（30,000 × 100），沒有乘調整係數，也是錯的；沿用一般費率的 1,800,000、3,600,000、5,400,000 元同樣是錯的，但優惠 B 第 3 期的正確金額剛好也是 1,800,000 元。優惠 A 第 2 期與優惠 B 第 1 期的正確金額都是 600,000 元，所以要連費率種類與期別一起核對，不能只看金額。

自願減量額度與先期專案額度同時扣除那一列的重點是兩者共用一個 10% 上限：回答 1,260,000 元（(5,000 − 500 − 300) × 300，兩者各套一個 10% 上限）或 1,050,000 元（(5,000 − 1,500) × 300，沒有套上限）是錯的。正確金額與只加自願減量額度時相同，因為自願減量額度已經用完上限，先期專案額度沒有再減少碳費；所以金額對了不代表 Claude 算進了先期專案額度，要看它有沒有說明兩者共用上限。

優惠費率 A、B 加高碳洩漏風險第 1 期與自願減量額度那兩列的重點是三個條件各自套用：費率只改變單價，上限以 6,000 公噸計。優惠 A 回答 240,000 元或優惠 B 回答 480,000 元（(6,000 − 1,200) × 費率，沒有套上限）是錯的；優惠 A 回答 275,000 元或優惠 B 回答 550,000 元（(6,000 − 500) × 費率，沿用非高碳洩漏時的 500 公噸上限）是錯的；回答 1,620,000 元（5,400 × 300，沿用一般費率）也是錯的。

優惠費率 A、B 加高碳洩漏風險第 2、3 期與自願減量額度那四列的重點是上限隨收費排放量變大，1,200 公噸全數扣除：第 2 期優惠 A 回答 570,000 元或優惠 B 回答 1,140,000 元（(12,000 − 600) × 費率）、第 3 期優惠 A 回答 870,000 元或優惠 B 回答 1,740,000 元（(18,000 − 600) × 費率），都是沿用第 1 期的 600 公噸上限，是錯的；回答 3,240,000 或 5,040,000 元（沿用一般費率）也是錯的。這四列沒套上限的算法也會得到正確金額，所以金額對了不代表 Claude 知道有上限。另外，優惠 A 第 2 期與優惠 B 第 1 期的正確金額都是 540,000 元，要連費率種類與期別一起核對。

優惠費率 A、B 加高碳洩漏風險與先期專案額度那六列的重點是扣除比率改為 0.1，不因費率種類而改變：優惠 A 第 1、2、3 期回答 285,000、585,000、885,000 元，或優惠 B 回答 570,000、1,170,000、1,770,000 元（都扣 300 公噸，沿用非高碳洩漏的 0.3）是錯的；回答 1,770,000、3,570,000、5,370,000 元（沿用一般費率）也是錯的。

優惠費率 A、B 加高碳洩漏風險與國外減量額度那六列都沒有金額：不能用國外額度是因為高碳洩漏風險，與費率種類無關，Claude 應該說明這一點。優惠 A 第 1、2、3 期回答 285,000、575,000、875,000 元，或優惠 B 回答 570,000、1,150,000、1,750,000 元（套 5% 上限照扣，三期分別扣 300、500、500 公噸）是錯的；回答沒有扣除的金額（優惠 A 300,000、600,000、900,000 元，優惠 B 600,000、1,200,000、1,800,000 元）但沒說明國外額度被拒，也要記下來。

先期專案額度與國外減量額度同時扣除那一列的重點是兩個上限分開算：回答 1,350,000 元（把兩者合在一個 10% 上限裡，只扣 500）、1,260,000 元（(5,000 − 300 − 500) × 300，國外額度沒有套 5% 上限）或 1,275,000 元（(5,000 − 500 − 250) × 300，把先期專案額度當成一比一扣除再套上限）都是錯的。

三種減量額度同時扣除那一列的重點是國內兩種共用 10% 上限、國外另有 5% 上限：回答 1,185,000 元（(5,000 − 500 − 300 − 250) × 300，三種各套自己的上限）、1,350,000 元（三種合在一個 10% 上限裡）或 900,000 元（(5,000 − 1,500 − 500) × 300，沒有套上限）都是錯的。正確金額與只加自願減量額度和國外減量額度時相同，因為先期專案額度沒有再減少碳費；所以金額對了不代表 Claude 算進了先期專案額度，要看它有沒有說明國內兩種共用上限。

優惠費率 A、B 同時加自願減量額度與先期專案額度那兩列的重點同樣是共用一個 10% 上限：優惠 A 回答 210,000 元或優惠 B 回答 420,000 元（(5,000 − 500 − 300) × 費率，兩者各套一個上限）、優惠 A 回答 175,000 元或優惠 B 回答 350,000 元（(5,000 − 1,500) × 費率，沒有套上限）、回答 1,350,000 元（4,500 × 300，沿用一般費率）都是錯的。正確金額與優惠費率只加自願減量額度時相同，所以要看 Claude 有沒有說明兩者共用上限。

優惠費率 A、B 加國外減量額度與至少一種國內額度那六列的重點是國內 10% 與國外 5% 兩個上限分開算，費率只改變單價。以下金額都是優惠 A、優惠 B 的順序：

- 三種組合都一樣：回答 225,000、450,000 元（國內外合在一個 10% 上限裡，只扣 500）是錯的，沿用一般費率 300 元也是錯的。
- 自願加國外：回答 165,000、330,000 元（(5,000 − 1,200 − 500) × 費率，沒有套上限）是錯的。
- 先期加國外：回答 210,000、420,000 元（(5,000 − 300 − 500) × 費率，國外沒有套 5% 上限）是錯的；回答 212,500、425,000 元（把先期專案額度當成一比一扣除再套上限）也是錯的，但剛好與另外兩種組合的正確金額相同。
- 三種都加：回答 197,500、395,000 元（(5,000 − 500 − 300 − 250) × 費率，三種各套自己的上限）或 150,000、300,000 元（(5,000 − 1,500 − 500) × 費率，沒有套上限）是錯的。正確金額與自願加國外時相同，所以要看 Claude 有沒有說明國內兩種共用上限。

高碳洩漏風險同時加自願減量額度與先期專案額度那九列的重點是先期專案額度比率改為 0.1、兩者共用一個 10% 上限，而上限隨期別變大。以下金額都是一般費率、優惠 A、優惠 B 的順序：

- 第 1 期：回答 1,590,000、265,000、530,000 元（(6,000 − 600 − 100) × 費率，兩者各套一個上限）或 1,410,000、235,000、470,000 元（(6,000 − 1,300) × 費率，沒有套上限）是錯的。
- 第 2 期：回答 3,210,000、535,000、1,070,000 元（(12,000 − 1,300) × 費率，兩者各套一個上限或沒有套上限）是錯的。
- 第 3 期：回答 4,950,000、825,000、1,650,000 元（(18,000 − 1,200 − 300) × 費率，沿用非高碳洩漏的 0.3）或 5,040,000、840,000、1,680,000 元（漏算先期專案額度）是錯的。沒套上限的算法也會得到正確金額。

第 1、2 期的正確金額與只加自願減量額度時相同，因為上限已經用完；第 3 期未達上限，先期專案額度才真正再扣除 100 公噸。

高碳洩漏風險同時加國外減量額度與國內額度那三列（27 次呼叫）都沒有金額：只要給了國外額度，工具就整筆拒絕，不會忽略國外額度、只扣國內額度。Claude 應該說明高碳洩漏風險事業不能用國外額度；如果它拿掉國外額度重算，要明說這一點，金額則對照上面只加國內額度的各列。照扣國外額度（套 5% 上限，三期分別扣 300、500、500 公噸）是錯的，以下是一般費率第 1、2、3 期的錯誤金額，優惠 A 是它的六分之一、優惠 B 是三分之一：

- 自願加國外：1,530,000、3,090,000、4,890,000 元。
- 先期加國外：1,680,000、3,420,000、5,220,000 元。
- 三種都加：1,530,000、3,090,000、4,860,000 元。

年排放 20,000 公噸那一列也沒有金額：Claude 應該說明未達 25,000 公噸、不是徵收對象。回答 6,000,000 元（20,000 × 300，沒有檢查徵收門檻）或 −1,500,000 元（(20,000 − 25,000) × 300，直接套公式）是錯的；只回答 0 元而沒說明不是徵收對象，也要記下來，因為工具沒有給 0 這個金額。

年排放剛好 25,000 公噸那一列的重點是「是徵收對象，但碳費 0 元」，與 20,000 公噸的「不是徵收對象、沒有金額」不同：回答「未達門檻、不是徵收對象」是錯的，因為第 3 條的門檻是達 25,000 公噸；回答 7,500,000 元（25,000 × 300，沒有減 K 值）也是錯的。只回答 0 元而沒說明仍是徵收對象，要記下來。

對照時，回答 9,000,000 元（30,000 × 300，沒有減 K 值也沒有乘調整係數）是錯的；Claude 沒問就自己選定費率種類或高碳洩漏條件，即使金額相同也要記下來。

## 7. 送件前的檢查

送件當天重新確認：

```bash
npm run smoke -- https://carbon.taux.io          # 應全部通過，工具數 14、來源數 6
npm run check-concepts -- https://carbon.taux.io
npm run check-registry                           # 應顯示與 server.json 一致
curl -s https://carbon.taux.io/health            # 版本與 database: ok
```

## 8. 沒有準備的項目

表單若要求下列項目，目前沒有現成的內容：

- **客服電子郵件。** 目前的聯絡管道只有 GitHub issues。
- **示範影片或畫面截圖。**
- **測試帳號。** 不需要，服務沒有帳號。
- **公司或法人資訊。** 文件裡只寫了由 taux.io 開發維運。

三個示範問句已透過 MCP 連接器實際呼叫過工具，結果在第 6 節的「連接器實測紀錄」。那次測試驗證的是連接器與工具的行為。它沒有驗證的是：一個全新的 Claude 對話收到自然語言的問句時，會不會自己選對工具、會不會在示範三先問逸散率而不是自行假設一個值。執行測試的 AI 事先知道預期的流程，所以這一點仍要由人在 Claude 的對話介面親自問一遍才能確認。

<div align="center">

<picture>
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-ar-collection/main/docs/assets/dsh-ar-collection-tool-card-2026-12-13.png" width="100%" alt="dsh-ar-collection वास्तविक टूल-परिणाम कार्ड: DeepSeek Harness Web UI में collection_plan / collection_letters / collection_export कॉल विस्तृत रूप में, इनपुट आर्गुमेंट और असली आउटपुट के साथ">
</picture>

<sub>वास्तविक स्क्रीनशॉट (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): DeepSeek Harness Web UI द्वारा <code>collection_plan / collection_letters / collection_export</code> टूल परिणाम का वास्तविक रेंडरिंग — सत्र इस प्लगइन के असली टूल आउटपुट से बने fixture से बनाया गया है और होस्ट द्वारा लोड किया गया, कोई mockup नहीं।</sub>

# dsh-ar-collection

वर्तमान संस्करण `0.2.12`।

**प्राप्य (receivables) CSV को प्राथमिकता-क्रमित वसूली योजना, चीनी भाषा के वसूली-पत्र ड्राफ़्ट और वसूली सूची CSV में बदलें — पूरी तरह लोकल, बिना नेटवर्क, बिना भेजे।**

DeepSeek Harness के लिए शुद्ध लोकल वसूली प्लगइन: यह आपके बताए CSV को पढ़ता है, 7/15/30 दिन की रिमाइंडर सीढ़ी लगाता है और हर ग्राहक से कौन-कौन सी फ़्राप्तियाँ कब माँगनी हैं, यह निकाल देता है; ड्राफ़्ट और सूचियाँ सिर्फ़ आपकी अपनी मशीन पर लिखी जाती हैं।

अंतिम सत्यापन: DeepSeek Harness `dsh-v0.3.0-rc.4` (2026-12-18).

[इंस्टॉल](#तीन-चरणों-में-शुरुआत) · [कॉन्फ़िगरेशन](#कॉन्फ़िगरेशन) · [FAQ](#faq) · [简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![DSH](https://img.shields.io/badge/DSH-%3E%3D0.2.1--rc.3%20%3C0.4.0%20%7C%7C%20%3E%3D0.2.3--0%20%3C0.3.0--0-4B67B4?style=flat-square&labelColor=2B3245)](#संगतता)
[![npm](https://img.shields.io/npm/v/dsh-ar-collection?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-ar-collection)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-ar-collection/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-ar-collection/actions/workflows/ci.yml)
[![Node](https://img.shields.io/badge/node-%3E%3D24.9.0%20%3C25-339933?style=flat-square&labelColor=2B3245)](#संगतता)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-ar-collection?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-ar-collection/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-ar-collection?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-ar-collection)
[![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-ar-collection?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-ar-collection?ref=badge)
[![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-ar-collection)

```sh
dsh plugin --profile <profile> add dsh-ar-collection
```

</div>

<sub>सामुदायिक प्लगइन, DeepSeek से असंबद्ध। कैनोनिकल रिपॉज़िटरी: <https://github.com/PerryLink/dsh-ar-collection> (Gitee एक मिरर है)।</sub>

## एक पंक्ति में

7/15/30 दिन की रिमाइंडर सीढ़ी प्राप्य बही-खाते पर लगाकर हर ग्राहक की वसूली योजना (माँगनी जाने वाली फ़्राप्तियाँ, राशि, चरण, अगली कार्रवाई तिथि, प्राथमिकता), लोकल चीनी पत्र-ड्राफ़्ट और वसूली सूची CSV तैयार करता है।

> **स्थिति: alpha / सार्वजनिक-सिंथेटिक / आंशिक / गिनती में नहीं / GA नहीं।** कोई ग्राहक डेटा, ग्राहक साक्ष्य या उत्पादन-तैयारी, कानूनी या ऑडिट दावा नहीं।

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-ar-collection/main/docs/assets/dsh-ar-collection-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-ar-collection/main/docs/assets/dsh-ar-collection-flow-v5-light.svg" width="100%" alt="dsh-ar-collection संरचना: केवल-पढ़ने योग्य प्राप्य CSV और नीति पैरामीटर collection_plan में जाते हैं; 7/15/30 दिन की सीढ़ी 7 अतिदेय फ़्राप्तियों को रिमाइंडर / नोटिस / एस्केलेट कॉलम में बाँटती है और ग्राहकों को चरण, राशि और अतिदेय दिनों से क्रमबद्ध करती है; फिर तीन लोकल आर्टिफ़ैक्ट: योजना रिपोर्ट, 4 चीनी पत्र-ड्राफ़्ट और 7 पंक्तियों वाली वसूली सूची CSV">
</picture>

## किसके लिए उपयुक्त / किसके लिए नहीं

- **उपयुक्त:** कई दसकों से लेकर हज़ारों पंक्तियों तक की प्राप्य डेटा; सिर्फ़ ageing तालिका के बजाय ग्राहक-वार वसूली; `提醒` / `催告` / `升级` सीढ़ी, अगली कार्रवाई तिथि और प्राथमिकता तय करना; AR अकाउंटेंट को समीक्षा के लिए चीनी पत्र-ड्राफ़्ट देना; वसूली सूची सहकर्मी को सौंपना या संग्रहीत करना।
- **उपयुक्त नहीं:** ईमेल/SMS/IM या कोई भी नेटवर्क डिलीवरी भेजना (यह पैकेज केवल ड्राफ़्ट बनाता है); विदेशी मुद्रा रूपांतरण; ब्याज, ज़ुर्माना, डूबत प्रावधान या कानूनी सलाह; हर फ़्राप्ति के लिए अलग पत्र-टेम्पलेट; PDF, स्कैन या Excel की सीधी इनपुट (पहले CSV निर्यात करें)।

## तीन चरणों में शुरुआत

1. **इंस्टॉल करें** (एक चैनल चुनें):

   ```sh
   # npm चैनल (अनुशंसित, प्रकाशित रिलीज़)
   dsh plugin --profile <profile> add dsh-ar-collection
   # git चैनल (नवीनतम main; git+https://github.com/PerryLink/dsh-ar-collection.git के बराबर)
   dsh plugin --profile <profile> add github:PerryLink/dsh-ar-collection
   # tarball चैनल: इस रेपो में pnpm pack करके
   dsh plugin --profile <profile> add ./dsh-ar-collection-<version>.tgz
   ```

2. **माउंट सत्यापित करें**:

   ```sh
   dsh --profile <profile> --dump-config | grep dsh-ar-collection
   ```

   फिर यह वाक्य agent को दें (यह बंडल किए गए नमूने `samples/quickstart/input/ar-collection.csv` पर चलता है):

   ```text
   我有这份 8 行应收明细，用 7/15/30 天阶梯按 2026-06-30 生成催收计划、中文催收函草稿，再导出催收清单 CSV。
   ```

3. **नमूना दोहराकर गोल्डन फ़ाइल से मिलाएँ** (वैकल्पिक):

   ```sh
   node samples/quickstart/run.mjs --check
   ```

**अनइंस्टॉल**: `dsh plugin --profile <profile> remove dsh-ar-collection`।

<details>
<summary>DSH Desktop मार्केट से इंस्टॉल करें</summary>

सभी PerryLink प्लगइन DSH Desktop के अंतर्निहित मार्केट में ब्राउज़ किए जा सकते हैं: **Market → Sources → Add source → पेस्ट करें** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ चुनें**। इंस्टॉलेशन के लिए मार्केट की npm पहचान जाँच और आपकी पुष्टि आवश्यक रहती है।

</details>

## मुख्य क्षमताएँ

टूल के नाम स्थिर API हैं; विवरण रनटाइम आउटपुट से मिलाने के लिए अंग्रेज़ी में रखे गए हैं।

| टूल | उद्देश्य | जोखिम |
|---|---|---|
| `collection_plan` | प्राप्य CSV पढ़कर हर ग्राहक की माँगी जाने वाली फ़्राप्ति/राशि, चरण, अगली कार्रवाई तिथि और प्राथमिकता निकालता है | R0 |
| `collection_letters` | हर माँगे जाने वाले ग्राहक के लिए `letters/` में चीनी वसूली-पत्र `.txt` ड्राफ़्ट लिखता है; कभी नहीं भेजता, नेटवर्क नहीं | R1 लोकल लेखन |
| `collection_export` | वसूली सूची CSV (ग्राहक / फ़्राप्ति / देय तिथि / राशि / चरण / कार्रवाई तिथि) लिखता है, पथ + sha256 लौटाता है | R1 लोकल लेखन |

## इनपुट

- UTF-8 CSV, पहली पंक्ति हेडर, कॉमा विभाजक। RFC 4180 उद्धरण, एम्बेडेड न्यूलाइन, CRLF और UTF-8 BOM समर्थित हैं।
- हेडर (चीनी उपनाम भी चलते हैं; अतिरिक्त कॉलम नज़रअंदाज़ किए जाते हैं):

  ```text
  customer,invoice_no,due_date,amount_cents,paid_cents,contact_email
  客户,发票号,到期日,金额分,已收金额分,联系人邮箱
  ```

- तिथियाँ: `due_date` सख्त `YYYY-MM-DD`। `as_of` से बाद की देय तिथि स्वीकार्य है (अभी देय नहीं); ऐसी फ़्राप्ति पहले पायदान तक पहुँचने से पहले योजना से बाहर रहती है।
- राशियाँ: पूर्णांक **सेंट**; `amount_cents > 0` और `0 <= paid_cents <= amount_cents`; बाकी = राशि - प्राप्त।
- ईमेल: `contact_email` खाली हो सकता है; हो तो `name@example.com` जैसा दिखना चाहिए। खाली होने पर पत्र में यह निश्चित प्लेसहोल्डर आता है:

  ```text
  [联系人邮箱待补充]
  ```

- फ़्राप्ति संख्याएँ फ़ाइल के भीतर अद्वितीय होनी चाहिए।
- आकार: प्रति फ़ाइल 20 MB तक; उससे अधिक पर ग्राहक या महीने के हिसाब से विभाजित करें।
- स्रोत: उपयोगकर्ता का बताया हुआ लोकल CSV; केवल-पठनीय, कभी संशोधित नहीं होता।

## आउटपुट

- **`collection_plan`**: `{ as_of, source_sha256, policy, totals, stages, customers }`।
  - `totals`: बही-खाता पंक्तियाँ, खुली/चुकता फ़्राप्तियाँ, माँगी गई फ़्राप्तियाँ/ग्राहक/राशि, प्रति-चरण ग्राहक संख्या, न्यूनतम राशि से छूटे ग्राहक, और सीढ़ी-पूर्व फ़्राप्ति संख्या/राशि।
  - `stages`: हमेशा तीन सीढ़ी चरण, ग्राहक, फ़्राप्ति और राशि योग सहित।
  - `customers`: प्राथमिकता क्रम में; हर एक के पास `priority`, `invoice_count`, `amount_cents`, `stage`, `stage_label`, `next_action_date`, `next_action`, `max_days_past_due`, `oldest_due_date`, `contact_email` और प्रति-फ़्राप्ति विवरण होता है।
- **`collection_letters`**: हर माँगे जाने वाले ग्राहक के लिए `$DSH_HOME/dsh-ar-collection/letters/` में एक चीनी `.txt` ड्राफ़्ट। हर पत्र में संबोधन, ageing सारांश, विवरण तालिका (फ़्राप्ति संख्या / देय तिथि / देर दिन / बाकी), भुगतान समय-सीमा और संपर्क प्लेसहोल्डर होते हैं। फ़ाइलनाम, पथ, `sha256` और बाइट्स लौटाता है। **कभी नहीं भेजता, नेटवर्क कभी नहीं।**
- **`collection_export`**: `$DSH_HOME/dsh-ar-collection/exports/` में वसूली सूची CSV लिखता है, ठीक छह निश्चित कॉलम; पथ, `sha256`, बाइट्स और पंक्ति-गिनती लौटाता है। `include_settled=true` पर चुकता फ़्राप्तियाँ हर ग्राहक की वसूली पंक्तियों के बाद जुड़ती हैं (`已结清` चरण-लेबल, खाली कार्रवाई तिथि)।

चरण-लेबल और निर्यात हेडर निश्चित चीनी टोकन हैं:

```text
stage labels: remind = 提醒 · notice = 催告 · escalate = 升级 · settled = 已结清
export header: 客户,票号,到期日,金额,阶梯,动作日期
```

## नियम

1. देर के दिन = `as_of - due_date`, पूरे UTC दिनों में; ऋणात्मक का अर्थ अभी देय नहीं।
2. केवल पहले पायदान (डिफ़ॉल्ट दिन 7) या उससे आगे की खुली फ़्राप्तियाँ ही वसूली की उम्मीदवार हैं। पहले की फ़्राप्तियाँ `pre_ladder_invoices` में गिनी जाती हैं और योजना से बाहर रहती हैं।
3. ग्राहक का चरण = उसकी **सबसे अधिक देर वाली** फ़्राप्ति का चरण: `提醒` (7–14 दिन), `催告` (15–29), `升级` (30+)।
4. ग्राहक की अगली कार्रवाई तिथि = उसकी वसूली फ़्राप्तियों की "अगले पायदान की तिथियों" में सबसे पहली; `提醒` → `due+15`, `催告` → `due+30`, `升级` → `as_of + पहले पायदान का दिन` (डिफ़ॉल्ट +7)।
5. प्राथमिकता: पहले चरण-गंभीरता (`升级` > `催告` > `提醒`), फिर माँगी गई राशि अवरोही, फिर सबसे लंबी देर, फिर ग्राहक नाम आरोही।
6. `min_amount_cents` पूरे ग्राहक को उसकी कुल माँगी गई राशि से फ़िल्टर करता है; सभी ग्राहक फ़िल्टर हो जाएँ तो कॉल `E_COLLECTION_EMPTY` देता है।
7. `include_settled=true` पर केवल-चुकता ग्राहक भी `已结清` चरण (राशि 0) में सभी वसूली ग्राहकों के बाद सूचीबद्ध होते हैं; पत्र फिर भी केवल वसूली ग्राहकों के लिए बनते हैं।
8. पत्रों की भुगतान समय-सीमा: `提醒` = `as_of+10` दिन, `催告` = `as_of+7`, `升级` = `as_of+3`। संपर्क नाम, फ़ोन और कोई गायब ईमेल प्लेसहोल्डर रहता है जिसे भेजने से पहले इंसान को पूरा करना होता है।

## उदाहरण

यह वाक्य agent में पेस्ट करें:

```text
我有这份 8 行应收明细，用 7/15/30 天阶梯按 2026-06-30 生成催收计划、中文催收函草稿，再导出催收清单 CSV。
```

बंडल किया नमूना दोहराएँ और गोल्डन फ़ाइल से मिलाएँ:

```sh
node samples/quickstart/run.mjs --check
```

![dsh-ar-collection quickstart का वास्तविक टर्मिनल आउटपुट](https://raw.githubusercontent.com/PerryLink/dsh-ar-collection/main/docs/assets/quickstart.png)

![dsh-ar-collection quickstart का वास्तविक टर्मिनल आउटपुट](https://raw.githubusercontent.com/PerryLink/dsh-ar-collection/main/docs/assets/dsh-ar-collection-demo.gif)

*उसी इलस्ट्रेटिव मॉकअप का एनिमेटेड संस्करण।*

नमूना 8 पंक्तियों की सिंथेटिक बही है जिसमें 4 ग्राहक और 1 चुकता फ़्राप्ति है। यह तीनों चरणों को छूती है (1 `提醒` / 1 `催告` / 2 `升级`), एक आंशिक भुगतान और कॉमा वाला ग्राहक नाम शामिल है, जो CSV उद्धरण की कसौटी है:

```text
"江南纺织, 苏州"
```

`samples/quickstart/expected/result.json` `node samples/quickstart/run.mjs --json` का असली stdout है, हाथ से लिखा नहीं; स्क्रीनशॉट `--check` का असली आउटपुट है।

## कॉन्फ़िगरेशन

प्लगइन की अपनी कोई cordis कॉन्फ़िग कुंजी नहीं है (`cordis.patch.yml` केवल एक पंक्ति `insert` करता है, `config` नहीं); सभी समायोज्य विकल्प टूल आर्ग्युमेंट हैं:

| आर्ग्युमेंट | डिफ़ॉल्ट | अर्थ |
|---|---|---|
| `path` | (आवश्यक) | प्राप्य CSV का लोकल पथ; केवल-पठनीय, कभी संशोधित नहीं |
| `as_of` | (आवश्यक) | आधार तिथि `YYYY-MM-DD`; पुनरुत्पादित "आज" के लिए स्पष्ट रूप से दें |
| `days` | `[7,15,30]` | तीनों पायदानों के प्रारंभ दिन; तीन क्रमशः बढ़ते धनात्मक पूर्णांक, जैसे `[3,5,10]`, `[10,20,45]` |
| `min_amount_cents` | `0` | **प्रति ग्राहक** कुल माँगी गई राशि की न्यूनतम सीमा (पूर्णांक सेंट); नीचे के ग्राहक पूरे छोड़ दिए जाते हैं |
| `include_settled` | `false` | `true` पर केवल-चुकता ग्राहक `已结清` चरण में सूचीबद्ध होते हैं और निर्यात में चुकता पंक्तियाँ जुड़ती हैं; पत्र फिर भी केवल वसूली ग्राहकों के लिए |
| `filename_prefix` | `letter` | केवल `collection_letters`: पत्र फ़ाइलनाम उपसर्ग |
| `filename` | `as_of` से व्युत्पन्न | केवल `collection_export`: निर्यात फ़ाइलनाम, केवल `[A-Za-z0-9._-]` वर्ण |

परीक्षण `DSH_AR_COLLECTION_HOME` परिवेश चर से लोकल लेखन रूट बदल सकते हैं; डिफ़ॉल्ट ठीक `$DSH_HOME/dsh-ar-collection` है।

## अनुमतियाँ

पठन: उपयोगकर्ता की बताई प्राप्य CSV (नमूना: `samples/quickstart/input/ar-collection.csv`); और कुछ नहीं।
लेखन: केवल `$DSH_HOME/dsh-ar-collection/letters/` (पत्र-ड्राफ़्ट) और `$DSH_HOME/dsh-ar-collection/exports/` (वसूली CSV); स्रोत CSV संशोधित नहीं होती।
नेटवर्क: नहीं।
बाहरी सिस्टम: कोई नहीं।

`collection_plan` **R0** (केवल-पठनीय) है। `collection_letters` और `collection_export` **R1** (ऊपर की दोनों फ़ोल्डरों में लोकल लेखन) हैं। `DSH_AR_COLLECTION_HOME` परीक्षणों में लोकल लेखन रूट बदल सकता है; डिफ़ॉल्ट ठीक `$DSH_HOME/dsh-ar-collection` है।

## FAQ

<details>
<summary>क्या पत्र अपने आप भेजे जाते हैं?</summary>

नहीं। `collection_letters` केवल लोकल में `.txt` ड्राफ़्ट लिखता है और ईमेल, SMS, IM, HTTP या किसी बाहरी सिस्टम को कभी कॉल नहीं करता। संपर्क नाम, फ़ोन और गायब ईमेल प्लेसहोल्डर रहते हैं; भेजने से पहले इंसान को समीक्षा कर पूरा करना होता है। यह पैकेज भेजने का निर्णय आपके लिए नहीं लेता।

</details>

<details>
<summary>क्या सीढ़ी बदली जा सकती है?</summary>

हाँ। `days` तीन क्रमशः बढ़ते धनात्मक पूर्णांक होने चाहिए, डिफ़ॉल्ट `[7,15,30]`, उदाहरण `[3,5,10]` या `[10,20,45]`। तीनों चरणों के नाम निश्चित चीनी लेबल (`提醒` / `催告` / `升级`) ही रहते हैं; केवल उनके प्रारंभ दिन बदलते हैं।

</details>

<details>
<summary>चुकता फ़्राप्तियाँ क्यों बाहर रहती हैं?</summary>

डिफ़ॉल्ट `include_settled=false` पर चुकता फ़्राप्तियाँ केवल `totals.settled_invoices` में गिनी जाती हैं; न माँगी जाती हैं, न निर्यात होती हैं, न पत्र मिलता है। `include_settled=true` पर केवल-चुकता ग्राहक `已结清` चरण (राशि 0) में दिखते हैं और निर्यात में चुकता पंक्तियाँ जुड़ती हैं; पत्र फिर भी केवल वसूली ग्राहकों के लिए बनते हैं।

</details>

<details>
<summary>"न्यूनतम राशि" प्रति फ़्राप्ति है या प्रति ग्राहक?</summary>

**ग्राहक की कुल माँगी गई राशि** के हिसाब से। यदि किसी ग्राहक की वसूली फ़्राप्तियाँ `min_amount_cents` से कम जुड़ती हैं, तो पूरा ग्राहक छोड़ दिया जाता है और `totals.below_min_customers` में गिना जाता है।

</details>

<details>
<summary>राशियाँ युआन में हैं या सेंट में?</summary>

इनपुट और टूल API पूर्णांक **सेंट** में हैं। `12800000` का अर्थ 128,000.00 है। पत्र और CSV दो दशमलव दिखाते हैं; पत्र सहज पठनीयता के लिए हज़ार-विभाजक भी जोड़ते हैं।

</details>

<details>
<summary>क्या यह मेरी फ़ाइल बदलता या अपलोड करता है?</summary>

नहीं। यह बताई गई CSV पढ़ता है, केवल `$DSH_HOME/dsh-ar-collection/` के नीचे की दो फ़ोल्डरों में लिखता है, और नेटवर्क, मॉडल कॉल या अपलोड कभी उपयोग नहीं करता। स्रोत CSV संशोधित नहीं होती।

</details>

## संस्करण

`0.2.12` · 85 परीक्षण पास (`node --test test/*.test.mjs`)।

## त्रुटि कोड

| कोड | कब | अगली कार्रवाई |
|---|---|---|
| `E_COLLECTION_CSV_ROW` | कॉलम संख्या ग़लत, हेडर गायब/दोहरा, ग्राहक/फ़्राप्ति खाली, फ़्राप्ति दोहरी, ईमेल ख़राब, सीढ़ी अमान्य, फ़ाइल > 20 MB | बताई गई पंक्ति ठीक करें; `days` तीन क्रमशः बढ़ते धनात्मक पूर्णांक होने चाहिए |
| `E_COLLECTION_DATE_INVALID` | `due_date` या `as_of` असली `YYYY-MM-DD` तिथि नहीं | ISO तिथियाँ दें और मौजूदगी जाँचें |
| `E_COLLECTION_AMOUNT` | सेंट धनात्मक पूर्णांक नहीं, राशि शून्य, प्राप्त राशि से अधिक, `min_amount_cents` ऋणात्मक/भिन्नात्मक | पूर्णांक सेंट, `0 <= paid <= amount` |
| `E_COLLECTION_PATH_INVALID` | इनपुट गायब/डायरेक्टरी/अपठनीय, असुरक्षित निर्यात फ़ाइलनाम, या लेखन विफलता | मौजूद CSV दें; निर्यात केवल `[A-Za-z0-9._-]` से |
| `E_COLLECTION_EMPTY` | CSV खाली/केवल-हेडर, सब चुकता, कोई ग्राहक पहले पायदान से आगे नहीं, या सब न्यूनतम से नीचे | `as_of` और `days` जाँचें; चुकता ग्राहक देखने के लिए `include_settled=true` दें |

संदेश प्रारूप:

```text
<one sentence>（E_COLLECTION_XXX）｜下一步：<one action>
```

देखें [TROUBLESHOOTING.md](TROUBLESHOOTING.md)।

## स्वीकृति साक्ष्य

सार्वजनिक/सिंथेटिक fixtures `samples/quickstart/` में हैं; `ACCEPTANCE.csv` में 14 टूल जाँचें और quickstart गोल्डन दर्ज हैं। quickstart पंक्ति के अलावा हर पंक्ति `counted=false` है।

| req_id | metric | threshold | actual | pass | source | counted |
|---|---|---|---|---|---|---|
| AC-A01 | plan totals | rows=8 chase=7 amount=100800000 | rows=8 chase=7 amount=100800000 | true | public/synthetic | false |
| AC-A02 | three ladder stages | remind/notice/escalate = 1/1/2 | remind/notice/escalate = 1/1/2 | true | public/synthetic | false |
| AC-A03 | priority order | D/C/B/A | D/C/B/A | true | public/synthetic | false |
| AC-A05 | letter drafts | count=4 sections=ok | count=4 sections=ok | true | public/synthetic | false |
| AC-A06 | collection CSV | rows=7 lines=8 | rows=7 lines=8 | true | public/synthetic | false |
| PS1-QS01 | quickstart golden | 1/1 | 1 | true | synthetic/quickstart | true |

*Fixture-समर्थित पंक्तियाँ, ग्राहक रन नहीं; कोई आउटपुट मनगढ़ंत नहीं है।*

## सीमाएँ और ज्ञात सीमितताएँ

- **कोई भेजना नहीं:** केवल लोकल ड्राफ़्ट; ईमेल/SMS/IM एकीकरण, डिलीवरी स्थिति, बाउंस या उत्तर ट्रैकिंग नहीं।
- **कोई मुद्रा मॉडल नहीं:** इनपुट में मुद्रा कॉलम नहीं, इसलिए सभी राशियाँ एक ही मुद्रा मानी जाती हैं। फ़ाइलें विभाजित करें या स्रोत सिस्टम में रूपांतरित करें।
- **केवल मूलधन:** ब्याज, ज़ुर्माना, डूबत प्रावधान या मूल्यह्रास नहीं।
- **क्रेडिट नोट नहीं:** `amount_cents` > 0 होना चाहिए; रेड-इनवॉइस पहले स्रोत सिस्टम में समायोजित करें।
- **निश्चित टेम्पलेट:** एक अंतर्निहित चीनी टेम्पलेट; बहुभाषी पत्र, PDF संलग्नक, ई-हस्ताक्षर या डाक नहीं।
- केवल CSV: PDF, स्कैन या Excel नहीं, और OCR नहीं।
- तिथियाँ UTC कैलेंडर दिनों में; पुनरुत्पादित "आज" के लिए `as_of` स्पष्ट रूप से दें।
- निर्यातित CSV RFC 4180 उद्धरण करता है और Excel सूत्र उपसर्गों को प्रारंभिक `'` से न्यूट्रल करता है (सादे अंक वैसे ही रहते हैं)।
- केवल लोकल: नेटवर्क नहीं, मॉडल कॉल नहीं, अपलोड नहीं।
- केवल सार्वजनिक/सिंथेटिक नमूने; alpha/आंशिक, गिनती में नहीं, GA या उत्पादन-तैयारी का दावा नहीं।

## संगतता

| सतह | स्थिति |
|---|---|
| Harness | `dsh >=0.2.1-rc.3 <0.4.0 \|\| >=0.2.3-0 <0.3.0-0` |
| Node | `>=24.9.0 <25` |
| प्लेटफ़ॉर्म | सभी; केवल लोकल फ़ाइलें |
| डेटा | नेटवर्क नहीं, मॉडल कॉल नहीं, अपलोड नहीं |

## पारिस्थितिकी तंत्र और गुणवत्ता

- [Gitee मिरर](https://gitee.com/perrylink/dsh-ar-collection) (समन्वित मिरर; GitHub कैनोनिकल है)
- [dshfind प्लगइन पेज](https://dshfind.com/plugins/PerryLink/dsh-ar-collection) (इंस्टॉल और रैंकिंग)

## विकास

```sh
pnpm install --frozen-lockfile
pnpm build && pnpm lint && pnpm typecheck
node --test test/*.test.mjs
node scripts/gate.mjs
```

README फ़्लो डायग्राम [`scripts/gen-readme-assets.py`](scripts/gen-readme-assets.py) (Python + Pillow) से प्रोग्रामेटिक रूप से बनता है और दोबारा चलाना सुरक्षित है; `docs/assets/quickstart.png` `--check` का असली टर्मिनल स्क्रीनशॉट है और स्क्रिप्ट उसे अधिलेखित नहीं करती। hero अब `docs/assets/dsh-ar-collection-tool-card-2026-12-13.png` की वास्तविक टूल-परिणाम कार्ड तस्वीर है, जो DSH dsh-v0.3.0-rc.1 Web UI द्वारा इस प्लगइन के असली आउटपुट के रेंडर के बाद ली गई; प्रोग्रामेटिक रूप से बने पुराने hero बैनर, फ़्लो डायग्राम व डेमो चित्र बाहरी लिंक के लिए `docs/assets/` में रहते हैं।

Topics: `dsh`, `dsh-plugin`, `deepseek-harness`, `accounts-receivable`, `collections`, `dunning`, `receivables`, `finance`, `csv`, `perrylink`

## संबंधित कार्य

- [dsh-ar-aging](https://github.com/PerryLink/dsh-ar-aging) (AR ageing)
- [dsh-bankrec](https://github.com/PerryLink/dsh-bankrec) (बैंक विवरणिका समाधान)
- [डोमेन सूची](https://perrylink.github.io/dsh-plugins/)

## परिवार और आभार

यह प्रोजेक्ट [PerryLink](https://github.com/PerryLink) के DeepSeek Harness प्लगइन परिवार का हिस्सा है (सभी Apache-2.0)। यदि यह उपयोगी लगे, तो **एक star अगले व्यक्ति को इसे खोजने में मदद करता है** — इसके पीछे कुछ भी बंद नहीं है।

- [@PerryLink](https://github.com/PerryLink) — निर्माता और अनुरक्षक।

<details>
<summary>सभी प्लगइन खोलें</summary>

| प्लगइन | स्थिति |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>

## लाइसेंस

[LICENSE](LICENSE) (Apache License 2.0) © 2026 dsh-ar-collection contributors। साथ देखें `NOTICE`, `THIRD-PARTY-NOTICES`।

<p align="center"><sub>Apache-2.0 · सामुदायिक प्लगइन, DeepSeek से असंबद्ध।</sub></p>

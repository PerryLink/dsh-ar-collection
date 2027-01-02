# dsh-ar-collection

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए पूरी तरह ऑफ़लाइन प्राप्य खाते वसूली प्लगइन: AR CSV लेज़र को प्राथमिकता वाले 7/15/30-दिन के तगादा प्लान, स्थानीय चीनी वसूली-पत्र `.txt` ड्राफ्ट और वसूली-सूची CSV में बदलता है — पूरी तरह ऑफ़लाइन और बिना किसी स्वचालित प्रेषण के।**

![dsh-ar-collection tool result card in DeepSeek Harness Web UI](docs/assets/dsh-ar-collection-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Apache-2.0 · Zero runtime dependencies
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **3,017** (2026-11-02 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-ar-collection); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-ar-collection` एक स्थानीय प्राप्य खाते CSV लेज़र (≤ 20 MB) पढ़ता है और प्रति-ग्राहक प्राथमिकता कतारें, अगली कार्रवाई तिथियाँ, स्थानीय चीनी वसूली-पत्र `.txt` ड्राफ्ट तथा SHA-256 सत्यापित वसूली-सूची CSV बनाने के लिए कॉन्फ़िगर करने योग्य 3-स्तरीय तगादा सीढ़ी (डिफ़ॉल्ट `7 / 15 / 30` दिन) लागू करता है। सब कुछ बिना नेटवर्क एक्सेस, मॉडल कॉल या आउटबाउंड डिलीवरी के स्थानीय रूप से चलता है।

> **स्थिति सूचना**: वर्तमान में `alpha` है और केवल सार्वजनिक सिंथेटिक फ़िक्स्चर पर सत्यापित है; इसमें कोई ग्राहक डेटा नहीं है और यह कोई उत्पादन, कानूनी या ऑडिट-राय का दावा नहीं करता।

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile <profile> add dsh-ar-collection
```

2. पंजीकरण सत्यापित करें और गोल्डन क्विकस्टार्ट फ़िक्स्चर चलाएँ:

```sh
dsh --profile <profile> --dump-config | grep dsh-ar-collection
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-ar-collection
node samples/quickstart/run.mjs --check
```

3. अपने लेज़र के साथ एजेंट को प्रॉम्प्ट करें:

```text
Generate a 7/15/30-day AR collection plan as of 2026-06-30, draft local Chinese collection letters, and export the collection-list CSV.
```

![dsh-ar-collection quickstart output](docs/assets/quickstart.png)

अनइंस्टॉल करने के लिए `dsh plugin --profile <profile> remove dsh-ar-collection` चलाएँ।

## मुख्य क्षमताएँ

- **तीन-स्तरीय तगादा सीढ़ी और प्राथमिकता निर्धारण**: खुले अतिदेय चालानों को अनुस्मारक, नोटिस और एस्केलेशन स्तरों में वर्गीकृत करता है, और ग्राहकों को स्तर की गंभीरता, वसूली योग्य राशि, अधिकतम अतिदेय दिन और ग्राहक नाम के आधार पर रैंक करता है।
- **स्थानीय चीनी पत्र ड्राफ्ट**: `collection_letters` बिना भेजे `letters/` के अंतर्गत हेडर, एजिंग सारांश, चालान तालिका, भुगतान समय-सीमा और संपर्क प्लेसहोल्डर के साथ `.txt` ड्राफ्ट लिखता है।
- **संरचित वसूली-सूची CSV**: `collection_export` `sha256` सत्यापन और वैकल्पिक निपटाए गए चालान पंक्तियों के साथ निश्चित-स्तंभ CSV (`客户,票号,到期日,金额,阶梯,动作日期`) लिखता है।
- **ग्राहक सीमा फ़िल्टरिंग और CSV संगतता**: प्रति ग्राहक कुल के लिए `min_amount_cents`, RFC 4180 कोटिंग और चीनी हेडर उपनामों का समर्थन करता है।

## यह कैसे काम करता है

![dsh-ar-collection workflow diagram](docs/assets/dsh-ar-collection-flow-v5-light.svg)

`collection_plan` रीड-ओनली CSV और नीति पैरामीटर (`as_of`, `days`, `min_amount_cents`, `include_settled`) को इनजेस्ट कर स्तर सारांश और प्राथमिकता वाले ग्राहक कतारें बनाता है। `collection_letters` `$DSH_HOME/dsh-ar-collection/letters/` में `.txt` ड्राफ्ट लिखता है और `collection_export` `$DSH_HOME/dsh-ar-collection/exports/` में CSV सूची लिखता है।

## कमांड, टूल और UI

| टूल | जोखिम | उद्देश्य |
|---|---|---|
| `collection_plan` | R0 केवल-पठन | प्रति-ग्राहक तगादा स्तर, अगली कार्रवाई तिथियाँ और प्राथमिकता कतार बनाता है |
| `collection_letters` | R1 स्थानीय लेखन | `letters/` में स्थानीय चीनी वसूली-पत्र `.txt` ड्राफ्ट लिखता है (कभी नहीं भेजता) |
| `collection_export` | R1 स्थानीय लेखन | पथ और `sha256` के साथ `exports/` में वसूली-सूची CSV निर्यात करता है |

## कॉन्फ़िगरेशन

किसी Cordis कॉन्फ़िगरेशन कुंजी की आवश्यकता नहीं है; सभी नीति विकल्प टूल तर्कों के माध्यम से पास किए जाते हैं। पूर्ण पैरामीटर तालिका, सीढ़ी नियम, भुगतान समय-सीमा और `DSH_AR_COLLECTION_HOME` के लिए [docs/configuration.md](docs/configuration.md) देखें।

```yaml
- insert:
    - id: dsh-ar-collection
      name: dsh-ar-collection
```

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **कभी आउटबाउंड संदेश नहीं भेजता**: कोई ईमेल, SMS, IM या HTTP एकीकरण नहीं; भेजने से पहले पत्र प्लेसहोल्डर (संपर्क नाम, फ़ोन, अनुपलब्ध ईमेल) को मैन्युअल रूप से भरना और समीक्षा करना आवश्यक है।
- **सीमित स्थानीय I/O**: केवल उपयोगकर्ता द्वारा निर्दिष्ट CSV (≤ 20 MB) पढ़ता है और केवल `$DSH_HOME/dsh-ar-collection/letters/` तथा `exports/` के अंतर्गत लिखता है। स्रोत CSV अछूते रहते हैं।
- **दायरा सीमाएँ**: कोई बहु-मुद्रा FX रूपांतरण, ब्याज/जुर्माना गणना, डूबत ऋण प्रावधान, कानूनी सलाह या सीधे PDF/Excel पार्सिंग नहीं।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1` (शून्य रनटाइम निर्भरताएँ)
- **Peer Dependencies**: `@deepseek-ai/cordis`, `@deepseek-ai/dsh-tools`

## विस्तार और उन्नत उपयोग

`days` में कोई भी 3 सख्ती से बढ़ते धनात्मक पूर्णांक पास करें (उदाहरण के लिए `[3,5,10]` या `[10,20,45]`), परीक्षणों में `DSH_AR_COLLECTION_HOME` से लेखन निर्देशिका ओवरराइड करें, और बंडल किए गए 8-पंक्ति गोल्डन फ़िक्स्चर के विरुद्ध सत्यापन के लिए `pnpm run quickstart` चलाएँ।

## सामान्य प्रश्न

- **क्या वसूली पत्र स्वचालित रूप से ईमेल किए जाएँगे?**
  नहीं। `collection_letters` केवल मैन्युअल समीक्षा के लिए प्लेसहोल्डर के साथ स्थानीय `.txt` ड्राफ्ट लिखता है; इस प्लगइन में कोई नेटवर्क क्षमता नहीं है।
- **क्या `min_amount_cents` अलग-अलग चालानों को फ़िल्टर करता है या ग्राहक के कुल को?**
  यह प्रत्येक ग्राहक की कुल वसूली योग्य राशि के आधार पर फ़िल्टर करता है; सीमा से कम ग्राहकों को छोड़ दिया जाता है और यदि कोई शेष न रहे तो `E_COLLECTION_EMPTY` उत्पन्न होता है।
- **क्या निपटाए गए चालान वसूली प्लान या पत्रों में शामिल होते हैं?**
  डिफ़ॉल्ट रूप से बाहर रखे जाते हैं (`include_settled=false`)। `true` सेट करने पर निपटाए गए खाते प्लान और CSV निर्यात में निपटाए गए चरण के अंतर्गत दिखते हैं, जबकि पत्र केवल वसूली योग्य खातों तक सीमित रहते हैं।

## पारिस्थितिकी तंत्र और अंतर-संचालनीयता

PerryLink स्थानीय वित्त टूलचेन में `dsh-ar-aging`, `dsh-ap-three-way` और `dsh-bankrec` के साथ जुड़ता है। सभी 99 प्लगइन की सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

- स्थानीय सत्यापन: `pnpm run check` (`lint`, `typecheck`, `test` और `gate` चलाता है)
- लाइसेंस: Apache-2.0 ([LICENSE](LICENSE) देखें)

<!-- automd:footer -->
© PerryLink · Apache-2.0 · [GitHub](https://github.com/PerryLink/dsh-ar-collection)
<!-- /automd:footer -->

# Paletler

DSH Web arayüzü için seçilebilir renk paletleri ekler.

## Nerede?

Ayarlar → **Genel** bölümünde **Palet** satırı. Satır, seçili paletin 66×26
gradyan şeridini ve adını gösterir; tıklanınca seçici açılır.

Seçicide arama kutusu, **Varsayılana dön** düğmesi ve üç sekme vardır:
**Temel** (6), **Gökyüzü** (10), **Doku** (20). Arama yazılınca sekmeler gizlenir
ve tüm gruplardan eşleşenler listelenir; eşleşme yoksa boş durum gösterilir.
Esc, arka plana tıklama veya × seçiciyi kapatır; seçim anında uygulanır ve bu
tarayıcının localStorage'ında saklanır.

**Temel**

- Varsayılan (özel katman yok)
- Mor
- Yeşil
- Sıcak (amber)
- Okyanus (mavi)
- Gül (pembe)

**Gökyüzü**

Tek bir günün on hâli; @ercankeskinx'in "Sky Gradient Palettes"
gönderisindeki (https://x.com/ercankeskinx/status/2127653673090359747)
dört renk duraklarından türetildi:

| Palet | Saat | Güneş | Duraklar |
|---|---|---|---|
| Şafak Öncesi | 04:58 | −18° | #0B1026 #1B2350 #3A3F7A #6E5A93 |
| Mavi Saat | 06:12 | −6° | #1E2A5A #3E5A9A #8FA6CF #D7C3D3 |
| İlk Işık | 06:47 | 0° | #4B5E9C #A58CB8 #F2A7A0 #FFD3A5 |
| Sabah Pususu | 08:30 | +18° | #8FB8E0 #BFD6EC #E8EEF3 #F7EFE2 |
| Tam Öğle | 12:04 | +62° | #2D7FD3 #5FA4E8 #A9CFF3 #E9F4FD |
| İkindi Altını | 15:40 | +31° | #6FA3D8 #B9C9D9 #EBD7B1 #F6C58A |
| Altın Saat | 17:55 | +6° | #F2C14E #F29A4A #E8646C #A63D55 |
| Gün Batımı Ateşi | 18:22 | 0° | #2B1B4A #8A2F5E #E8554A #FEB45E |
| Alacakaranlık Moru | 18:48 | −8° | #141B3D #3D2C6B #8C4F8E #E58A86 |
| Gece Yarısı | 23:30 | −52° | #04060F #0A1024 #14213F #22355E |

**Doku (20)**

@heydamir'in "20 textured gradients" gönderisindeki
(https://x.com/heydamir/status/2127852614994075657) kartlar: her kart beş
duraklı dikey bir gradyan ve üzerine binen prosedürel bir doku. Doku efekti
arayüze uygulanmaz; kartın rengi legend'daki beş hex durağından tema olarak
türetilir.

| Palet | Efekt | Parametre |
|---|---|---|
| Indigo Hour | Hatching | 11 px |
| Cedar Smoke | Flow lines | 12 px |
| Moon Haze | Film grain | 5% lightness |
| Kyoto Dusk | Digits | 16 px |
| Harbor Dawn | Ring halftone | 13 px |
| Moss Light | Engraving | 3 at 9 px |
| Yuzu Grove | Triangle dots | 18 px |
| Aurora Field | LED matrix | 13 px |
| Sage Horizon | Hex dots | 13 px |
| Kelp Forest | Fluted glass | 14 px |
| Low Tide | Wave lines | 14 px |
| Fuji Morning | Contour bands | 5.5% lightness |
| Snow Country | ASCII | .:-=+*#%@ |
| Lantern Dusk | Braille | 7 px |
| Tottori Dunes | Mezzotint | 4 px |
| Autumn Ridge | Diamond dots | 13 px |
| Persimmon Haze | Bayer dither | 8x8 at 5 px |
| Plum Ember | Pixel dither | 10 px |
| Shrine Gate | CRT scanlines | 18 px |
| Red Horizon | Halftone | 14 px at 45° |

Duraklar (kart sırasıyla, %0 → %100):

```
01 Indigo Hour — #23284E #403C6E #826897 #DCA29E #F4C99E
02 Cedar Smoke — #1E1A17 #3A312A #685C50 #A09486 #CEC6B9
03 Moon Haze — #3A404E #A19E99 #E1D8C7 #747883 #222836
04 Kyoto Dusk — #0B1634 #1E3C6E #8294A8 #EBAE7F #E76C28
05 Harbor Dawn — #0F1A30 #253952 #61687B #B18886 #D9AB9E
06 Moss Light — #DFE3D4 #A7B79C #5E765E #223225 #080D09
07 Yuzu Grove — #F3EFD2 #E8DEA1 #CEC76F #99A455 #5C6E3C
08 Aurora Field — #89AEDB #9AC79E #487F48 #0F271A #060807
09 Sage Horizon — #0E1A32 #2B4872 #7CA0C4 #9DBB87 #6F9558
10 Kelp Forest — #08130F #15342F #52664D #A5A46E #E3D7A3
11 Low Tide — #C9D5C7 #87B1AD #3D767D #173D4A #091A24
12 Fuji Morning — #F4EAE1 #ECC8B8 #C0B6BE #7A89A8 #3E4F7A
13 Snow Country — #D6D9DE #C6CDD5 #9BA2AC #595F6B #252932
14 Lantern Dusk — #28334F #656379 #C1AC99 #BEA6A4 #8F939E
15 Tottori Dunes — #1A2B49 #486285 #B2B4AF #CDA371 #A8733F
16 Autumn Ridge — #24150E #5D2E1C #A45630 #D38D5C #EAC18D
17 Persimmon Haze — #C3CCD3 #D3BFB8 #E0A690 #E28157 #D55530
18 Plum Ember — #290E15 #8F302A #BC866C #8CBBC3 #D9D3DD
19 Shrine Gate — #10121E #2D1827 #7C2D32 #C57B72 #E2D3CE
20 Red Horizon — #0B0B0B #7A2721 #D7585F #EEB0BD #C2C7CD
```

## Nasıl çalışır?

Seçilen palet `ctx.theme.overrideTokens` ile `--dsw-alias-*` katmanı olarak
uygulanır. Yüzey, kenarlık, marka vurgusu, metin ve kenar çubuğu renkleri
palete göre değişir; durum renkleri (hata/başarı/uyarı) anlamlarını korumak için
değiştirilmez. Seçim tarayıcıda (`localStorage`) saklanır.

Gökyüzü paletlerinde karedeki dört durak elle yorumlanır: koyu tema o saatin
gece, açık tema gündüz hâlidir.

Doku paletlerinde token seti çalışma anında `deriveTheme()` ile türetilir:

- Duraklar parlaklığa göre sıralanır; koyu uç `lo`, ikinci koyu uç `lo2`,
  açık uç `hi` olur.
- Koyu tema yüzeyleri `lo`'dan karartılarak (`shade(lo, 0.62)`), katmanlar
  `lo2` ile %28/%36/%46 karıştırılarak üretilir; kenarlıklar `lo2`'nin
  karartılmış hâlidir.
- Açık tema yüzeyleri `hi`'den beyaza çekilerek (%80/%70/%62/%44) üretilir,
  kenarlıklar orta duraktan yumuşatılır.
- Marka rengi en doygun duraktır; koyu temada en az 0.40, açık temada en çok
  0.15 parlaklığa oturana dek beyaza/siyaha karıştırılır.
- Metin: koyu temada #F1F3F8, açık temada #14161C ile `lo` karışımı; ikincil
  metin yüzeye doğru %52/%36 çekilir.

## Kontrast

Stub testte ölçülen aralıklar: gövde metni 10.6–18.6:1, ikincil metin
4.5–6.4:1, marka vurgusu 5.4–14.0:1 (WCAG AA: gövde 4.5, ikincil 4.5).

## Doğrulama

Sahte DSH bağlamıyla birim testi (`node textures/plugin-test.mjs`): 36 düğme
(6 temel + 10 gökyüzü + 20 doku), "Varsayılan" için token yazılmaması, her
dokunun 10 token'ı geçerli hex çifti üretmesi, localStorage kalıcılığı geçti.
Önizleme: `C:\Users\Arif Kemal\Projects\denemeler\textures\preview-doku.png`;
stops/orijinal karşılaştırması: `textures\verify.png`.

## Kaldırma

Eklentiler → Paletler → devre dışı bırak. Özel katman kalkar, varsayılan
palet geri gelir.

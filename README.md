# dsh-palettes

DeepSeek Harness Web arayüzü için seçilebilir renk paletleri: 6 temel, 10 gökyüzü ve 20 dokulu gradyan teması. Ayarlar → Genel → Palet satırından seçilir.

## Kurulum

DSH'de **Plugins → Discover → Add index source** ile şu adresi ekleyin:

```
https://raw.githubusercontent.com/ArifKemal/dsh-palettes/main/index.json
```

Sonra **dsh-palettes** kartından kurun. Eklenti `plugin/` altındadır; DSH bundle sözleşmesini (`dsh.bundle.patch`) taşır.

## Yapı

- `plugin/client.js` — Web arayüzü: ayar satırı, modal seçici, 36 palet ve token türetimi.
- `plugin/index.js` — Host yarısı (boş; renkler tarayıcıda uygulanır).
- `plugin/cordis.patch.yml` — bundle kaydı.
- `index.json` — DSH plugin market indeksi (format 1).

## Lisans

MIT

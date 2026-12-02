/**
 * dsh-palettes — Ayarlar → Genel bölümüne bir "Palet" satırı ekler.
 * Seçilen palet `ctx.theme.overrideTokens` ile alias token katmanı olarak
 * uygulanır; seçim tarayıcıda (localStorage) saklanır.
 *
 * "Gökyüzü" paletleri @ercankeskinx'in "Sky Gradient Palettes" gönderisindeki
 * on gökyüzü karesinden, "Doku" paletleri @heydamir'in "20 textured
 * gradients" gönderisindeki yirmi karttan türetildi. Sky kartları saat ve
 * güneş açısıyla dört durak, doku kartları beş durak ve bir efekt verir;
 * burada o duraklar yüzey, kenarlık ve vurgu tokenlarına dönüştürülür.
 */
window.__ModuleLoader__.load({
  id: 'dsh-palettes',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const STORAGE_KEY = 'dsh.palettes.selected'

    const token = (dark, light) => ({ dark, light })

    // Her palet: yüzeyler + kenarlıklar + marka + metin + kenar çubuğu.
    // Durum renkleri (hata/başarı/uyarı) bilinçli olarak değiştirilmez.
    function tokens(dark, light) {
      return {
        '--dsw-alias-bg-base': token(dark.bg, light.bg),
        '--dsw-alias-bg-layer-1': token(dark.layer1, light.layer1),
        '--dsw-alias-bg-layer-2': token(dark.layer2, light.layer2),
        '--dsw-alias-bg-overlay': token(dark.overlay, light.overlay),
        '--dsw-alias-border-l1': token(dark.border1, light.border1),
        '--dsw-alias-border-l2': token(dark.border2, light.border2),
        '--dsw-alias-brand-primary': token(dark.brand, light.brand),
        '--dsw-alias-label-primary': token(dark.label, light.label),
        '--dsw-alias-label-secondary': token(dark.label2, light.label2),
        '--dsw-specific-sidebar-fill': token(dark.sidebar, light.sidebar),
      }
    }


    // --- Renk yardımcıları ------------------------------------------------
    // Doku paletleri, karta kazınmış gradient duraklarından türetilir; bu
    // yardımcılar beş durağı arayüz tokenlarına çeviren köprüyü kurar.
    const hexToRgb = (hex) => {
      const h = hex.replace('#', '')
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
    }
    const rgbToHex = (rgb) => '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase()
    const mix = (a, b, t) => {
      const A = hexToRgb(a), B = hexToRgb(b)
      return rgbToHex(A.map((v, i) => v + (B[i] - v) * t))
    }
    const lum = (hex) => {
      const [r, g, b] = hexToRgb(hex).map((v) => {
        const c = v / 255
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const chroma = (hex) => {
      const [r, g, b] = hexToRgb(hex)
      return (Math.max(r, g, b) - Math.min(r, g, b)) / 255
    }
    const fitBrand = (hex, mode) => {
      let out = hex
      for (let i = 0; i < 14; i += 1) {
        const ok = mode === 'dark' ? lum(out) >= 0.40 : lum(out) <= 0.15
        if (ok) break
        out = mix(out, mode === 'dark' ? '#FFFFFF' : '#000000', 0.12)
      }
      return out
    }
    // Durakları gece/gündüz token setine çevirir: koyu uçtan yüzeyler, açık
    // uçtan kart yüzeyleri, en doygun duraktan marka rengi.
    function deriveTheme(stops) {
      const sorted = stops.slice().sort((a, b) => lum(a) - lum(b))
      const lo = sorted[0], lo2 = sorted[1], mid = sorted[2], hi = sorted[sorted.length - 1]
      const accent = stops.reduce((best, c) => (chroma(c) > chroma(best) ? c : best), stops[0])
      const shade = (hex, t) => mix(hex, '#000000', t)
      const tint = (hex, t) => mix(hex, '#FFFFFF', t)
      return {
        dark: {
          bg: shade(lo, 0.62),
          layer1: mix(shade(lo, 0.62), lo2, 0.28),
          layer2: mix(shade(lo, 0.62), lo2, 0.46),
          overlay: mix(shade(lo, 0.62), lo2, 0.36),
          border1: mix(lo2, '#000000', 0.32),
          border2: mix(lo2, '#000000', 0.08),
          brand: fitBrand(accent, 'dark'),
          label: '#F1F3F8',
          label2: mix('#F1F3F8', lo, 0.52),
          sidebar: shade(lo, 0.78),
        },
        light: {
          bg: tint(hi, 0.80),
          layer1: tint(hi, 0.62),
          layer2: tint(hi, 0.44),
          overlay: tint(hi, 0.70),
          border1: tint(mid, 0.60),
          border2: tint(mid, 0.38),
          brand: fitBrand(accent, 'light'),
          label: mix('#14161C', lo, 0.18),
          label2: mix(mix('#14161C', lo, 0.18), tint(hi, 0.80), 0.36),
          sidebar: tint(hi, 0.72),
        },
      }
    }

    const DEFAULT_SWATCH = ['#3b4252', '#6b7c93', '#cbd5e1']

    // --- Gökyüzü serisi --------------------------------------------------
    // stops: karedeki dört renk durağı (0%, 33%, 67%, 100%).
    // dark/light: o karenin gece ve gündüz yorumu için token değerleri.
    const SKY = [
      {
        id: 'astronomical-dawn', name: 'Şafak Öncesi', time: '04:58', sun: '−18°',
        stops: ['#0B1026', '#1B2350', '#3A3F7A', '#6E5A93'],
        dark: { bg: '#0A0C1A', layer1: '#10142A', layer2: '#191E40', overlay: '#12162C', border1: '#262B4E', border2: '#343A63', brand: '#8A96E8', label: '#ECEDF5', label2: '#9A9DBB', sidebar: '#080A16' },
        light: { bg: '#F4F4FB', layer1: '#EAEAF6', layer2: '#E0E1F2', overlay: '#EFF0F8', border1: '#D2D3EA', border2: '#BEBFDF', brand: '#4C5AA8', label: '#171A2B', label2: '#5B5E74', sidebar: '#EEEFF8' },
      },
      {
        id: 'blue-hour', name: 'Mavi Saat', time: '06:12', sun: '−6°',
        stops: ['#1E2A5A', '#3E5A9A', '#8FA6CF', '#D7C3D3'],
        dark: { bg: '#0A1120', layer1: '#101B2F', layer2: '#17263F', overlay: '#121D33', border1: '#273E5A', border2: '#355272', brand: '#6E93D8', label: '#E9EEF7', label2: '#94A6C0', sidebar: '#080E1B' },
        light: { bg: '#F2F6FA', layer1: '#E7EEF6', layer2: '#DCE7F2', overlay: '#EDF3F8', border1: '#CCDCEC', border2: '#B6CBE1', brand: '#2F5AA0', label: '#16202E', label2: '#586676', sidebar: '#ECF2F8' },
      },
      {
        id: 'first-light', name: 'İlk Işık', time: '06:47', sun: '+0°',
        stops: ['#4B5E9C', '#A58CB8', '#F2A7A0', '#FFD3A5'],
        dark: { bg: '#150F18', layer1: '#1F1622', layer2: '#2D1F30', overlay: '#211724', border1: '#3E2C40', border2: '#533A54', brand: '#F2A7A0', label: '#F5ECEF', label2: '#C0A9B3', sidebar: '#120D15' },
        light: { bg: '#FBF4F3', layer1: '#F6E7E5', layer2: '#F1DBD8', overlay: '#F9EEEC', border1: '#E7CCCA', border2: '#DBB6B3', brand: '#C2415E', label: '#1B1720', label2: '#6A5B62', sidebar: '#F8EEED' },
      },
      {
        id: 'morning-haze', name: 'Sabah Pususu', time: '08:30', sun: '+18°',
        stops: ['#8FB8E0', '#BFD6EC', '#E8EEF3', '#F7EFE2'],
        dark: { bg: '#0D1319', layer1: '#131C24', layer2: '#1A2630', overlay: '#151F27', border1: '#263642', border2: '#33495A', brand: '#9CC4E8', label: '#EAF0F5', label2: '#9AAEBD', sidebar: '#0B1015' },
        light: { bg: '#F5F8FA', layer1: '#EBF0F5', layer2: '#E1E9F0', overlay: '#F0F4F7', border1: '#D3DEE8', border2: '#BFD0DE', brand: '#2E6EA6', label: '#17212B', label2: '#5A6873', sidebar: '#EFF4F7' },
      },
      {
        id: 'high-noon', name: 'Tam Öğle', time: '12:04', sun: '+62°',
        stops: ['#2D7FD3', '#5FA4E8', '#A9CFF3', '#E9F4FD'],
        dark: { bg: '#081626', layer1: '#0F2135', layer2: '#172D45', overlay: '#11243A', border1: '#254561', border2: '#336079', brand: '#5AAEF0', label: '#E9F2FA', label2: '#93AFC5', sidebar: '#07121F' },
        light: { bg: '#F1F7FD', layer1: '#E4F0FB', layer2: '#D7E8F8', overlay: '#ECF4FC', border1: '#C6DFF2', border2: '#AED1EC', brand: '#1565C0', label: '#10202F', label2: '#54677A', sidebar: '#EBF4FC' },
      },
      {
        id: 'afternoon-gold', name: 'İkindi Altını', time: '15:40', sun: '+31°',
        stops: ['#6FA3D8', '#B9C9D9', '#EBD7B1', '#F6C58A'],
        dark: { bg: '#101820', layer1: '#17222C', layer2: '#2B2A26', overlay: '#182530', border1: '#2E3D47', border2: '#4A4636', brand: '#E8B468', label: '#EDF2F6', label2: '#9FADB9', sidebar: '#0D141A' },
        light: { bg: '#FBF8F2', layer1: '#F6F0E5', layer2: '#F1E9DA', overlay: '#F8F4EB', border1: '#E8DCC6', border2: '#DCCBAB', brand: '#8F5A0E', label: '#221E18', label2: '#6B6157', sidebar: '#F8F4EC' },
      },
      {
        id: 'golden-hour', name: 'Altın Saat', time: '17:55', sun: '+6°',
        stops: ['#F2C14E', '#F29A4A', '#E8646C', '#A63D55'],
        dark: { bg: '#171208', layer1: '#211A0C', layer2: '#2C2311', overlay: '#241C0E', border1: '#453720', border2: '#5C4A2B', brand: '#F2A24E', label: '#F7F0E2', label2: '#C3B393', sidebar: '#141006' },
        light: { bg: '#FDF5EC', layer1: '#FAE9D6', layer2: '#F6DDC2', overlay: '#FBEFE1', border1: '#EFD3B3', border2: '#E4C096', brand: '#B23A16', label: '#2A2114', label2: '#75674F', sidebar: '#FBF1E5' },
      },
      {
        id: 'sunset-fire', name: 'Gün Batımı Ateşi', time: '18:22', sun: '+0°',
        stops: ['#2B1B4A', '#8A2F5E', '#E8554A', '#FEB45E'],
        dark: { bg: '#120B1D', layer1: '#1A1129', layer2: '#281A3F', overlay: '#1C122C', border1: '#3A274F', border2: '#4E3566', brand: '#F4805E', label: '#F4EDF5', label2: '#BBA9C4', sidebar: '#0F0918' },
        light: { bg: '#FBF3F2', layer1: '#F7E6E5', layer2: '#F3D9D7', overlay: '#F9EDEC', border1: '#EAC9C6', border2: '#DFB3AF', brand: '#C2331F', label: '#1E1728', label2: '#6E5C6B', sidebar: '#F9EFEE' },
      },
      {
        id: 'dusk-violet', name: 'Alacakaranlık Moru', time: '18:48', sun: '−8°',
        stops: ['#141B3D', '#3D2C6B', '#8C4F8E', '#E58A86'],
        dark: { bg: '#110D1E', layer1: '#19122B', layer2: '#271D40', overlay: '#1B142F', border1: '#352850', border2: '#483766', brand: '#C089C4', label: '#F0EBF5', label2: '#B5A6C3', sidebar: '#0E0A19' },
        light: { bg: '#F9F3FA', layer1: '#F3E8F5', layer2: '#EDDDF0', overlay: '#F6EEF8', border1: '#E2CDE6', border2: '#D5B8DA', brand: '#7B3F86', label: '#1B1626', label2: '#655A72', sidebar: '#F7EEF9' },
      },
      {
        id: 'midnight', name: 'Gece Yarısı', time: '23:30', sun: '−52°',
        stops: ['#04060F', '#0A1024', '#14213F', '#22355E'],
        dark: { bg: '#05070F', layer1: '#0A0E1C', layer2: '#141D36', overlay: '#0B1020', border1: '#1D2740', border2: '#2A3858', brand: '#6C8CCB', label: '#E6EAF2', label2: '#8E9BB2', sidebar: '#04060C' },
        light: { bg: '#EFF1F6', layer1: '#E3E7EF', layer2: '#D8DEE9', overlay: '#E9EDF3', border1: '#C6CEDD', border2: '#B0BCCF', brand: '#2B4C86', label: '#0E1320', label2: '#4D586B', sidebar: '#E8ECF2' },
      },
    ]

    // --- Doku serisi ----------------------------------------------------
    // @heydamir'in "20 textured gradients" kartları: her kart beş duraklı bir
    // dikey gradient ve üzerine binen prosedürel bir doku (hatching, ASCII,
    // Bayer dither...). Burada dokunun kendisi değil, kartın rengini taşıyan
    // yüzeyler tema olarak türetilir; durak hex'leri kartın legend'ından.
    const TEXTURE = [
      {
        id: 'indigo-hour', n: 1, name: 'Indigo Hour', effect: 'Hatching', param: '11 px',
        stops: ['#23284E', '#403C6E', '#826897', '#DCA29E', '#F4C99E'],
      },
      {
        id: 'cedar-smoke', n: 2, name: 'Cedar Smoke', effect: 'Flow lines', param: '12 px',
        stops: ['#1E1A17', '#3A312A', '#685C50', '#A09486', '#CEC6B9'],
      },
      {
        id: 'moon-haze', n: 3, name: 'Moon Haze', effect: 'Film grain', param: '5% lightness',
        stops: ['#3A404E', '#A19E99', '#E1D8C7', '#747883', '#222836'],
      },
      {
        id: 'kyoto-dusk', n: 4, name: 'Kyoto Dusk', effect: 'Digits', param: '16 px',
        stops: ['#0B1634', '#1E3C6E', '#8294A8', '#EBAE7F', '#E76C28'],
      },
      {
        id: 'harbor-dawn', n: 5, name: 'Harbor Dawn', effect: 'Ring halftone', param: '13 px',
        stops: ['#0F1A30', '#253952', '#61687B', '#B18886', '#D9AB9E'],
      },
      {
        id: 'moss-light', n: 6, name: 'Moss Light', effect: 'Engraving', param: '3 at 9 px',
        stops: ['#DFE3D4', '#A7B79C', '#5E765E', '#223225', '#080D09'],
      },
      {
        id: 'yuzu-grove', n: 7, name: 'Yuzu Grove', effect: 'Triangle dots', param: '18 px',
        stops: ['#F3EFD2', '#E8DEA1', '#CEC76F', '#99A455', '#5C6E3C'],
      },
      {
        id: 'aurora-field', n: 8, name: 'Aurora Field', effect: 'LED matrix', param: '13 px',
        stops: ['#89AEDB', '#9AC79E', '#487F48', '#0F271A', '#060807'],
      },
      {
        id: 'sage-horizon', n: 9, name: 'Sage Horizon', effect: 'Hex dots', param: '13 px',
        stops: ['#0E1A32', '#2B4872', '#7CA0C4', '#9DBB87', '#6F9558'],
      },
      {
        id: 'kelp-forest', n: 10, name: 'Kelp Forest', effect: 'Fluted glass', param: '14 px',
        stops: ['#08130F', '#15342F', '#52664D', '#A5A46E', '#E3D7A3'],
      },
      {
        id: 'low-tide', n: 11, name: 'Low Tide', effect: 'Wave lines', param: '14 px',
        stops: ['#C9D5C7', '#87B1AD', '#3D767D', '#173D4A', '#091A24'],
      },
      {
        id: 'fuji-morning', n: 12, name: 'Fuji Morning', effect: 'Contour bands', param: '5.5% lightness',
        stops: ['#F4EAE1', '#ECC8B8', '#C0B6BE', '#7A89A8', '#3E4F7A'],
      },
      {
        id: 'snow-country', n: 13, name: 'Snow Country', effect: 'ASCII', param: '.:-=+*#%@',
        stops: ['#D6D9DE', '#C6CDD5', '#9BA2AC', '#595F6B', '#252932'],
      },
      {
        id: 'lantern-dusk', n: 14, name: 'Lantern Dusk', effect: 'Braille', param: '7 px',
        stops: ['#28334F', '#656379', '#C1AC99', '#BEA6A4', '#8F939E'],
      },
      {
        id: 'tottori-dunes', n: 15, name: 'Tottori Dunes', effect: 'Mezzotint', param: '4 px',
        stops: ['#1A2B49', '#486285', '#B2B4AF', '#CDA371', '#A8733F'],
      },
      {
        id: 'autumn-ridge', n: 16, name: 'Autumn Ridge', effect: 'Diamond dots', param: '13 px',
        stops: ['#24150E', '#5D2E1C', '#A45630', '#D38D5C', '#EAC18D'],
      },
      {
        id: 'persimmon-haze', n: 17, name: 'Persimmon Haze', effect: 'Bayer dither', param: '8x8 at 5 px',
        stops: ['#C3CCD3', '#D3BFB8', '#E0A690', '#E28157', '#D55530'],
      },
      {
        id: 'plum-ember', n: 18, name: 'Plum Ember', effect: 'Pixel dither', param: '10 px',
        stops: ['#290E15', '#8F302A', '#BC866C', '#8CBBC3', '#D9D3DD'],
      },
      {
        id: 'shrine-gate', n: 19, name: 'Shrine Gate', effect: 'CRT scanlines', param: '18 px',
        stops: ['#10121E', '#2D1827', '#7C2D32', '#C57B72', '#E2D3CE'],
      },
      {
        id: 'red-horizon', n: 20, name: 'Red Horizon', effect: 'Halftone', param: '14 px at 45°',
        stops: ['#0B0B0B', '#7A2721', '#D7585F', '#EEB0BD', '#C2C7CD'],
      },
    ]

    const BASE = [
      { id: 'default', name: 'Varsayılan', group: 'base', swatch: DEFAULT_SWATCH, tokens: null },
      {
        id: 'violet', name: 'Mor', group: 'base', swatch: ['#12101A', '#A78BFA', '#221C33'],
        tokens: tokens(
          { bg: '#12101A', layer1: '#1A1627', layer2: '#221C33', overlay: '#1E1930', border1: '#2E2742', border2: '#3C3355', brand: '#A78BFA', label: '#EDE9FE', label2: '#A9A3C4', sidebar: '#15121F' },
          { bg: '#FAF7FF', layer1: '#F3EEFF', layer2: '#ECE5FD', overlay: '#F7F2FF', border1: '#DCD1F5', border2: '#C8B8EC', brand: '#7C3AED', label: '#251B38', label2: '#6B5B85', sidebar: '#F6F0FF' },
        ),
      },
      {
        id: 'emerald', name: 'Yeşil', group: 'base', swatch: ['#0C1512', '#34D399', '#172A22'],
        tokens: tokens(
          { bg: '#0C1512', layer1: '#12201A', layer2: '#172A22', overlay: '#14231B', border1: '#244033', border2: '#2F5542', brand: '#34D399', label: '#E8FFF5', label2: '#9CC3B1', sidebar: '#0E1915' },
          { bg: '#F4FBF7', layer1: '#E9F7EF', layer2: '#DDF2E6', overlay: '#F1FAF4', border1: '#CBE7D6', border2: '#AFD8C0', brand: '#059669', label: '#132A1F', label2: '#4F7261', sidebar: '#EFF8F2' },
        ),
      },
      {
        id: 'amber', name: 'Sıcak', group: 'base', swatch: ['#17120D', '#FBBF24', '#2B2217'],
        tokens: tokens(
          { bg: '#17120D', layer1: '#211A12', layer2: '#2B2217', overlay: '#241C13', border1: '#3E3122', border2: '#54432E', brand: '#FBBF24', label: '#FFF7E6', label2: '#C7B08C', sidebar: '#1A140F' },
          { bg: '#FFFAF0', layer1: '#FFF3DC', layer2: '#FBE9C9', overlay: '#FFF7E8', border1: '#EDD9B4', border2: '#E0C594', brand: '#B45309', label: '#2C2110', label2: '#7A6547', sidebar: '#FDF4E3' },
        ),
      },
      {
        id: 'ocean', name: 'Okyanus', group: 'base', swatch: ['#0A1218', '#38BDF8', '#142431'],
        tokens: tokens(
          { bg: '#0A1218', layer1: '#0F1B24', layer2: '#142431', overlay: '#11202B', border1: '#21384A', border2: '#2C4A60', brand: '#38BDF8', label: '#E6F6FF', label2: '#9BB8C9', sidebar: '#0B151D' },
          { bg: '#F3FAFF', layer1: '#E6F4FD', layer2: '#D9EDFA', overlay: '#EFF8FE', border1: '#C4DFF0', border2: '#A9CEE5', brand: '#0284C7', label: '#0E2533', label2: '#4E6E80', sidebar: '#EDF7FE' },
        ),
      },
      {
        id: 'rose', name: 'Gül', group: 'base', swatch: ['#180F14', '#F472B6', '#2D1C26'],
        tokens: tokens(
          { bg: '#180F14', layer1: '#22151C', layer2: '#2D1C26', overlay: '#261720', border1: '#442B38', border2: '#5A384A', brand: '#F472B6', label: '#FFE9F3', label2: '#C9A3B4', sidebar: '#1C1117' },
          { bg: '#FFF6FA', layer1: '#FDEBF3', layer2: '#FADFEC', overlay: '#FFF2F7', border1: '#F0CCDD', border2: '#E4B3CB', brand: '#DB2777', label: '#33121F', label2: '#7D5265', sidebar: '#FDF0F5' },
        ),
      },
    ]

    const PALETTES = BASE
      .concat(SKY.map((sky) => ({
        id: sky.id,
        name: sky.name,
        group: 'sky',
        swatch: sky.stops,
        meta: sky.time + ' · Güneş ' + sky.sun,
        tokens: tokens(sky.dark, sky.light),
      })))
      .concat(TEXTURE.map((tex) => {
        const theme = deriveTheme(tex.stops)
        return {
          id: 'doku-' + tex.id,
          name: tex.name,
          group: 'texture',
          swatch: tex.stops,
          meta: String(tex.n).padStart(2, '0') + ' · ' + tex.effect + ' · ' + tex.param,
          tokens: tokens(theme.dark, theme.light),
        }
      }))


    const GROUPS = [
      { id: 'base', label: 'Temel' },
      { id: 'sky', label: 'Gökyüzü' },
      { id: 'texture', label: 'Doku' },
    ]
    const GROUP_LABEL = { base: 'Temel', sky: 'Gökyüzü', texture: 'Doku' }
    const gradient = (stops) => 'linear-gradient(90deg, ' + stops.join(', ') + ')'

    // Ayar satırı ve seçici diyaloğu için stil sayfası; bileşen içi inline
    // stiller yerine tek bir katman kullanılır ki hover/focus durumları ve
    // ızgara düzeni tema değişkenleriyle birlikte çalışsın.
    const CSS = `
.dsh-pal-row{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:16px 0;border-bottom:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-primary);font-size:14px;line-height:20px}
.dsh-pal-copy{min-width:0}
.dsh-pal-title{font-weight:500}
.dsh-pal-desc{margin-top:2px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}
.dsh-pal-trigger{display:flex;align-items:center;gap:10px;flex:none;height:36px;padding:0 10px 0 6px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;cursor:pointer;transition:background .12s ease,border-color .12s ease}
.dsh-pal-trigger:hover{background:var(--dsw-alias-bg-layer-1);border-color:var(--dsw-alias-border-l2)}
.dsh-pal-trigger[aria-expanded="true"]{border-color:var(--dsw-alias-brand-primary)}
.dsh-pal-strip{display:flex;width:66px;height:26px;border-radius:6px;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12);flex:none}
.dsh-pal-strip span{flex:1}
.dsh-pal-trigger-name{max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsh-pal-chevron{width:7px;height:7px;margin:0 2px 3px 0;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(45deg);opacity:.5}
.dsh-pal-backdrop{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(8,10,16,.52);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)}
.dsh-pal-dialog{display:flex;flex-direction:column;width:min(920px,100%);max-height:min(780px,calc(100vh - 48px));overflow:hidden;border:1px solid var(--dsw-alias-border-l2);border-radius:14px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);box-shadow:0 24px 72px rgba(0,0,0,.45)}
.dsh-pal-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:18px 20px 12px}
.dsh-pal-head-title{font-size:15px;font-weight:600;line-height:22px}
.dsh-pal-head-sub{margin-top:2px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}
.dsh-pal-close{display:grid;place-items:center;width:28px;height:28px;flex:none;border:0;border-radius:7px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:20px;line-height:1;cursor:pointer}
.dsh-pal-close:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.dsh-pal-tools{display:flex;align-items:center;gap:10px;padding:0 20px 12px}
.dsh-pal-search{flex:1;height:34px;padding:0 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;outline:none}
.dsh-pal-search::placeholder{color:var(--dsw-alias-label-secondary);opacity:.85}
.dsh-pal-search:focus{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 1px var(--dsw-alias-brand-primary)}
.dsh-pal-reset{height:34px;padding:0 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12.5px;cursor:pointer;white-space:nowrap}
.dsh-pal-reset:hover{border-color:var(--dsw-alias-border-l2);color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-2)}
.dsh-pal-tabs{display:flex;gap:4px;padding:0 20px;border-bottom:1px solid var(--dsw-alias-border-l2)}
.dsh-pal-tab{display:flex;align-items:center;gap:6px;margin-bottom:-1px;padding:8px 10px;border:0;border-bottom:2px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;cursor:pointer}
.dsh-pal-tab:hover{color:var(--dsw-alias-label-primary)}
.dsh-pal-tab.is-active{border-bottom-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary);font-weight:500}
.dsh-pal-count{font-size:11px;color:var(--dsw-alias-label-secondary);font-weight:400}
.dsh-pal-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(154px,1fr));gap:10px;flex:1;min-height:0;overflow-y:auto;padding:16px 20px 18px}
.dsh-pal-card{position:relative;display:flex;flex-direction:column;min-width:0;padding:8px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;text-align:left;cursor:pointer;transition:background .12s ease,border-color .12s ease}
.dsh-pal-card:hover{background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-border-l2)}
.dsh-pal-card.is-selected{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2);box-shadow:inset 0 0 0 1px var(--dsw-alias-brand-primary)}
.dsh-pal-card-art{display:block;height:54px;border-radius:7px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.10)}
.dsh-pal-card-name{margin-top:8px;font-size:12.5px;line-height:16px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsh-pal-card-meta{margin-top:2px;color:var(--dsw-alias-label-secondary);font-size:11px;line-height:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsh-pal-card-check{position:absolute;top:14px;right:14px;display:grid;place-items:center;width:18px;height:18px;border-radius:50%;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-brand-primary);font-size:11px;line-height:1;box-shadow:0 0 0 2px var(--dsw-alias-bg-layer-1)}
.dsh-pal-empty{grid-column:1/-1;padding:32px 0;color:var(--dsw-alias-label-secondary);font-size:13px;text-align:center}
.dsh-pal-foot{padding:10px 20px 14px;border-top:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary);font-size:11.5px;line-height:17px}
.dsh-pal-backdrop :focus-visible,.dsh-pal-row :focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
@media (max-width:640px){.dsh-pal-backdrop{padding:12px}.dsh-pal-trigger-name{display:none}.dsh-pal-grid{grid-template-columns:repeat(auto-fill,minmax(128px,1fr))}}
`

    function installStyles() {
      if (typeof document === 'undefined') return
      const id = 'dsh-palettes-styles'
      let el = document.getElementById(id)
      if (!el) {
        el = document.createElement('style')
        el.id = id
        el.setAttribute('data-plugin-css', 'dsh-palettes')
        document.head.appendChild(el)
      }
      if (el.textContent !== CSS) el.textContent = CSS
    }

    function apply(ctx) {
      installStyles()
      let dispose = null

      const applyPalette = (id) => {
        if (dispose) {
          dispose()
          dispose = null
        }
        const palette = PALETTES.find(item => item.id === id)
        if (palette && palette.tokens) {
          dispose = ctx.theme.overrideTokens('dsh-palettes', palette.tokens)
        }
        try {
          localStorage.setItem(STORAGE_KEY, palette ? palette.id : 'default')
        } catch (error) {
          // Depolama kapalıysa seçim yalnız bu oturumda kalır.
        }
      }

      const loadSelected = () => {
        try {
          const saved = localStorage.getItem(STORAGE_KEY) || 'default'
          return PALETTES.some(item => item.id === saved) ? saved : 'default'
        } catch (error) {
          return 'default'
        }
      }

      applyPalette(loadSelected())
      ctx.effect(() => () => {
        if (dispose) {
          dispose()
          dispose = null
        }
      }, 'dsh-palettes: token katmanı')

      const PaletteCard = ({ palette, selected, onChoose, showGroup }) => h('button', {
        key: palette.id,
        type: 'button',
        className: 'dsh-pal-card' + (selected === palette.id ? ' is-selected' : ''),
        title: palette.meta || palette.name,
        'aria-pressed': selected === palette.id,
        onClick: () => onChoose(palette.id),
      },
        h('span', {
          className: 'dsh-pal-card-art',
          'aria-hidden': 'true',
          style: { background: gradient(palette.swatch) },
        }),
        h('span', { className: 'dsh-pal-card-name' }, palette.name),
        palette.meta
          ? h('span', { className: 'dsh-pal-card-meta' }, palette.meta)
          : showGroup
            ? h('span', { className: 'dsh-pal-card-meta' }, GROUP_LABEL[palette.group])
            : null,
        selected === palette.id
          ? h('span', { className: 'dsh-pal-card-check', 'aria-hidden': 'true' }, '✓')
          : null,
      )

      const PalettePicker = ({ selected, onChoose, onClose, initialGroup }) => {
        const [tab, setTab] = React.useState(initialGroup || 'base')
        const [query, setQuery] = React.useState('')

        React.useEffect(() => {
          const onKey = (event) => {
            if (event.key === 'Escape') onClose()
          }
          window.addEventListener('keydown', onKey)
          const previous = typeof document !== 'undefined' ? document.body.style.overflow : ''
          if (typeof document !== 'undefined') document.body.style.overflow = 'hidden'
          return () => {
            window.removeEventListener('keydown', onKey)
            if (typeof document !== 'undefined') document.body.style.overflow = previous
          }
        }, [])

        const needle = query.trim().toLowerCase()
        const matches = needle
          ? PALETTES.filter((palette) => (
            palette.name + ' ' + (palette.meta || '') + ' ' + GROUP_LABEL[palette.group]
          ).toLowerCase().includes(needle))
          : PALETTES.filter((palette) => palette.group === tab)

        return h('div', {
          className: 'dsh-pal-backdrop',
          onMouseDown: (event) => { if (event.target === event.currentTarget) onClose() },
        },
          h('div', {
            className: 'dsh-pal-dialog',
            role: 'dialog',
            'aria-modal': 'true',
            'aria-label': 'Palet seç',
          },
            h('div', { className: 'dsh-pal-head' },
              h('div', null,
                h('div', { className: 'dsh-pal-head-title' }, 'Palet seç'),
                h('div', { className: 'dsh-pal-head-sub' }, 'Arayüz renkleri seçimle birlikte anında değişir.'),
              ),
              h('button', {
                type: 'button',
                className: 'dsh-pal-close',
                'aria-label': 'Kapat',
                onClick: onClose,
              }, '×'),
            ),
            h('div', { className: 'dsh-pal-tools' },
              h('input', {
                className: 'dsh-pal-search',
                type: 'search',
                value: query,
                placeholder: 'Palet ara…',
                'aria-label': 'Palet ara',
                autoFocus: true,
                onChange: (event) => setQuery(event.target.value),
              }),
              h('button', {
                type: 'button',
                className: 'dsh-pal-reset',
                onClick: () => onChoose('default'),
              }, 'Varsayılana dön'),
            ),
            needle ? null : h('div', { className: 'dsh-pal-tabs', role: 'tablist' },
              GROUPS.map((group) => h('button', {
                key: group.id,
                type: 'button',
                role: 'tab',
                'aria-selected': tab === group.id,
                className: 'dsh-pal-tab' + (tab === group.id ? ' is-active' : ''),
                onClick: () => setTab(group.id),
              },
                group.label,
                h('span', { className: 'dsh-pal-count' }, String(PALETTES.filter((palette) => palette.group === group.id).length)),
              )),
            ),
            h('div', { className: 'dsh-pal-grid' },
              matches.length
                ? matches.map((palette) => h(PaletteCard, {
                  key: palette.id,
                  palette,
                  selected,
                  onChoose,
                  showGroup: !!needle,
                }))
                : h('div', { className: 'dsh-pal-empty' }, 'Eşleşen palet yok.'),
            ),
            h('div', { className: 'dsh-pal-foot' },
              'Temel: altı sade palet. Gökyüzü: bir günün on hâli. Doku: yirmi dokulu gradyan. Seçim bu tarayıcıda saklanır.',
            ),
          ),
        )
      }

      const PaletteRow = () => {
        const [selected, setSelected] = React.useState(loadSelected)
        const [open, setOpen] = React.useState(false)
        const current = PALETTES.find((palette) => palette.id === selected) || PALETTES[0]

        const choose = (id) => {
          setSelected(id)
          applyPalette(id)
          setOpen(false)
        }

        return h('div', { className: 'dsh-pal-wrap' },
          h('div', { className: 'dsh-pal-row' },
            h('div', { className: 'dsh-pal-copy' },
              h('div', { className: 'dsh-pal-title' }, 'Palet'),
              h('div', { className: 'dsh-pal-desc' }, 'Arayüz renk teması — temel, gökyüzü ve doku paletleri.'),
            ),
            h('button', {
              type: 'button',
              className: 'dsh-pal-trigger',
              'aria-haspopup': 'dialog',
              'aria-expanded': open,
              'aria-label': 'Palet seç: ' + current.name,
              onClick: () => setOpen(true),
            },
              h('span', { className: 'dsh-pal-strip', 'aria-hidden': 'true' },
                current.swatch.map((color, index) => h('span', {
                  key: index,
                  style: { background: color },
                })),
              ),
              h('span', { className: 'dsh-pal-trigger-name' }, current.name),
              h('span', { className: 'dsh-pal-chevron', 'aria-hidden': 'true' }),
            ),
          ),
          open ? h(PalettePicker, {
            selected,
            onChoose: choose,
            onClose: () => setOpen(false),
            initialGroup: current.group,
          }) : null,
        )
      }

      ctx.slots.inject('settings.general.item', () => ctx.slots.register({
        name: 'settings.general.item',
        id: 'palettes',
        order: 12,
      }, PaletteRow))

    }

    return {
      inject: ['theme', 'slots'],
      apply,
    }
  },
})

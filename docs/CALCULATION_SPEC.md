# Pancha Pakshi & Planetary Hora — Approved Calculation Specification

**Version:** 1.0.0  
**Status:** Approved (Stage 1 Verified)  
**Primary Bird (Phase 1):** வல்லூறு (Vallooru)  
**Default Location:** Coimbatore, Tamil Nadu, India (`11.0168° N, 76.9558° E`, Timezone: `Asia/Kolkata`)

---

## 1. Authoritative Sources

1. **SOURCE 1 (Hora):** `media_1798546401370_1002de43.jpg` (*கிரக ஓரைகளின் காலம்*, ஆலயம் செல்வீர்)
2. **SOURCE 2 (Panchapakshi Excel):** `Vallooru_Panchapakshi_Colour_Coded_Schedules (1).xlsx` (Worksheets: `வளர்பிறை`, `தேய்பிறை`)
3. **SOURCE 3 (Reference Book PDF):** `Pakshi full11 (1).pdf` (திருமதி. கோட்டுமொழி சத்யா, ஸ்ரீ சாய் ஜோதிட ஆராய்ச்சி நிலையம்)

---

## 2. Astronomical Time Division (Rule 15 Compliance)

- Never use a fixed `06:00` sunrise or `18:00` sunset.
- Fetch/compute actual daily **Sunrise ($T_{\text{rise}}$)**, **Sunset ($T_{\text{set}}$)**, and **Next-Day Sunrise ($T_{\text{next\_rise}}$)** for Coimbatore (`Asia/Kolkata`).
- **Daytime Duration:** $D_{\text{day}} = T_{\text{set}} - T_{\text{rise}}$
  - **Panchapakshi Daytime Segment (5 equal intervals):** $\Delta P_{\text{day}} = D_{\text{day}} / 5$
  - **Hora Daytime Segment (12 equal intervals):** $\Delta H_{\text{day}} = D_{\text{day}} / 12$
- **Nighttime Duration:** $D_{\text{night}} = T_{\text{next\_rise}} - T_{\text{set}}$
  - **Panchapakshi Nighttime Segment (5 equal intervals):** $\Delta P_{\text{night}} = D_{\text{night}} / 5$
  - **Hora Nighttime Segment (12 equal intervals):** $\Delta H_{\text{night}} = D_{\text{night}} / 12$
- Original reference timings (`06:00–18:00` / `18:00–06:00`) are preserved separately as immutable source metadata.

---

## 3. Panchapakshi Rules (வல்லூறு)

### 3.1 Five Activities
| Tamil | English |
|---|---|
| அரசு | Arasu |
| ஊண் | Oon |
| நடை | Nadai |
| துயில் | Thuyil |
| சாவு | Saavu |

### 3.2 Colour & Padupakshi Classification
- **Red (`#FFFF2020` / `Padupakshi = ஆம்`):**
  - **வளர்பிறை:** வியாழன் (பகல் & இரவு), சனி (பகல் & இரவு)
  - **தேய்பிறை:** செவ்வாய் (பகல் & இரவு)
  - **Rule:** Padupakshi overrides **all** favourable classifications (including `அரசு` and Subha Hora overlaps). Daytime and nighttime Padupakshi are independent.
- **Yellow (`#FFFFF200` / `மஞ்சள் – அரசு`):**
  - **வளர்பிறை:** ஞாயிறு (பகல்), செவ்வாய் (பகல்), வெள்ளி (இரவு)
  - **தேய்பிறை:** ஞாயிறு (இரவு), வெள்ளி (பகல்)
  - **Rule:** Represents **அதிகார பட்சி (Adhikara Pakshi)** status for that daytime or nighttime period. It does **not** make all 5 activities favourable; only the actual `அரசு` activity interval qualifies for favourable Hora overlap.
- **Unmarked (`குறிப்பிடப்படவில்லை`):**
  - If `பட்சி நிலை` is `அரசு` and Padupakshi is **not** active, treat it as an **Ordinary Arasu** (`சாதாரண அரசு`) interval, distinct from Adhikara Pakshi. Ordinary Arasu may participate in favourable Hora overlap.

---

## 4. Planetary Hora Rules

- **Chaldean Sequence:** `சூரியன்` → `சுக்கிரன்` → `புதன்` → `சந்திரன்` → `சனி` → `குரு (வியாழன்)` → `செவ்வாய் (அங்காரகன்)` (repeats).
- **First Daytime Hora:** Weekday Lord (`ஞாயிறு=சூரியன்`, `திங்கள்=சந்திரன்`, `செவ்வாய்=செவ்வாய்`, `புதன்=புதன்`, `வியாழன்=குரு`, `வெள்ளி=சுக்கிரன்`, `சனி=சனி`).
- **Subha Hora (Favourable):** `சுக்கிரன்`, `புதன்`, `சந்திரன்`, `குரு (வியாழன்)` — treated consistently as Subha Hora.
- **Non-Subha Hora:** `சூரியன்`, `செவ்வாய்`, `சனி`.

---

## 5. Favourable Overlap Engine

An interval $[t_{\text{start}}, t_{\text{end}}]$ is a **Confirmed Favourable Overlap** if and only if:
1. Panchapakshi activity = `அரசு` (either Adhikara Pakshi `அரசு` or Ordinary `அரசு`).
2. Planetary Hora = Subha Hora (`சுக்கிரன்`, `புதன்`, `சந்திரன்`, or `குரு`).
3. Padupakshi is **NOT** active for that daytime/nighttime period.

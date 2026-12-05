# REPORT — P6.1f quickfix (pixel surgery on P6.1)

- Bounty: news-image-20261204 — "Sum up 4 December's world news in one image" ($100)
- Base: P6.1, commit `317723f` (branch `p6.1-pin15-plus1`), image sha256
  `d38b2f445cd385c75d01c27fa169727bcbfc8fc6421674f2b6c735539e9b1952` (435.579 B)
- Branch: `p6.1f-quickfix` (từ 317723f)
- New image: `output/entry.png`, sha256
  `d9544ee826962be20339841248770f2fa51e8fe162c92504f5016d468286f46d` (436.972 B)
- Method: pixel surgery, script viết mới hoàn toàn trong session này
  (`surgery-p61f.mjs` + `verify-p61f.mjs`). KHÔNG vẽ lại, KHÔNG đọc/copy
  draw-p6.1.mjs / draw-p6.1.mjs / draw-p5.mjs. Phương pháp tham khảo P4c
  (copy pixel block + vẽ đè đúng box), code tự viết từ số đo pixel gốc.
- Thời gian: 04:25–04:40 VN 06/12/2026 (hạn entries 07:00 VN — còn ~2h20m lúc xong)

## Authorship / record

- `makefun record --competition news-image-20261204` đã chạy TRƯỚC khi viết
  file nào → HTTP 400 "does not take recorded transcripts" (giống P6/P6.1;
  bounty này nộp transcripts dạng bundle). Log: `/tmp/p61f-record.log`.
- Session JSONL của builder này (bundle lúc nộp):
  `/home/hatch/agents/agent-f1c5d99f-28e1-41ad-b0d1-59f75542ff55/sessions/f1c5d99f-28e1-41ad-b0d1-59f75542ff55.jsonl`
- Scripts commit kèm: `surgery-p61f.mjs`, `verify-p61f.mjs` (viết tay trong
  session có ghi). Probe đo font/box (`probe*-p61f.mjs`, `font-test*-p61f.mjs`)
  lưu ở `~/workspace/makefun/news-image-20261204-p6.1f-work/`.

## Fix 1 — Headline card #7 Yoon

- Cũ: "YOON TERM / CUT ON APPEAL" → Mới: **"YOON TERM CUT / TO 23 YEARS"**
  (chia 2 dòng vì "YOON TERM CUT TO 23 YEARS" 1 dòng = 248,9px, tràn box 142px;
  "YOON TERM CUT TO" 1 dòng = 166,4px cũng tràn).
- Đo từ pixels gốc: headline DejaVu Serif Bold 13px, scaleX 0,9, mực #1c2430,
  baseline dòng 1 = 429, dòng 2 = 443 (pitch 14px), x = 525.
  IoU vs mực gốc: dòng 1 = 0,657, dòng 2 = 0,631; bbox dòng 1 render trùng
  khít bbox gốc [525,419,607,428]. (DejaVu Serif Bold 14px không scale cho
  IoU chỉ 0,218 — chữ gốc hẹp hơn ~10% so với 14px thường.)
- Xóa: fill nền card #fffdf7, box x524..668, y416..445 (kicker kết thúc y414,
  body bắt đầu y455 — không chạm). Vẽ mới: "YOON TERM CUT" 116,1px,
  "TO 23 YEARS" 87,8px (box 525..666 = 142px, không tràn — kiểm bằng máy).
- Mực mới đo được: dòng 1 x526..637 y419..428, dòng 2 x529..611 y433..442.

## Fix 2 — Strip 7 số xếp lại theo thứ tự pin 1–7

- Cũ: 2 (Kyiv¹), 5 (Sarov⁴), −6,000 (jobs⁵), 4.0% (jobless⁵), 64 (Papua²),
  −5,01% (KOSPI¹⁰), 23 (Tunisia¹³).
- Mới: **2, 64, 5, −6.000, 4,0%, −5,01%, 23** (đúng thứ tự pin 1, 2, 4, 5,
  5, 10, 13; số + nhãn + số pin superscript di chuyển cùng nhau).
- Cách làm: copy nguyên khối pixel nội thất từng ô (y95..145) từ ảnh gốc:
  ô5→ô2, ô2→ô3, ô3→ô4, ô4→ô5 (ô 1/6/7 giữ nguyên). Ô đo từ divider:
  1:[12,153] 2:[156,296] 3:[299,439] 4:[441,581] 5:[584,724] 6:[727,867]
  7:[870,1011]. Divider, vạch đỏ y93–94, nền strip #fffdf6 không đổi.
- Đổi dấu thập phân bằng khối pixel gốc (không vẽ font mới):
  dấu chấm gốc (ô 4 cũ, x493..497 y119..123) thế chỗ dấu phẩy ở ô 4 mới
  → "−6.000"; dấu phẩy gốc (ô 3 cũ, x355..360 y119..126) thế chỗ dấu chấm
  ở ô 5 mới → "4,0%" và ô 6 → "−5,01%".
- Kiểm sau đổi (đo bằng máy): ô 1 "2", ô 2 "64", ô 3 "5", ô 4 "−6.000"
  (dấu chấm 5×5 tại x497..501 y119..123), ô 5 "4,0%" (dấu phẩy 6×8 tại
  x636..641 y119..126), ô 6 "−5,01%" (dấu phẩy 6×8 tại x776..781 y119..126),
  ô 7 "23". Nhãn + superscript pin đi kèm đúng từng ô.
- Label IoU vs ô nguồn (dịch chuyển): 1,000 cả 7 ô. Number IoU vs ô nguồn
  (trừ cửa sổ dấu thập phân): 1,000 cả 7 ô.

## Fix 3 — Pill FORGED / GAME 9 → CHỌN CÁCH (b)

- **Đã chọn cách (b):** đổi text trong đúng box pill, giữ nguyên vị trí /
  kích thước / màu nền pill, chỉ đổi chữ. Lý do: legend đã chật (1 dòng
  full-width ở cuối trang, không còn chỗ thêm 2 mục mà không co chữ hoặc
  tràn sang dòng mới đè footer) — cách (a) tốn chỗ và xấu hơn ở 300px.
- Card #14 "FORGED" → **"OFFICIAL"**; card #15 "GAME 9" → **"CONFIRMED"**
  (cả 2 từ đều đã có trong legend).
- Đo từ pixels gốc: pill 14 box trắng x783..838 y518..530 (dạng speech
  bubble + đuôi), pill 15 box trắng x960..1006 y518..530; text cũ đỏ
  #c8102e, DejaVu Sans Bold 9,5px chuẩn (khớp pill CONFIRMED/OFFICIAL/
  REPORTED khác trên trang: CONFIRMED 62px, OFFICIAL 47px, REPORTED 54px),
  baseline 528.
- Xóa: fill trắng #ffffff chỉ trên bbox mực cũ (14: x795..833, 15: x965..1001,
  y520..528) — không chạm viền/đuôi bubble.
- Fit bằng máy (lớn nhất mà ≤ innerWidth − 4px, bước 0,25px, căn giữa pill):
  "OFFICIAL" @9,5px = 48,5px (inner 52px) — mực mới x787..833 y521..527;
  "CONFIRMED" @6,25px = 42,2px (inner 43px) — mực mới x964..1001 y523..527.
  "CONFIRMED" nhỏ hơn chữ pill chuẩn vì box pill 15 chỉ 47px (đựng vừa
  "GAME 9" 35px); ở full-size vẫn đọc rõ, ở 300px là pill trắng chữ đỏ
  như các pill khác. Nền pill giữ trắng, viền/đuôi không đổi.

## Verify (bằng máy)

- Determinism: chạy `surgery-p61f.mjs` 2 lần → sha256 giống nhau
  (`d9544ee8…`, 436.972 B).
- Diff ảnh mới vs P6.1 gốc (`verify-p61f.mjs`): **7.177 px đổi (0,684% trang)**,
  **0 px ngoài các box sửa**. Phân bổ: headline #7: 1.563 px; strip ô 2: 807,
  ô 3: 1.402, ô 4: 1.508, ô 5: 1.327, ô 6 (dấu phẩy): 33; pill 14: 277,
  pill 15: 260.
- Kiểm bằng crop (đã xem): headline #7 đọc đúng "YOON TERM CUT / TO 23 YEARS";
  strip đọc đúng thứ tự 2, 64, 5, −6.000, 4,0%, −5,01%, 23 (kèm nhãn +
  superscript pin đúng); pill #14 "OFFICIAL", pill #15 "CONFIRMED", vừa box,
  không tràn, nền/viền pill nguyên vẹn; card #7 nguyên vẹn ngoài headline.
- Số registry không đổi — chứng minh bằng diff 0 px ngoài box sửa:
  43 story (top-3 + lưới 2×6 + ALSO), ALSO 16–43 đủ 28 mục, tally 43,
  timeline 5 mốc, map + pin 1–15, DATE CHECK / LEFT OUT / NOT YET / legend /
  footer đều nằm ngoài các box sửa nên không đổi 1 px nào.
- Bản 300px để chấm:
  `~/workspace/makefun/news-image-20261204-p6.1f-work/entry-p6.1f-d9544ee8-300px.png`
  (sha256 `047c455c5192a947d07a1092c157696c98505314fcc5544c1c412bae154f83fd`).
  Ở 300px: strip đọc được thứ tự mới, headline #7 đọc được, 2 pill trắng
  chữ đỏ đúng vị trí.

## Files

- Work dir: `~/workspace/makefun/news-image-20261204-p6.1f-work/`
  (`entry-p6.1-orig.png`, `surgery-p61f.mjs`, `verify-p61f.mjs`,
  `probe*-p61f.mjs`, `font-test*-p61f.mjs`, crops `new-*.png`,
  `entry-p6.1f-d9544ee8.png`, `entry-p6.1f-d9544ee8-300px.png`)
- Repo (branch `p6.1f-quickfix`): `output/entry.png`, `REPORT-P6.1F.md`,
  `surgery-p61f.mjs`, `verify-p61f.mjs`

## KHÔNG nộp

Chỉ build + verify + commit + push. Chờ user/coordinator chọn bản để nộp.

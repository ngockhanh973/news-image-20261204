# REPORT — P6.3 news-image-20261204 (hero 106px, revised footer)

- **Branch:** `p6.3-hero` (worktree `~/workspace/makefun/news-image-20261204-p63-wt/`, base `b2e53e3`)
- **Bản render:** `entry.png` — 1024×1024, 392.096 byte (≤ 1.048.576), sha256 `5d59239fd542a59fb6d89567a75df71e1ea71f7bc60a7531b2e32ca0d2fc2ada`
- **Preview 300px:** `entry-300px.png` (77.649 byte)
- **Verify:** `node verify-p6.3.mjs` → **56 passed, 0 failed — ALL CHECKS PASSED**

## P6.3 là gì (so với brief gốc + bản sửa 05:17)

- Nội dung = P6.2 (43 story + timeline) + 3 fix P6.1f (23 trong headline Yoon; tag 14 = OFFICIAL không FORGED; tag 15 = CONFIRMED không GAME 9).
- **Hero CHỈ to thêm 42px theo lệnh sửa:** art 3 card lớn 64px → **106px** (đo bằng máy từ ảnh render: 106px, dung sai ±4 — verify PASS). Card lớn cao 234px = 106 art + 128 text.
- **Footer cắt đúng 3 dòng để lấy 42px:** bỏ hẳn NOT YET; bỏ hẳn EVERY STORY SOURCED; LEFT OUT rút 2 dòng → **1 dòng, đúng 5 ví dụ** (Kyiv mall strike · Houthi strike kills Syria navy chief · Nobel panel chief ousted — decided 2 Dec · Kim's China visit ended · Gukesh–Sindarov Game 8 drawn). Giữ: DATE CHECK · Legend 4 pill · dòng cuối.
- **Map + ALSO giữ nguyên kích thước P6.2:** map cao ~188px, ALSO pitch 16px, font 7px — pin Paris–Geneva không chồng (tâm cách nhau ≥12px, verify PASS; đã kiểm bằng crop zoom).

## Ngân sách chiều cao 1024 (thực tế)

Masthead 0–96 · Strip 98–148 · Timeline 150–172 · Big 174–408 (art 106) · Small 416–558 + 566–708 (2 hàng × 142, art 50) · Bottom 714–950 (map 730–914, ALSO pitch 16, tally 2 dòng dưới map) · Footer 954–1024 (rule đỏ + DATE CHECK + LEFT OUT 1 dòng + Legend + dòng cuối). Không tràn, không chồng — verify assert từng section trong 0–1024 và không overlap.

## Nội dung đã kiểm (verify 56 checks)

- 43 story đủ 1–43 (big 1–3, small 4–15, ALSO 16–43); strip 7 số đúng thứ tự/giá trị/nhãn/superscript, 3 số đỏ; timeline 5 mục; tally 13+11+11+4+3+1 = 43.
- 15 card đủ headline/deck/nguồn/pill/tag; pill CONFIRMED 3 / OFFICIAL 9 / REPORTED 3, fill đúng legend; 'FAKE' đúng 1 lần; 0 emoji.
- 15 pin: tất cả trên đất (polygon của chính draw script), pin 14 trong bbox Pháp, pin 15 trong bbox Thụy Sĩ, 14/15 đĩa nhỏ.
- Render 2 lần byte-identical; ảnh ≤ 1.048.576 byte; pixel spot-check masthead navy / timeline teal / page bg.
- Chữ/số kiểu Mỹ nhất quán toàn trang (dấu − U+2212, dấu phẩy nghìn, 5.50%→6.00% đủ 2 đầu mút).

## Art

15 scene vector phẳng tự vẽ trong code (không ảnh ngoài, không random): Kyiv cháy + xe cứu hỏa; Papua biểu tình + tòa nhà + khói; Hormuz F-16 + dù + tàu cứu hộ; Sarov; jobs chart; Sydney; Seoul court; US court; Gaza convoy; KOSPI; Shiveluch; RBI; Tunisia boat; Macron call; chess. Tag chip trắng chữ đỏ trên dải art của 12 card nhỏ; pill trắng '−5.01%' trên chart KOSPI.

## File (viết tay trong session, không đọc draw script cũ)

- `draw-p6.3.mjs` — render + export toàn bộ data/geometry cho verify
- `verify-p6.3.mjs` — 56 checks, 100% PASS
- `main.ts` — stdlib-only, chỉ copy `entry.png` trong repo ra `/output/entry.png`
- `entry.png`, `entry-300px.png`, `REPORT-P6.3.md` (file này)

## Ghi chú

- `makefun record` đã chạy trước khi viết file: HTTP 400 "does not take recorded transcripts" — bình thường với bounty này (entries upload transcript dạng bundle).
- Ảnh tham chiếu `/tmp/p4-ref.png`, `/tmp/p62-ref.png` lúc đầu chưa có trên máy — đã lấy từ repo chính (`entry-p4-06fcfbe.png`) và worktree (`entry.png` P6.2) để xem, không đọc draw script cũ.
- KHÔNG nộp, KHÔNG bundle transcripts (theo brief).

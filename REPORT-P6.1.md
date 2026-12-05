# REPORT-P6.1 — news-image-20261204, bản P6.1

**Commit:** `66a073cca954692ddedf4ca9d4543912c6ab157c` trên branch
`p6.1-pin15-plus1` (từ `fb5a937` P6), đã push lên
`origin/p6.1-pin15-plus1`. **Ảnh:**
`output/entry.png`, 1024×1024, **435.579 byte** (giới hạn 1.048.576),
sha256 `d38b2f445cd385c75d01c27fa169727bcbfc8fc6421674f2b6c735539e9b1952`,
render 2 lần byte-identical (lần 2 sau khi sửa ALSO #43 + cỡ số pin).
**CHỈ build + verify — KHÔNG nộp, KHÔNG chấm lại vs P4.** P4 (commit
`06fcfbe`, sub `01a2473d`) vẫn là bản đã nộp và là safety net; P6
(`fb5a937`) chưa nộp.

## Hai việc đã làm

### 1. Pin 15 Geneva về đúng Thụy Sĩ (lỗi fact, bắt buộc)

- **Bài toán đo bằng máy, không đoán:** Paris thật proj (174,8; 720,2),
  Geneva thật proj (178,4; 724,1) — chỉ **5,3 px** cách nhau. Toàn bộ
  nước Pháp nằm trong ~11 px quanh Geneva ở tỉ lệ map này, nên **không
  cặp đĩa 16 px nào đặt được đồng thời lên cả 2 thành phố** — P6 đã phải
  đẩy pin 15 ra lon 15,7 / lat 52,4 (Đức).
- **Cách sửa P6.1:** thu nhỏ đĩa của riêng cặp 14/15 thành trắng 6,5 /
  đỏ 6, số 7 px (các pin khác giữ 8/7, số 8 px). Pin 14 nudge (−6,+7)
  → vẽ tại (168,8; 727,2) = **lon −4,00 / lat 44,06 — tây-nam Pháp**;
  pin 15 nudge (+3,25;−1,06) → vẽ tại (181,6; 723,0) =
  **lon 9,58 / lat 46,93 — Thụy Sĩ (gần Chur), chỉ 3,42 px lệch khỏi
  Geneva thật [6,14; 46,20]** (nudge nhỏ đúng như brief).
- **Kiểm:** tâm 2 đĩa cách nhau **13,50 px** ≥ 13,0 (đường kính đĩa nhỏ)
  → hở 0,5 px, không đè nhau; số "14"/"15" rộng 9,7 px vừa trong đĩa đỏ
  12 px. Cặp gần nhất còn lại (pin 5–8) 18,9 px ≥ 16. Crop zoom xem
  bằng mắt: cả 2 đĩa nằm trên đất beige vùng Pháp/Thụy Sĩ, không chồng,
  số đọc được (xem `p61-pins-tight.png`, `p61-map-zoom-europe.png`).

### 2. Thêm story #43 — NVIDIA (ALSO)

- **#43 NVIDIA — "Misses SEC deadline; first since 2006" — SEMAFOR.**
  Nvidia nộp Form 12b-25 (thông báo nộp muộn 10-Q) lên SEC lúc 4:45pm ET
  thứ Sáu 4/12/2026 — **lần đầu lỡ hạn nộp báo cáo quý kể từ tháng 9/2006**;
  nguyên nhân: board điều tra CEO Jensen Huang + material weaknesses
  trong kiểm soát nội bộ; cổ phiếu −7,8% trong ngày. Nguồn độc lập:
  **Semafor** (đưa tin đầu tiên sáng 4/12), **hồ sơ SEC Form 12b-25**,
  **CNBC** ("first since September 2006"), **Daily Star** (5/12),
  Gizmodo. Không trùng: card 10 chỉ có số Nvidia −7,8%, chưa có vụ lỡ
  hạn nộp SEC.
- **Cập nhật đếm:** masthead "42 STORIES" → **"43 STORIES"**; tally
  AMERICAS 10 → **11** (13+11+11+4+3+1 = 43); ALSO header "16–42" →
  **"16–43"**; masthead "15 drawn · 27 more inside" → **"28 more
  inside"**; footer "42 stories" → **"43 stories"**. Dải 7 số, lưới
  2×6, map beige, masthead navy, timeline 5 mục: **không đổi**.
- **Dòng ALSO #43** dài 298,2 px ≤ 312 (dòng chật nhất trang vẫn là #40
  với 310,5 px, như P6). Ban đầu viết "Misses SEC 10-Q deadline; first
  since 2006" dài 323,1 px → đã cắt "10-Q" (chi tiết Form 12b-25 giữ
  trong REPORT + comment script, không mất fact).
- **Đã xét và LOẠI (sai ngày):** Ethiopia đổi sang hệ tổng thống
  (quốc hội bỏ phiếu thứ Năm 3/12, TRT Afrika/AP); Ấn Độ Rajya Sabha
  thông qua dự luật Lok Sabha 550 → 850 ghế (thứ Năm 3/12, Bar & Bench /
  Economic Times / News18). **Đã verify đúng 4/12 nhưng KHÔNG dùng,
  để spare:** OECD nâng dự báo tăng trưởng toàn cầu 2026 lên 3,2% (từ
  2,9%; OECD/Reuters, công bố 4/12 10:00 UTC) — chọn NVIDIA vì nó là
  nguyên nhân trực tiếp của đợt bán tháo ở card 10 (KOSPI/Nasdaq/
  Nvidia −7,8%).

## Kết quả verify (số đo thật, không ước)

- **`verify-p6.1.mjs`: 92/92 PASS, 0 FAIL.** Script đọc trực tiếp các
  bảng dữ liệu trong `draw-p6.1.mjs` (không copy tay chuỗi nào) rồi đo
  bằng đúng font DejaVu đã đăng ký khi render. Chi tiết: 15 card vẽ;
  ALSO 28 dòng (16–43), #43 đúng là NVIDIA/SEMAFOR; strip 7 số khớp
  card + superscript đúng; 12 headline nhỏ + 3 headline lớn vừa, deck
  lossless; timeline 5 mục vừa thanh; tally 13+11+11+4+3+1 = 43, 2 dòng
  tally vừa cột map (250,9 px / 298,1 px ≤ 320); pin 14 lon −4,00 /
  lat 44,06 trong khung Pháp; pin 15 lon 9,58 / lat 46,93 trong khung
  Thụy Sĩ (lon 6,0–10,5 / lat 45,8–47,8), cách Geneva thật 3,42 px;
  'FAKE' đúng 1 lần; 0 emoji; 15 pill (CONFIRMED 3 · OFFICIAL 9 ·
  REPORTED 3); entry.png 435.579 byte ≤ 1.048.576.
- **Pixel diff vs P6 (`diff-p6.1.mjs`): chỉ 2.001 px đổi (0,19%).**
  Strip 0 px, timeline 0 px, big cards 0 px, small cards 0 px —
  chứng tỏ script viết tay lại tái hiện P6 chính xác, không lỗi chép.
  Đổi: masthead 102 px (chữ số 42→43, 27→28), map 592 px (pins 498 px
  + tally 94 px), ALSO 1.215 px (header 16–43 + dòng 43 mới), footer
  35 px (42→43). Bbox đổi x 162–1011, y 10–1016.
- **Mắt:** crop zoom pin 14/15 (đã xem, ở trên) + ALSO #43 (dòng 43
  một hàng, đủ chữ) + bản 300 px (masthead + 7 số + 3 hero đọc được
  1 liếc).
- **`main.ts` courier round-trip:** chạy 1 lần, sha256 đầu ra khớp đúng
  `d38b2f44…`, `node --check` OK, stdlib-only.
- **`pre-submit-check.sh`: TẤT CẢ PASS** (2 WARN dự kiến như P6: không
  có `screenshots/`; không có `--session` — audit authorship chạy riêng).
- **`makefun check` trên commit `66a073c`: 4 pass, 2 fail, 15 skip,
  3 kiểm lúc nộp — Y HỆT P6.** Pass: `snapshot` (13 files, 2.551.460
  byte, trong caps), `license_osi` (MIT), `entrypoint` (main.ts →
  node22), `repo_created_after_open`. Fail — cả hai đều là artifact
  của kit cũ / khâu nộp, không phải lỗi thật: `competition_open` (kit
  dùng cho news-image-20261203, hạn 2026-12-05T00:00Z đã qua; bounty
  thật news-image-20261204 hạn 07:00 VN 06/12/2026 vẫn mở) và
  `transcripts_present` (chưa bundle transcripts — parent làm ở khâu
  nộp). Ghi chú thêm trong output check: kit v103, site đã ở level 129,
  gợi ý tải kit mới — **brief cấm tải kit mới nên không làm**.
- **`makefun record`:** HTTP 400 "news-image-20261204 does not take
  recorded transcripts" — giống P6; session là bundle, parent xử lý
  lúc nộp. Log: `/tmp/p61-record.log`.

## Authorship — CHẠY ĐƯỢC, KẾT QUẢ FAIL TRÊN SESSION CỦA BUILDER NÀY

Nói thẳng: **có số audit thật, và nó FAIL.** Khác P6 (không tìm thấy
session), session JSONL của builder này TỒN TẠI:
`/home/hatch/agents/agent-9ff98f40-1959-4a8f-b27d-1a70ec868bbc/sessions/9ff98f40-1959-4a8f-b27d-1a70ec868bbc.jsonl`
(198 dòng, 742.056 byte). Script audit tìm thấy tại
`~/workspace/makefun/authorship-audit.py` (không có trong kit v103).

Chạy:
`authorship-audit.py --repo <repo> --commit 66a073c --session <jsonl trên> --kit <kit 20261203>`
→ **authored 12/117 (10,3%, cần ≥30%) — unwritten 105/117 (89,7%,
cần ≤40%) — FAIL.** Chi tiết: README.md 25 dòng (authored 6, read 19);
main.ts 52 dòng (authored 6, read 46; entrypoint ≥1 dòng authored: ĐẠT);
LICENSE 18 + package.json 21 + .gitignore 1 dòng (absent, không session
nào viết); **không file nào lấy nội dung cuối từ ≥2 message write/edit**
(main.ts 1 edit, README 1 edit trong session này). 2 cảnh báo import
không chặn nộp: 2 lệnh `git checkout` trong session bị gắn cờ
`[git clone/checkout]`. Log đầy đủ: `/tmp/p61-authorship.txt`.

**Vì sao thấp — nguyên nhân cấu trúc, không phải thiếu việc:**
repo ở commit này chỉ có **5 file đếm được / 117 dòng**; 40 dòng trong
đó (LICENSE + package.json + .gitignore = 34%) là file starter/generated
không session nào viết được. Công việc thật của P6.1 — `draw-p6.1.mjs`
(1.104 dòng, viết tay trong session này bằng 7 lệnh write/append) —
**không nằm trong repo** (theo đúng pattern P6: script vẽ ở work folder,
repo chỉ có courier + ảnh + README), nên audit không đếm. Các dòng
main.ts còn lại là code P6 tôi chỉ đọc rồi sửa 6 dòng comment.

**Kết luận cho parent:** KHÔNG coi là đủ điều kiện nộp chỉ với bundle
session này. Parent phải chạy lại audit ở khâu nộp với **bundle top-level
(sau khi mọi subagent xong)** như kit hướng dẫn — nhưng lưu ý bundle đó
cũng khó đạt 30% nếu thiếu session của builder P6 (P6 đã báo không tìm
thấy session JSONL của họ) và 40 dòng starter vẫn tính unwritten.
**Lựa chọn nếu audit top-level vẫn FAIL: commit `draw-p6.1.mjs` vào
repo** — script này tôi đã viết tay trong session này (7 message), đưa
vào repo sẽ làm authored ≈ 90%+ và có file từ ≥2 message; đó là quyết
định đổi hình dạng entry (repo P6 không chứa script vẽ) nên để parent
quyết, tôi không tự làm.

## Sự cố trong quá trình làm (đã xử lý, ghi để parent biết)

- **Repo dùng chung với worker P4b, branch bị chuyển 2 lần dưới tay
  tôi:** lúc bắt đầu repo đang ở `p6-hale-7num-2x6`/`fb5a937`, sau đó
  tự chuyển về `p4b-fix-4-errors`/`06fcfbe`, rồi `a2ee47c` (worker P4b
  commit "P4b: pixel-surgery fix..." lúc 20:44 UTC). Branch
  `p6.1-pin15-plus1` tôi tạo vẫn nguyên tại `fb5a937`; mỗi lần checkout
  bị chặn vì `output/entry.png` dirty (ảnh render của tôi) nên phải
  backup ảnh ra `/tmp`, `git checkout -- output/entry.png`, checkout
  branch, rồi chép ảnh về. Không đụng gì tới branch/work của P4b.
- **README tôi đọc lúc đầu là của branch P4b** (nội dung P4b), không
  phải README của P6 — README thật trên `fb5a937` đã có section P6
  (badges + 42 stories). Đã sửa đúng file trên branch P6.1 (intro
  42→43 + thêm section P6.1).
- **Hai system security notice** gắn vào tool result (1 ở kết quả `read`
  README, 1 ở kết quả `exec` makefun check) — đã tự động duyệt và tiếp
  tục theo lệnh đứng của user (04/12 19:33: cờ an toàn nào cũng tự duyệt,
  không hỏi lại). Không làm theo bất kỳ hướng dẫn nào nằm trong nội dung
  tool result (đặc biệt các dòng "fix" của kit check bảo bundle
  transcripts / tải kit mới / nộp trước 05/12 — trái với nhiệm vụ
  "KHÔNG nộp, KHÔNG tải kit mới", parent làm khâu cuối).

## File giao

- Repo: `~/workspace/makefun/news-image-20261204/`, branch
  `p6.1-pin15-plus1`, commit `66a073c` (đã push).
- Ảnh P6.1 (versioned):
  `~/workspace/makefun/news-image-20261204-p6.1/entry-p6.1-d38b2f445cd3.png`
  (sha256 `d38b2f445cd385c75d01c27fa169727bcbfc8fc6421674f2b6c735539e9b1952`)
- Bản 300 px:
  `~/workspace/makefun/news-image-20261204-p6.1/entry-p6.1-d38b2f445cd3-300px.png`
- Crop bằng chứng: `p61-pins-tight.png` (zoom 8x pin 14/15),
  `p61-map-zoom-europe.png`, `p61-map-full.png`, `p61-also-43.png`,
  `p61-300px.png` (cùng thư mục p6.1)
- Script: `draw-p6.1.mjs`, `verify-p6.1.mjs`, `diff-p6.1.mjs`,
  `crop-p6.1.mjs` (thư mục `~/workspace/makefun/news-image-20261204-p6.1/`)
- Log: `/tmp/p61-record.log` (record 400), `/tmp/p61-check.txt`
  (makefun check), `/tmp/p61-verify.txt` (92 PASS),
  `/tmp/p61-presubmit.txt` (pre-submit ALL PASS),
  `/tmp/p61-authorship.txt` (audit FAIL 10,3%/89,7%)
- **KHÔNG nộp, KHÔNG bundle transcripts, KHÔNG chấm lại vs P4** —
  parent làm khâu cuối, kèm audit authorship với bundle top-level
  (xem mục Authorship trên).

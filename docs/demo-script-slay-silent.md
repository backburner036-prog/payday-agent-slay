# Demo script — Payday Agent + AI, SLAY HACKS 2026 — SILENT VERSION

**Format: video tanpa suara. TANPA narasi, TANPA TTS/AI voice, TANPA rekaman suara
siapa pun, TANPA musik. Teks di layar saja.**
**File:** `docs/video-slay-silent.mp4` — MP4 (H.264), 1920×1080, 30 fps, tanpa audio track
(verifikasi: `ffprobe` tidak menunjukkan audio stream).
**Durasi target: 3 mnt 10 dtk (190 dtk)** — dalam batas 2–4 menit yang diminta Devpost.
**Keputusan IDR 30 Nov 12:46 WIB:** video tanpa suara, teks di layar (suara IDR tidak dipakai).

Diadaptasi dari `docs/demo-script-slay.md` (versi narasi manusia): urutan shot dan
angka-angka sama; semua narasi suara diganti kartu teks di layar. Setiap kartu
teks tampil minimal 10 detik (jauh di atas batas baca 3 detik).

Angka-angka di bawah ini exact dari sumbernya — jangan diubah tanpa cek ulang:
dry-run dari `docs/dry-run-20261127.json` (29 Nov 2026); swap nyata dari
`docs/sepola-swap-20261130.json` (30 Nov 2026); penjelasan AI dari
`web/public/ai-explanation.json` (Gemini `gemini-3.5-flash-lite`).

## Shot list (13 shot, total 190 dtk)

| # | Waktu | Durasi | Tampilan di layar | Teks di layar (ringkas) |
|---|-------|--------|-------------------|-------------------------|
| 1 | 0:00–0:10 | 10 dtk | Kartu judul gelap | PAYDAY AGENT + AI — Split it. Swap it. Explain it. SLAY HACKS 2026 |
| 2 | 0:10–0:24 | 14 dtk | Kartu teks: masalah | Every payday, the same manual chore: split your salary, open an exchange, swap each part by hand — and hope you don't fat-finger a zero. |
| 3 | 0:24–0:38 | 14 dtk | Kartu teks: solusi | Payday Agent does it for you. 50% needs → USDC • 30% savings → DAI • 20% fun → hold WETH. No API key. Every quote is a free on-chain read from Uniswap V3. |
| 4 | 0:38–0:54 | 16 dtk | Dashboard live (screenshot viewport 1920×1080 dari `web/dist` lokal) | Live demo — edit the plan, preview the split. No login, no key. |
| 5 | 0:54–1:10 | 16 dtk | Dashboard section 2 (crop screenshot) | Latest agent run — 0.1 WETH dry-run, 29 Nov 2026. Quoted: 2. Blocked: 0. Holds: 1. |
| 6 | 1:10–1:30 | 20 dtk | Dashboard section 3, panel AI (screenshot) | Section 3 — the AI explains this run, in Indonesian + English. |
| 7 | 1:30–1:44 | 14 dtk | Kartu teks: cara kerja AI | A free Gemini model (gemini-3.5-flash-lite) reads the verified run and explains it. Every number is checked against the on-chain reports by automated tests. If the AI invents a number, the test fails — the explanation never ships. |
| 8 | 1:44–1:58 | 14 dtk | Kartu data: dry-run quote | 0.1 WETH total — needs 0.05 WETH → 3731.596754 USDC (fee 0.05%); savings 0.03 WETH → 4663.771906285388535122 DAI (fee 0.3%); fun 0.02 WETH → hold. Policy: ok. Dry-run: calldata built, nothing sent. |
| 9 | 1:58–2:20 | 22 dtk | Kartu data: swap Sepolia nyata | 0.02 WETH payday, 30 Nov 2026. Faucet 0.05 ETH, wrap 0.04 ETH. Needs 0.01 WETH → 607.073002 USDC (fee 1%, block 12239979, tx 0xec2a87cc…efdcbc). Savings 0.006 WETH → 4594.593766768896066908 DAI (fee 0.3%, block 12239970, tx 0x44fc77be…f9cb7). Fun 0.004 WETH held. Final: USDC 607.073002 • DAI 4594.593766768896066908 • WETH 0.024. (Hash lengkap tampil di layar; yang dipersingkat di tabel ini hanya untuk baca cepat.) |
| 10 | 2:20–2:34 | 14 dtk | Kartu teks: guardrails | Per-transaction cap 0.5 WETH. Max slippage 0.5% enforced on-chain via amountOutMinimum. Token allowlist: only WETH, USDC, DAI. Dry-run is the default. |
| 11 | 2:34–2:48 | 14 dtk | Kartu data: what-if + Q&A | What if payday were bigger? 0.1 → 0.05/0.03/0.02; 0.5 → 0.25/0.15/0.1; 1 → 0.5/0.3/0.2 WETH. Computed by the real split math — not guessed by the AI. Q: Why do the numbers look off vs market prices? A: Sepolia pool prices are testnet prices, not market prices. |
| 12 | 2:48–2:58 | 10 dtk | Kartu teks: verifikasi | 19/19 tests pass. Typecheck clean. Real Sepolia swaps, receipts on-chain. AI validator rejected the first bad generation. Demo runs live, static, no API key. |
| 13 | 2:58–3:10 | 12 dtk | Kartu penutup | Demo: backburner036-prog.github.io/payday-agent-slay — Repo: github.com/backburner036-prog/payday-agent-slay — SLAY HACKS 2026 |

## Cara pembuatan (untuk audit)

- Screenshot dashboard: Chromium headless 1920×1080 dari `web/dist` yang
  di-serve lokal (`python3 -m http.server`, `127.0.0.1:4180`) + crop dari
  `docs/screenshots-slay/dashboard-full-desktop.png` (1280×2808) dan
  `dashboard-ai-panel.png` untuk section 2–3. Screenshot demo live via
  tunnel VM gagal sebelumnya (bukan salah demo) — frame di video ini
  adalah render asli dashboard yang sama persis dengan yang live.
- Frame teks: dibuat dengan Python PIL (font DejaVu, latar gelap, kontras
  tinggi), 1920×1080. Skrip: `/tmp/slay-frames/build_frames.py`.
- Rakit: ffmpeg, tiap frame di-zoom halus (zoompan 1.00→1.05), 30 fps,
  libx264 CRF 20, yuv420p, **tanpa audio (`-an`, tidak ada stream audio)**.
  Skrip: `/tmp/slay-frames/assemble.sh`.
- Verifikasi: `ffprobe` — durasi, 1920×1080, codec H.264, **0 audio stream**.

## Yang TIDAK ada di video ini (sengaja)

- Tidak ada narasi suara, TTS, AI voice, atau suara IDR dalam bentuk apa pun.
- Tidak ada musik (diputuskan tanpa musik sama sekali — tanpa lagu berlisensi).
- Tidak ada klaim harga Sepolia sebagai harga pasar (peringatan testnet
  tampil di shot 11 dan di dashboard).
- Tidak ada angka karangan: semua angka dari report JSON yang sama dengan
  yang dipakai tes anti-halusinasi.

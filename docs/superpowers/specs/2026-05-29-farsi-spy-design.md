# Farsi Spy — Design Spec

**Date:** 2026-05-29
**Status:** Approved for planning

## Overview

A single, self-contained `index.html` file implementing the party game *Spy* (a.k.a. word-imposter) for a Persian-speaking group. All players share one phone: the device is passed around, each player privately reveals their role (the secret word, or "you're the spy"), conceals it, and passes on. The spy must bluff without ever having seen the word.

The entire app is **100% Farsi, right-to-left**, with a dark "Neon Noir" aesthetic. It is distributed as one free static HTML file.

## Goals

- Zero-friction setup: choose player count, spy count, and category, then pass the phone.
- Private reveal: a deliberate two-tap reveal/conceal so no role leaks to the next player.
- Replayable: a large word bank and one-tap new rounds.
- Self-contained: one file, no backend, no build step, works offline once loaded.
- Beautiful Persian typography and a fun, intriguing dark look.

## Non-goals

- No accounts, networking, multiplayer-over-internet, or persistence of game history.
- No English anywhere in the UI.
- No multiple-device play (it is intentionally one shared phone).
- No in-app scoring/voting — the group discusses and votes verbally; the app only sets up roles and reveals the answer on demand.

## Constraints

- **One file.** HTML + CSS + JS inline. Word bank embedded as a JS object. Font embedded (see below). Nothing fetched at runtime.
- **100% Farsi, RTL.** `dir="rtl"`, Farsi labels only, Persian digits (۰–۹) for all numbers shown to the user.
- **Free static hosting**, primarily **GitHub Pages** (repo created in this directory). Must also work when opened directly from disk or "Add to Home Screen."
- **Mobile-first**, portrait. Large tap targets.

## Tech approach

- **Vanilla JS, no framework.** A small state machine renders screens into a single root container. The app is small enough that a framework is pure overhead.
- **Font:** embed **Vazirmatn** (free Persian font) as base64-inlined `woff2` for the weights used (regular + bold/extra-bold). Keeps the file self-contained and properly Persian. System Persian fonts as fallback.
- **No external requests** of any kind at runtime.
- **Helper:** a `toPersianDigits(n)` utility converts any displayed number to ۰–۹.

### State model (for implementation reference)

```
state = {
  screen: 'setup' | 'pass' | 'reveal' | 'gameStart' | 'answer',
  players: number,            // >= 3, default 5
  spies: number,              // 1 .. players-1, default 1
  category: 'all' | <categoryKey>,
  // per-round (regenerated each round):
  word: string,
  spyPlayers: number[],       // which player numbers are spies
  starter: number,            // player number who asks first
  currentPlayer: number,      // 1..players, drives the pass/reveal loop
  revealed: boolean           // is the role currently shown on the reveal screen
}
```

## Screen flow

State machine:

```
Setup → (for each player 1..N: Pass → Reveal) → GameStart → { RevealAnswer | NewRound }
```

### 1. Setup (`setup`)
- Title: 🕵️ جاسوس
- **تعداد بازیکنان** — stepper, minimum ۳, default ۵.
- **تعداد جاسوس‌ها** — stepper, ۱ to (players − ۱); auto-clamps if player count drops. Default ۱.
- **دسته‌بندی** — selectable chips: **همه** plus the six categories; exactly one selected at a time (همه = draw from all). Default همه.
- **شروع بازی** button → randomizes the round (word, spy assignment, starter), sets `currentPlayer = 1`, goes to Pass.

### 2. Pass (`pass`)
- "گوشی را به **بازیکن N** بده"
- "نقش من را نشان بده" button → Reveal (`revealed = true`). **No word is shown on this screen.**

### 3. Reveal (`reveal`)
- Header: بازیکن N.
- If player is a spy: large "تو جاسوسی! 🕵️" in the magenta danger accent. No word, no category.
- If not a spy: the large secret **word** (word only — no category label).
- "پنهان کن" button → if more players remain, increment `currentPlayer` and go to Pass; otherwise go to GameStart.
- The word/role element is `user-select:none` and guards against long-press copy/callout so it cannot leak.

### 4. GameStart (`gameStart`)
- "بازی شروع شد!"
- Random starter: "بازیکن X اولین سؤال را می‌پرسد".
- "نمایش جواب" button → RevealAnswer.
- "دور جدید" button → NewRound (same settings).
- A small "تنظیمات" affordance returns to Setup to change settings.

### 5. RevealAnswer (`answer`)
- "کلمه" → the secret word.
- "جاسوس" → the spy player number(s) (comma-joined if more than one).
- "دور جدید" button → NewRound.

### NewRound
- Re-randomizes word, spy assignment, and starter using the **same** settings; resets `currentPlayer = 1`; goes to Pass.

## Randomization & rules

- Secret word: uniformly random from the selected category's pool, or the union of all six if همه.
- Spies: choose `spies` distinct player numbers uniformly at random from 1..players.
- Starter: uniformly random from 1..players.
- Guard rails enforced in UI and logic: players ≥ ۳; ۱ ≤ spies ≤ players − ۱ (always at least one non-spy).

## Word bank

Six categories, 30 words each (**180 total**, confirmed), embedded as a JS object keyed by category. All words are common, family-friendly, picturable Persian nouns, with Persian cultural flavor where natural. The Farsi strings below are canonical (note the ZWNJ in words like `لاک‌پشت`, `قورمه‌سبزی`, `آتش‌نشان`, `باغ‌وحش`, `دوچرخه‌سواری`); English glosses are for maintainer reference only and do not appear in the app.

### `animals` — حیوانات
پلنگ (leopard)، شیر (lion)، فیل (elephant)، گرگ (wolf)، روباه (fox)، شتر (camel)، طاووس (peacock)، لاک‌پشت (turtle)، دلفین (dolphin)، خرس (bear)، آهو (gazelle)، زرافه (giraffe)، میمون (monkey)، کانگورو (kangaroo)، پنگوئن (penguin)، عقاب (eagle)، مار (snake)، کوسه (shark)، نهنگ (whale)، خرگوش (rabbit)، سنجاب (squirrel)، جغد (owl)، کفتار (hyena)، تمساح (crocodile)، اسب (horse)، گاو (cow)، گوسفند (sheep)، مرغ (hen)، زنبور (bee)، پروانه (butterfly)

### `foods` — خوراکی‌ها
قورمه‌سبزی (ghormeh sabzi)، کباب (kebab)، آش (aash)، فسنجان (fesenjan)، باقلوا (baklava)، بستنی (ice cream)، نان (bread)، دلمه (dolmeh)، قیمه (gheymeh)، زرشک‌پلو (barberry rice)، کوکو (kuku)، حلیم (haleem)، آبگوشت (abgoosht)، سالاد (salad)، ماست (yogurt)، پنیر (cheese)، تخم‌مرغ (egg)، پیتزا (pizza)، ساندویچ (sandwich)، شیرینی (pastry)، شکلات (chocolate)، سیب (apple)، هندوانه (watermelon)، انار (pomegranate)، خرما (date)، عسل (honey)، سوپ (soup)، ماکارونی (pasta)، فالوده (faloodeh)، آجیل (mixed nuts)

### `places` — مکان‌ها
بیمارستان (hospital)، ساحل (beach)، فرودگاه (airport)، بازار (bazaar)، کتابخانه (library)، مسجد (mosque)، پارک (park)، سینما (cinema)، مدرسه (school)، دانشگاه (university)، رستوران (restaurant)، هتل (hotel)، موزه (museum)، باغ‌وحش (zoo)، استخر (pool)، ورزشگاه (stadium)، فروشگاه (store)، کافه (cafe)، کوه (mountain)، جنگل (forest)، کویر (desert)، رودخانه (river)، دریا (sea)، روستا (village)، آشپزخانه (kitchen)، بانک (bank)، پمپ‌بنزین (gas station)، آرایشگاه (salon)، زندان (prison)، تئاتر (theater)

### `jobs` — مشاغل
پزشک (doctor)، معلم (teacher)، خلبان (pilot)، آشپز (chef)، نجّار (carpenter)، وکیل (lawyer)، راننده (driver)، آتش‌نشان (firefighter)، پلیس (police)، پرستار (nurse)، مهندس (engineer)، کشاورز (farmer)، خبرنگار (journalist)، نقاش (painter)، خواننده (singer)، بازیگر (actor)، ورزشکار (athlete)، عکاس (photographer)، آرایشگر (hairdresser)، قصاب (butcher)، نانوا (baker)، ماهیگیر (fisherman)، خیاط (tailor)، مکانیک (mechanic)، دندان‌پزشک (dentist)، فروشنده (seller)، منشی (secretary)، سرباز (soldier)، ملوان (sailor)، نویسنده (writer)

### `sports` — ورزش‌ها
فوتبال (football)، شنا (swimming)، کشتی (wrestling)، والیبال (volleyball)، تنیس (tennis)، اسکی (skiing)، بوکس (boxing)، دوومیدانی (athletics)، بسکتبال (basketball)، هندبال (handball)، پینگ‌پنگ (table tennis)، بدمینتون (badminton)، شطرنج (chess)، کاراته (karate)، جودو (judo)، تکواندو (taekwondo)، دوچرخه‌سواری (cycling)، اسب‌سواری (horse riding)، اسکیت (skating)، گلف (golf)، بیلیارد (billiards)، تیراندازی (archery)، وزنه‌برداری (weightlifting)، ژیمناستیک (gymnastics)، قایقرانی (rowing)، موج‌سواری (surfing)، کوهنوردی (climbing)، اسکواش (squash)، دارت (darts)، بولینگ (bowling)

### `objects` — اشیاء روزمره
چتر (umbrella)، عینک (glasses)، ساعت (clock)، قاشق (spoon)، کلید (key)، صندلی (chair)، آینه (mirror)، چراغ (lamp)، کفش (shoe)، کلاه (hat)، کیف (bag)، مداد (pencil)، خودکار (pen)، دفتر (notebook)، کتاب (book)، تلفن (telephone)، تلویزیون (television)، یخچال (fridge)، جاروبرقی (vacuum)، دوچرخه (bicycle)، چاقو (knife)، بشقاب (plate)، لیوان (glass)، بالش (pillow)، حوله (towel)، شانه (comb)، مسواک (toothbrush)، چنگال (fork)، قیچی (scissors)، چمدان (suitcase)

## Visual design — "Neon Noir"

- **Background:** `radial-gradient(120% 90% at 50% 0%, #14142a 0%, #07070d 72%)` on a near-black base.
- **Primary accent (cyan):** `#00e5ff` with soft glow (`box-shadow`/`text-shadow` in cyan).
- **Danger/spy accent (magenta):** `#ff2d95`.
- **Text:** primary `#e8ebff`/`#fff`; muted `#8a90b8`/`#aeb4dd`.
- **Surfaces/borders:** `#1f2440`.
- **Buttons:** pill/rounded; outline-cyan with glow, or solid cyan→teal gradient for the primary action.
- **Typography:** Vazirmatn embedded; the secret word is large (~40px) with a cyan glow; the spy message uses the magenta accent.
- **Steppers:** circular ± controls with the central value in Persian digits.
- **Chips:** rounded; selected chip filled with translucent cyan + cyan border.

## Accessibility & mobile

- Viewport meta for mobile; portrait layout; tap targets ≥ 44px.
- `user-select:none` and long-press/context-menu guards on the role/word element to prevent leaks.
- Adequate contrast; large legible Farsi type.
- The reveal requires two deliberate taps (reveal, then conceal) so the role is never shown by accident on the pass screen.

## Deployment

- Initialize a git repo in this directory; commit `index.html` plus this spec.
- `.gitignore` excludes `.superpowers/` (brainstorm scratch).
- Publish via **GitHub Pages** serving from the **repo root** (`main` branch), with `index.html` at the root. Stable URL for bookmarking.
- Because the file is self-contained, it can alternatively be shared directly (AirDrop/WhatsApp) and saved/added to home screen — no internet needed to play.

## Testing approach

- Manual verification on a mobile-width browser of the full flow: setup → pass/reveal loop for several players → game start → reveal answer → new round.
- Verify spy assignment count and bounds, starter randomness, word draws per category and for همه.
- Verify RTL rendering, Persian digits everywhere, and that no English appears.
- Verify the word cannot be revealed on the pass screen and cannot be copied via long-press.
- Verify it loads correctly both from `file://` and from a static host.

## Out of scope / future ideas

- Optional: remember last settings via `localStorage`.
- Optional: discussion countdown timer before reveal.
- Optional: spy gets the category as a hint (a difficulty toggle).
- Optional: more categories or larger word bank.

# جاسوس — Farsi Spy

A single-file, 100%-Farsi (right-to-left) pass-and-reveal party game for *Spy*. One phone is
passed around the group; each player privately reveals their role (the secret word, or that they
are the spy), conceals it, and passes on. The spy must bluff without ever seeing the word.

## Play

1. Open the page on one phone.
2. Set the number of players, the number of spies, and a category (or **همه** for all).
3. Pass the phone around: each player taps to reveal their role, then taps **پنهان کن** to hide it.
4. After everyone has seen their role, the app names a random starter. Discuss and vote out loud.
5. Tap **نمایش جواب** to reveal the word and the spy, or **دور جدید** for another round.

Everything is in one `index.html` with no dependencies — it works offline and can be shared
directly and added to a phone's home screen.

## Develop

Pure game logic lives in the `GameLogic` block of `index.html`, guarded by one Node sanity test
(no install needed; requires Node ≥ 18):

```bash
node --test
```

The DOM/visual layer is checked by opening `index.html` in a browser at mobile width.

## Deploy (GitHub Pages)

1. Create a repo and push.
2. On GitHub: **Settings → Pages → Source: Deploy from a branch**, branch `main`, folder `/ (root)`. Save.
3. The URL appears within a minute: `https://<user>.github.io/<repo>/`.

Alternatives: drag `index.html` onto **app.netlify.com/drop** for an instant URL, or use
Cloudflare Pages / Vercel / surge.sh.

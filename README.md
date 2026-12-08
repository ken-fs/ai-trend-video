# AI Trend Video Toolkit

English | [中文](README.zh-CN.md)

Tools for remaking viral TikTok, YouTube Shorts and Instagram Reels trends: a clip-prep script, an AI-agent skill, and an honest list of the apps that put your face into trend videos.

> Made by the team behind [TrendTemplate](https://trendtemplate.com), one of the apps in the list below. The script and the skill work on their own; you don't need our site to use them.

- **[`trendclip.py`](trendclip.py)**: paste a TikTok / Shorts / Reels link, get the original clip cropped to 9:16 or 16:9, the original sound as MP3, every camera cut with its time, and a contact sheet. Also: one still per shot, a "trend vs me" side-by-side video, and a check of whether two videos share the same sound.
- **[`skills/trend-video`](skills/trend-video/SKILL.md)**: a skill for Claude Code, Codex and other coding agents. Ask "help me make the Wassup In A Minute video" and the agent finds the original, runs `trendclip`, names the song and picks the quickest way to make your version.
- **[AI trend video apps compared](#ai-apps-that-put-your-face-in-a-trend-video)** and a **[trend index](#trend-index)** with the song and origin of current trends.

## trendclip: get a trend clip ready to remake

Needs Python 3.9+, [ffmpeg](https://ffmpeg.org) and [yt-dlp](https://github.com/yt-dlp/yt-dlp). No pip packages.

```bash
brew install ffmpeg yt-dlp          # macOS; on Linux use your package manager or pip install yt-dlp
git clone https://github.com/ken-fs/ai-trend-video && cd ai-trend-video

python3 trendclip.py prep "https://www.tiktok.com/@nianaguerrero/video/7700194484528729345" --ratio 16:9 --short 7 --out wassup
```

```
1620x1080 15.0 s · 4 shots · cuts at 3.64 s, 7.2 s, 10.76 s
crop 1620x910 at (0,84) → 1280x720. Look at wassup/sheet.jpg to check nobody is cut off
wrote wassup/SHOTS.md and shots.json
```

What you get in the output folder:

| File | What it is |
|---|---|
| `original.mp4` | the downloaded clip, best quality available |
| `clip.mp4` / `clip.mp3` | cropped to your ratio at 720p, and the original sound |
| `clip-7s.mp4` / `clip-7s.mp3` | the first N seconds, with `--short N` |
| `sheet.jpg` | one frame every 0.5 s, to check the crop and see each move |
| `SHOTS.md` / `shots.json` | every shot with its start, end and length ([example](examples/wassup-SHOTS.md)) |

Options:

- `--ratio 9:16` (default), `16:9`, `1:1`, `4:5`, `3:4`. Cropping a wide group shot to 9:16 cuts people off; keep those 16:9.
- `--short 7` also exports the first 7 seconds. Pick a length that ends on a cut (see `SHOTS.md`).
- `--x-offset` / `--y-offset` move the crop when someone at the edge is cut off.
- `--threshold 0.25` is how big a change counts as a cut. Lower it (0.15) if a cut between two similar-looking shots is missed.
- `python3 trendclip.py cuts my_clip.mp4` prints the shot list of a file you already have.

### More commands

```bash
python3 trendclip.py frames wassup/clip.mp4 --out frames                 # one still per shot (storyboard, thumbnails, first frames)
python3 trendclip.py compare wassup/clip.mp4 my_version.mp4 --labels "Original,Me"   # "trend vs me", side by side
python3 trendclip.py compare wassup/clip.mp4 my_version.mp4 --layout stack           # one above the other
python3 trendclip.py match original.mp4 repost.mp4                       # same sound? where does one start in the other?
```

`match` compares the rhythm of the two sound tracks (bass, mids and highs separately), so it still works when a repost is re-encoded, quieter, or a few seconds shorter. Use it to find which post is the real original (reposts and AI remakes often have new footage over the old sound), or to find where a trend clip starts inside the full song. In our tests the same sound scored 0.82–1.00 and different dance tracks scored at most 0.41:

```
same sound: score 1.00; hey-boo-15s.mp3 starts 11.88 s into hey-boo-full.mp3
different sound: score 0.41
```

`compare --labels` needs an ffmpeg built with the `drawtext` filter; without it you get the same video without labels.

**Links that work:** TikTok, YouTube Shorts, Instagram Reels, Facebook, X, and most of the [sites yt-dlp supports](https://github.com/yt-dlp/yt-dlp/blob/master/supportedsites.md). Local files work too. We tested TikTok, Shorts and Reels on 14 November 2026.

**If it asks you to log in:** some TikTok posts and most YouTube videos from a busy network need a logged-in browser. Add `--cookies-from-browser chrome` (or `firefox`, `safari`, `edge`). If YouTube keeps saying "Sign in to confirm you're not a bot", [export a cookies.txt](https://github.com/yt-dlp/yt-dlp/wiki/Extractors#exporting-youtube-cookies) and pass `--cookies cookies.txt`.

Only download clips you're allowed to use, and credit the creator when you post.

## The trend-video skill

Copy the folder into your agent's skills folder:

```bash
# Claude Code
mkdir -p ~/.claude/skills && cp -r skills/trend-video ~/.claude/skills/
# Codex / other agents that read skills: copy skills/trend-video wherever they load skills from
```

Then ask things like "make the Wassup In A Minute video with my friend", "what song is the Hotline Bling dance trend", or paste a link and say "I want to do this one". The skill tells the agent to find the real original (not a repost), get the song right (trend names are often misheard lyrics), run `trendclip`, then suggest filming it, editing it in CapCut, or an AI face swap, and go through a short checklist before posting (format, caption, credits, AI label).

## AI apps that put your face in a trend video

Checked on each app's own pages on 14 November 2026. Prices change, so check before you buy.

| App | How it works | Price on its site |
|---|---|---|
| [TrendTemplate](https://trendtemplate.com) (ours) | Upload 1–3 photos (pets on many templates). You get the real original clip with your face and its original sound, 5–30 s, 720p, no watermark. 2 free still previews per template before you pay (since 24 November 2026); failed renders refund the credits. | Credit packs: USD 4.99 (5 credits, one short clip), 9.99 (15, one full-length video), 19.99, 49.99. Credits don't expire. |
| [Jump on the Trend](https://jumponthetrend.app) | Trend templates with a free preview before you pay. | USD 6.99 for 100 credits; Pro USD 19.99/month for 300 credits. |
| [ViralRemix](https://viralremix.org) | Trend templates, many anime-style takes of each trend. | About USD 9.90 per video; packs of 4 for USD 29, 8 for USD 49. |
| [Starrd](https://www.getstarrd.app) | Trend templates, 1–3 people, pets on some. | Credit packs from USD 4.99 for 100 credits; the Wassup In A Minute template costs 150 credits. |
| [Flowlio](https://flowlioai.com) | Trend templates in 480p, 720p or 1080p. | Priced in credits (the Wassup In A Minute template: 600 credits at 480p on sale, 1,600 at 720p); no USD price on the template page. |
| [MakeViral](https://www.makeviral.ai) | A large template catalog, new trends almost daily. | Priced in credits per template; no USD price on the template page. |
| [CapCut](https://www.capcut.com) | User-made templates for most trends: you add your own photos or clips and it cuts them to the beat. | Free templates plus a paid Pro plan. |

Pick by what you want: your own photos and clips cut to the trend (CapCut), your face in the trend clip with its sound (TrendTemplate and the template sites above), or a free preview before paying (Jump on the Trend, TrendTemplate).

## Trend index

Current trends on TrendTemplate, each with a page that answers the usual questions (what the song is, who started it, how to make it). Lengths are the template lengths (short cut / full clip). Newest first; this table is regenerated every day from TrendTemplate's public template API (`scripts/sync-index.mjs`). For the trends people are remaking with AI right now, see the daily [TikTok AI trends ranking](https://trendtemplate.com/tiktok-ai-trends).

<!-- trend-index:start -->
| Trend | Length | People | Guides |
|---|---|---|---|
| [Angry Dance Filter AI Video Generator](https://trendtemplate.com/angry-dance-filter-ai) (Bad Times AI, Angry Dance AI, Bad Times kitchen rant, Imael Angel Bad Times trend) | 9 s | 1 | [How to](https://trendtemplate.com/angry-dance-filter-ai/how-to) · [Where it started](https://trendtemplate.com/angry-dance-filter-ai/trend) · [Song](https://trendtemplate.com/angry-dance-filter-ai/song) · [Angry Dance Filter AI Prompt (Copy-Paste)](https://trendtemplate.com/angry-dance-filter-ai/prompt) · [Angry Dance Filter Apps & Sites Compared](https://trendtemplate.com/angry-dance-filter-ai/apps) |
| [Baby Doll Dance AI Video Generator](https://trendtemplate.com/baby-doll-dance-ai) (Babydoll Dance AI, Jamie Miller Babydoll dance trend, Black suit duo dance AI, Baby Doll TikTok dance filter) | 7 s / 12 s | 1–2 | [How to](https://trendtemplate.com/baby-doll-dance-ai/how-to) · [Where it started](https://trendtemplate.com/baby-doll-dance-ai/trend) · [Song](https://trendtemplate.com/baby-doll-dance-ai/song) · [Baby Doll Dance AI Prompt (Copy-Paste)](https://trendtemplate.com/baby-doll-dance-ai/prompt) · [Baby Doll Dance AI Apps & Sites Compared](https://trendtemplate.com/baby-doll-dance-ai/apps) |
| [Werewolf Selfie AI Video Generator](https://trendtemplate.com/werewolf-selfie-ai) (Werewolf Selfie AI, Giant wolf selfie trend, Snow forest werewolf AI, Glowing eyes wolf selfie) | 9 s | 1 | [How to](https://trendtemplate.com/werewolf-selfie-ai/how-to) · [Where it started](https://trendtemplate.com/werewolf-selfie-ai/trend) · [Song](https://trendtemplate.com/werewolf-selfie-ai/song) · [Werewolf Selfie AI Prompt (Copy-Paste)](https://trendtemplate.com/werewolf-selfie-ai/prompt) · [Werewolf Selfie AI Apps & Sites Compared](https://trendtemplate.com/werewolf-selfie-ai/apps) |
| [Toy Car to Real Car AI Video Generator](https://trendtemplate.com/toy-car-to-real-car-ai) (Toy car to real car transition, Train window car AI trend, Miniature car to real car AI, Toy car transition AI video) | 9 s | 1 | [How to](https://trendtemplate.com/toy-car-to-real-car-ai/how-to) · [Where it started](https://trendtemplate.com/toy-car-to-real-car-ai/trend) · [Song](https://trendtemplate.com/toy-car-to-real-car-ai/song) · [Toy Car to Real Car AI Video Prompts](https://trendtemplate.com/toy-car-to-real-car-ai/prompt) · [Toy Car to Real Car AI Apps Compared](https://trendtemplate.com/toy-car-to-real-car-ai/apps) |
| [APT AI Video Generator](https://trendtemplate.com/apt-ai-video) (APT AI video trend, Rosé and Bruno Mars AI video, APT dance AI, APT pink studio AI template) | 7 s / 12 s | 1–2 | [How to](https://trendtemplate.com/apt-ai-video/how-to) · [Where it started](https://trendtemplate.com/apt-ai-video/trend) · [Song](https://trendtemplate.com/apt-ai-video/song) · [APT AI Video Prompt (Copy-Paste Pink Studio Prompts)](https://trendtemplate.com/apt-ai-video/prompt) · [APT AI Video Apps Compared (December 2026)](https://trendtemplate.com/apt-ai-video/apps) |
| [Drake Burning Bridges AI Video Generator](https://trendtemplate.com/drake-burning-bridges-ai) (Burning Bridges AI, Drake Burning Bridges meme, Burning Bridges AI video, Drake chandelier party meme) | 8 s | 1 | [How to](https://trendtemplate.com/drake-burning-bridges-ai/how-to) · [Where it started](https://trendtemplate.com/drake-burning-bridges-ai/trend) · [Song](https://trendtemplate.com/drake-burning-bridges-ai/song) · [Drake Burning Bridges AI Prompt (Copy-Paste Guide)](https://trendtemplate.com/drake-burning-bridges-ai/prompt) · [Drake Burning Bridges AI Apps Compared (Dec 2026)](https://trendtemplate.com/drake-burning-bridges-ai/apps) |
| [Tsundere Hmph AI Video Generator](https://trendtemplate.com/tsundere-hmph-ai) (Tsundere Hmph dance, Tsundere stomp, Tsundere dance trend, Natsuki stomp) | 8 s | 1 | [How to](https://trendtemplate.com/tsundere-hmph-ai/how-to) · [Where it started](https://trendtemplate.com/tsundere-hmph-ai/trend) · [Song](https://trendtemplate.com/tsundere-hmph-ai/song) |
| [Supermodel SZA Overlay AI Video Generator](https://trendtemplate.com/supermodel-sza-overlay-ai) (SZA Supermodel overlay, SZA two screen video, SZA two screen trend, Supermodel SZA trend) | 7 s / 15 s | 1 | [How to](https://trendtemplate.com/supermodel-sza-overlay-ai/how-to) · [Where it started](https://trendtemplate.com/supermodel-sza-overlay-ai/trend) · [Song](https://trendtemplate.com/supermodel-sza-overlay-ai/song) |
| [Goodbye 2026 Welcome 2027 AI Video Generator](https://trendtemplate.com/goodbye-2026-welcome-2027-ai) (Goodbye 2026 Hello 2027, Step Into 2027, 2026 vs 2027, Burn 2026 trend) | 9 s | 1 | [How to](https://trendtemplate.com/goodbye-2026-welcome-2027-ai/how-to) · [Where it started](https://trendtemplate.com/goodbye-2026-welcome-2027-ai/trend) |
| [Goodbye 2026 Hello 2027 AI Video Generator](https://trendtemplate.com/goodbye-2026-hello-2027-ai) (Goodbye 2026 Welcome 2027, Hello 2027, 2026 to 2027, Hola 2027) | 9 s | 1 | — |
| [One Day I'll Just Be a Memory AI Video Generator](https://trendtemplate.com/one-day-i-will-be-just-a-memory-ai) (One Day I'll Just Be a Memory, Just a Memory trend, One day I will be just a memory trend, dissolve filter) | 9 s | 1 | [How to](https://trendtemplate.com/one-day-i-will-be-just-a-memory-ai/how-to) · [Where it started](https://trendtemplate.com/one-day-i-will-be-just-a-memory-ai/trend) · [Song](https://trendtemplate.com/one-day-i-will-be-just-a-memory-ai/song) |
| [Icy Blue Snowflake AI Video Generator](https://trendtemplate.com/icy-blue-snowflake-ai) (Icy Blue Snowflake trend, Blue Snowflake Portrait, blowing snowflake AI trend, icy blue selective color portrait) | 8 s | 1 | [How to](https://trendtemplate.com/icy-blue-snowflake-ai/how-to) · [Where it started](https://trendtemplate.com/icy-blue-snowflake-ai/trend) · [Song](https://trendtemplate.com/icy-blue-snowflake-ai/song) |
| [Substitute Teacher AI Video Generator](https://trendtemplate.com/substitute-teacher-ai) (A-A-ron meme, You done messed up A-A-ron, Key and Peele substitute teacher, Mr. Garvey substitute teacher) | 6 s / 28 s | 1–2 | [How to](https://trendtemplate.com/substitute-teacher-ai/how-to) · [Key & Peele Substitute Teacher Episode](https://trendtemplate.com/substitute-teacher-ai/episode) · [Substitute Teacher Names: Full Roll Call](https://trendtemplate.com/substitute-teacher-ai/names) · [Who Plays Aaron in Substitute Teacher?](https://trendtemplate.com/substitute-teacher-ai/aaron) |
| [Shake It Off Dance AI Video Generator](https://trendtemplate.com/shake-it-off-dance-ai) (Shake It Off dance trend, Shake It Off trio dance, Shake It Off subway dance, Shake It Off metro dance) | 7 s / 13 s | 1–3 | [How to](https://trendtemplate.com/shake-it-off-dance-ai/how-to) · [Where it started](https://trendtemplate.com/shake-it-off-dance-ai/trend) · [Song](https://trendtemplate.com/shake-it-off-dance-ai/song) · [Shake It Off Dance: Is It Adam Sandler?](https://trendtemplate.com/shake-it-off-dance-ai/adam-sandler) |
| [Home Alone New York Prank AI](https://trendtemplate.com/home-alone-new-york-prank-ai) (Home Alone AI trend, Home Alone New York prank, Home Alone NY trend, Home Alone 2 AI trend) | 8 s / 10 s | 1 | [How to](https://trendtemplate.com/home-alone-new-york-prank-ai/how-to) · [Where it started](https://trendtemplate.com/home-alone-new-york-prank-ai/trend) |
| [Champagne Birthday AI Trend](https://trendtemplate.com/champagne-birthday-ai) (Champagne Birthday trend, Birthday Champagne trend, Champagne pop birthday trend, It's Raining Men birthday trend) | 6 s / 10 s | 1 | [How to](https://trendtemplate.com/champagne-birthday-ai/how-to) · [Where it started](https://trendtemplate.com/champagne-birthday-ai/trend) |
| [Touch My Body AI: Flooded Rooftop Dance](https://trendtemplate.com/touch-my-body-ai) (Touch My Body AI, Touch My Body dance trend, Touch My Body rooftop dance, Mariah Carey Touch My Body dance) | 7 s / 15 s | 1–2 | [How to](https://trendtemplate.com/touch-my-body-ai/how-to) · [Where it started](https://trendtemplate.com/touch-my-body-ai/trend) · [Song](https://trendtemplate.com/touch-my-body-ai/song) |
| [Drunk Santa AI: Trash Can Fail](https://trendtemplate.com/drunk-santa-ai) (Drunk Santa AI, Drunk Santa meme, Drunk Santa trash can trend, Ebrio junto a Santa) | 7 s / 10 s | 1 | [How to](https://trendtemplate.com/drunk-santa-ai/how-to) · [Where it started](https://trendtemplate.com/drunk-santa-ai/trend) |
| [Red Carpet Dance AI: Roll Out & Dance](https://trendtemplate.com/red-carpet-dance-ai) (Red Carpet Dance AI, Red Carpet Rollout, I Wanna Take You Away Red Carpet, Duke Dennis Red Carpet meme) | 6 s / 10 s | 1–2 | [How to](https://trendtemplate.com/red-carpet-dance-ai/how-to) · [Where it started](https://trendtemplate.com/red-carpet-dance-ai/trend) |
| [Will Byers Dance AI: Retro Hip Sway](https://trendtemplate.com/will-byers-dance-ai) (Will Byers dance, Will Byers dancing meme, Will Byers VR dance, Bouncy Heart hip dance) | 6 s / 10 s | 1 | [How to](https://trendtemplate.com/will-byers-dance-ai/how-to) · [Where it started](https://trendtemplate.com/will-byers-dance-ai/trend) |
| [Villain Trend AI: Spin, Lean, Smirk](https://trendtemplate.com/villain-trend-ai) (Villain Trend AI, Villain Chair Trend, POV you're the villain chair meme, Well well well chair lean meme) | 7 s / 10 s | 1 | [How to](https://trendtemplate.com/villain-trend-ai/how-to) · [Where it started](https://trendtemplate.com/villain-trend-ai/trend) |
| [Glove Knock: Boxing Glove AI](https://trendtemplate.com/glove-knock-ai) (Glove Knock effect, Glove Knock filter, boxing glove effect, boxing glove filter) | 6 s / 10 s | 1 | [How to](https://trendtemplate.com/glove-knock-ai/how-to) · [Where it started](https://trendtemplate.com/glove-knock-ai/trend) |
| [Heaven Hug AI: One More Hug](https://trendtemplate.com/heaven-hug-ai) (Heaven Hug AI trend, heaven reunion hug, heavenly reunion, hug from heaven AI) | 6 s / 10 s | 1–2 | [How to](https://trendtemplate.com/heaven-hug-ai/how-to) · [Where it started](https://trendtemplate.com/heaven-hug-ai/trend) |
| [Christmas Ice Queen AI Video](https://trendtemplate.com/christmas-ice-queen-ai) (Christmas Ice Queen AI trend, Ice Queen Filter, Christmas Ice Queen Template, Winter triple portrait) | 6 s / 10 s | 1 | [How to](https://trendtemplate.com/christmas-ice-queen-ai/how-to) · [Where it started](https://trendtemplate.com/christmas-ice-queen-ai/trend) |
| [Banana Leaf Flying AI: Fly Over Crocodiles](https://trendtemplate.com/banana-leaf-flying-ai) (Banana Leaf Flying AI trend, Flying with banana leaves, Banana leaf wings, Banana Leaf Glider) | 6 s / 10 s | 1 | [How to](https://trendtemplate.com/banana-leaf-flying-ai/how-to) · [Where it started](https://trendtemplate.com/banana-leaf-flying-ai/trend) |
| [Hand of God AI: God Picked Me Up](https://trendtemplate.com/hand-of-god-ai) (Hand of God AI trend, God literally picked me up, God picked me up trend, Wait for the hand of God) | 6 s / 10 s | 1 | [How to](https://trendtemplate.com/hand-of-god-ai/how-to) · [Where it started](https://trendtemplate.com/hand-of-god-ai/trend) |
| [365 Elevator AI Video Generator](https://trendtemplate.com/365-elevator-ai) (365 elevator scene, 365 elevator trend, 365 Sampagne elevator, 365 Sampagne elevator AI) | 7 s / 14 s | 1–2 | [How to](https://trendtemplate.com/365-elevator-ai/how-to) · [Where it started](https://trendtemplate.com/365-elevator-ai/trend) |
| [C Is For Cherry AI: Spell It in ASL](https://trendtemplate.com/c-is-for-cherry-ai) (C is for cherry trend, C is for cherry sign language, C is for cherry ASL, cherry ASL fingerspelling) | 8 s / 16 s | 1 | [How to](https://trendtemplate.com/c-is-for-cherry-ai/how-to) · [Where it started](https://trendtemplate.com/c-is-for-cherry-ai/trend) |
| [The Box AI: 2020 President Candidate](https://trendtemplate.com/the-box-ai) (2020 President Candidate, I'm a 2020 President Candidate, The Box AI trend, The Box Roddy Ricch AI) | 8 s / 14 s | 1 | [How to](https://trendtemplate.com/the-box-ai/how-to) · [Where it started](https://trendtemplate.com/the-box-ai/trend) |
| [Perhaps Not AI: White Chicks Scene](https://trendtemplate.com/perhaps-not-ai) (White Chicks Perhaps Not, Perhaps Not White Chicks, Perhaps Not meme, White Chicks restaurant scene) | 8 s / 24 s | 1–2 | [How to](https://trendtemplate.com/perhaps-not-ai/how-to) · [Where it started](https://trendtemplate.com/perhaps-not-ai/trend) |
| [Huss Huss Huss AI: In This Town Lip Sync](https://trendtemplate.com/huss-huss-huss-ai) (In This Town, In This Town Everybody Goes Out Partying Except Me, In This Town Huss Huss Huss, Huss Huss Huss meme) | 7 s / 15 s | 1 | [How to](https://trendtemplate.com/huss-huss-huss-ai/how-to) · [Where it started](https://trendtemplate.com/huss-huss-huss-ai/trend) |
| [Waiting On My Fries AI Trend](https://trendtemplate.com/waiting-on-my-fries-ai) (Still Waiting On My Fries, Excuse Me I'm Still Waiting For My Fries, Still Waiting For My Fries, He's Hitting That) | 10 s / 23 s | 1–2 | [How to](https://trendtemplate.com/waiting-on-my-fries-ai/how-to) · [Where it started](https://trendtemplate.com/waiting-on-my-fries-ai/trend) |
| [Cartoon Vlogmas Intro AI](https://trendtemplate.com/vlogmas-intro-ai) (Welcome to Vlogmas intro, cartoon Vlogmas intro, hand-drawn Vlogmas intro, Vlogmas intro template) | 7 s / 11 s | 1 | [How to](https://trendtemplate.com/vlogmas-intro-ai/how-to) · [Where it started](https://trendtemplate.com/vlogmas-intro-ai/trend) |
| [Frozen Viking Warrior AI Trend](https://trendtemplate.com/frozen-viking-warrior-ai) (AI Frozen Viking Warrior effect, Viking filter, AI Nordic Ice Warrior effect, Frozen Viking Warrior trend) | 8 s | 1 | [How to](https://trendtemplate.com/frozen-viking-warrior-ai/how-to) · [Where it started](https://trendtemplate.com/frozen-viking-warrior-ai/trend) |
| [Boom Clap Trend AI](https://trendtemplate.com/boom-clap-confetti-cannon-ai) (Boom Clap trend, Boom Clap challenge, Boom Clap confetti cannon, Confetti cannon trend) | 6 s / 12 s | 1 | [How to](https://trendtemplate.com/boom-clap-confetti-cannon-ai/how-to) |
| [Boom Clap Confetti AI Trend](https://trendtemplate.com/boom-clap-confetti-ai) (Boom Clap confetti vibe, Boom Clap trend, Boom Clap TikTok trend, Boom Clap AI trend) | 6 s / 13 s | 1 | [How to](https://trendtemplate.com/boom-clap-confetti-ai/how-to) · [Where it started](https://trendtemplate.com/boom-clap-confetti-ai/trend) · [Song](https://trendtemplate.com/boom-clap-confetti-ai/song) |
| [No I Ain't Crazy YB AI Trend](https://trendtemplate.com/no-i-aint-crazy-yb-ai) (No I ain't crazy YB, No I ain't crazy AI trend, No I ain't crazy I'm a 38 baby, 38 Baby AI trend) | 6 s / 12 s | 1 | [How to](https://trendtemplate.com/no-i-aint-crazy-yb-ai/how-to) · [Where it started](https://trendtemplate.com/no-i-aint-crazy-yb-ai/trend) · [Song](https://trendtemplate.com/no-i-aint-crazy-yb-ai/song) |
| [Goodbye GTA 5 AI Video](https://trendtemplate.com/gta-5-goodbye-ai) (GTA 5 goodbye, GTA 5 farewell, Goodbye GTA 5 AI trend, GTA 5 goodbye AI video) | 10 s / 30 s | 1–2 | [How to](https://trendtemplate.com/gta-5-goodbye-ai/how-to) · [Where it started](https://trendtemplate.com/gta-5-goodbye-ai/trend) · [Song](https://trendtemplate.com/gta-5-goodbye-ai/song) |
| [Christmas Photobooth AI](https://trendtemplate.com/christmas-photobooth-ai) (Christmas photo booth trend, Last Christmas photobooth trend, Photobooth trend, Photobooth trend couple) | 7 s / 15 s | 1–2 | [How to](https://trendtemplate.com/christmas-photobooth-ai/how-to) · [Where it started](https://trendtemplate.com/christmas-photobooth-ai/trend) · [Song](https://trendtemplate.com/christmas-photobooth-ai/song) |
| [Pterodactyl Juárez AI](https://trendtemplate.com/pterodactyl-juarez-ai) (Mexico Pterodactyl, Pterodactyl Mexico, Mexican Pterodactyl, Pterodáctilo de Juárez) | 7 s / 10 s | 1 | [Where it started](https://trendtemplate.com/pterodactyl-juarez-ai/trend) · ["Ya Lo Agarré" Pterodactyl Meme: What It Means](https://trendtemplate.com/pterodactyl-juarez-ai/ya-lo-agarre) · [How to](https://trendtemplate.com/pterodactyl-juarez-ai/how-to) |
| [Santa Nice List AI](https://trendtemplate.com/santa-nice-list-ai) (Santa's Nice List video, Nice List AI, Santa nice list trend, Santa checking his list) | 7 s / 12 s | 1 + pets | [How to](https://trendtemplate.com/santa-nice-list-ai/how-to) · [Where it started](https://trendtemplate.com/santa-nice-list-ai/trend) · [Santa Nice List for Pets: Put Your Dog or Cat on the List](https://trendtemplate.com/santa-nice-list-ai/pets) |
| [Jingle Bell Brazil Dance AI](https://trendtemplate.com/jingle-bell-brazil-dance-ai) (Jingle Bell x Brazil, Jingle Bell Rock Brazil, Christmas x Brazil dance, Christmas Brazilian dance) | 7 s / 15 s | 1–3 | [Song](https://trendtemplate.com/jingle-bell-brazil-dance-ai/song) · [Where it started](https://trendtemplate.com/jingle-bell-brazil-dance-ai/trend) · [How to](https://trendtemplate.com/jingle-bell-brazil-dance-ai/how-to) |
| [Snowman Dance AI](https://trendtemplate.com/snowman-dance-ai) (Sia Snowman dance, Snowman dance trend, TikTok Snowman dance, Snowman dance couple) | 6 s / 12 s | 1–2 | [Song](https://trendtemplate.com/snowman-dance-ai/song) · [How to](https://trendtemplate.com/snowman-dance-ai/how-to) · [Snowman Dance Tutorial: The Couples Steps, Part by Part](https://trendtemplate.com/snowman-dance-ai/tutorial) |
| [Santa Hug AI](https://trendtemplate.com/santa-hug-ai) (Hug with Santa, AI Santa hug, Santa's warm hug, Santa Claus hug) | 7 s / 12 s | 1 | [How to](https://trendtemplate.com/santa-hug-ai/how-to) · [Where it started](https://trendtemplate.com/santa-hug-ai/trend) · [Santa Hug Video as a Christmas Card: Ways to Send It](https://trendtemplate.com/santa-hug-ai/christmas-card) |
| [Santa Caught on Camera AI](https://trendtemplate.com/santa-caught-on-camera-ai) (Catch Santa on camera, Santa caught on security camera, Santa security camera footage, Santa caught on camera in house) | 7 s / 15 s | 1 | [How to](https://trendtemplate.com/santa-caught-on-camera-ai/how-to) · [Santa Caught on Camera at Home: Christmas Morning Ideas](https://trendtemplate.com/santa-caught-on-camera-ai/christmas-morning) · [Santa Caught on Camera Free? Apps vs AI Video Compared](https://trendtemplate.com/santa-caught-on-camera-ai/app) |
| [Nutcracker Soldier Dance AI](https://trendtemplate.com/nutcracker-soldier-dance-ai) (Toy soldier dance, Nutcracker toy soldier dance, Nutcracker march, Toy soldier march) | 7 s / 15 s | 1–2 | [Nutcracker Soldier Dance Music: Trepak, Not the March](https://trendtemplate.com/nutcracker-soldier-dance-ai/music) · [How to](https://trendtemplate.com/nutcracker-soldier-dance-ai/how-to) |
| [Dancing Snowman AI](https://trendtemplate.com/dancing-snowman-ai) (Snowman costume dance, Snowman dance costume, Baile muñeco de nieve) | 7 s / 12 s | 1 | [Where it started](https://trendtemplate.com/dancing-snowman-ai/trend) · [How to](https://trendtemplate.com/dancing-snowman-ai/how-to) · [Dancing Snowman Christmas Card and Family Chat Ideas](https://trendtemplate.com/dancing-snowman-ai/christmas-card) |
| [Give It All to Me AI Trend](https://trendtemplate.com/give-it-all-to-me-ai) (Give It All AI trend, BigXthaPlug AI trend, Give It All BigXthaPlug, From The Block Give It All) | 6 s / 12 s | 1 + pets | [Song](https://trendtemplate.com/give-it-all-to-me-ai/song) · [How to](https://trendtemplate.com/give-it-all-to-me-ai/how-to) · [Where it started](https://trendtemplate.com/give-it-all-to-me-ai/trend) |
| [Dancing With Santa AI](https://trendtemplate.com/dancing-with-santa-ai) (Dance with Santa AI, Bailando con Santa, Baila con Santa, Bailando con Santa Claus) | 6 s / 14 s | 1–2 + pets | [Song](https://trendtemplate.com/dancing-with-santa-ai/song) · [How to](https://trendtemplate.com/dancing-with-santa-ai/how-to) · [Where it started](https://trendtemplate.com/dancing-with-santa-ai/trend) |
| [Never Let Her Pay AI Trend](https://trendtemplate.com/never-let-her-pay-ai) (You never let her pay, POV you never let her pay, Never let her pay trend, Never let her pay the bill) | 6 s / 11 s | 1–2 | [How to](https://trendtemplate.com/never-let-her-pay-ai/how-to) · [Where it started](https://trendtemplate.com/never-let-her-pay-ai/trend) |
| [Need for Speed AI Car Video](https://trendtemplate.com/need-for-speed-ai) (Need for Speed AI trend, Need for Speed car AI video, Need for Speed AI car swap, Need for Speed AI truck edit) | 7 s / 14 s | 1 | [How to](https://trendtemplate.com/need-for-speed-ai/how-to) · [What Movie Is the Need for Speed AI Trend From?](https://trendtemplate.com/need-for-speed-ai/movie) · [Where it started](https://trendtemplate.com/need-for-speed-ai/trend) |
| [Wassup In A Minute Dance AI](https://trendtemplate.com/wassup-in-a-minute-ai) (Wassup In A Minute trend, Wassup Been A Minute dance, In A Minute Wassup, Been A Minute Wassup) | 7 s / 15 s | 1–2 + pets | [How to](https://trendtemplate.com/wassup-in-a-minute-ai/how-to) · [Song](https://trendtemplate.com/wassup-in-a-minute-ai/song) · [Where it started](https://trendtemplate.com/wassup-in-a-minute-ai/trend) |
| [Waist Heart AI Trend Generator](https://trendtemplate.com/waist-heart-ai) (Waist heart trend, Waist heart pose, Waist heart hand trend, Hip heart trend) | 9 s | 1 | [How to](https://trendtemplate.com/waist-heart-ai/how-to) · [Where it started](https://trendtemplate.com/waist-heart-ai/trend) |
| [Drake Hotline Bling Dance AI](https://trendtemplate.com/drake-hotline-bling-dance-ai) (Hotline Bling Dance AI, Hotline Bling AI trend, Hotline Bling dance, Drake Hotline Bling AI) | 7 s / 14 s | 1 | [How to](https://trendtemplate.com/drake-hotline-bling-dance-ai/how-to) · [Where it started](https://trendtemplate.com/drake-hotline-bling-dance-ai/trend) · [Song](https://trendtemplate.com/drake-hotline-bling-dance-ai/song) |
| [Christmas Pajama Dance AI](https://trendtemplate.com/christmas-pajama-dance-ai) (Christmas dance pjs, Christmas PJ dance, Christmas dance trend, TikTok Christmas dance) | 7 s / 14 s | 1–2 + pets | [How to](https://trendtemplate.com/christmas-pajama-dance-ai/how-to) · [Where it started](https://trendtemplate.com/christmas-pajama-dance-ai/trend) · [Song](https://trendtemplate.com/christmas-pajama-dance-ai/song) |
| [Hey Boo Come Slide With Me AI](https://trendtemplate.com/hey-boo-come-slide-with-me-ai) (Come slide with me, Hey boo come slide with me dance, Hey boo come slide with me line dance, Hey boo come slide with me two step) | 15 s / 27 s | 1–2 + pets | [How to](https://trendtemplate.com/hey-boo-come-slide-with-me-ai/how-to) · [Where it started](https://trendtemplate.com/hey-boo-come-slide-with-me-ai/trend) · [Song](https://trendtemplate.com/hey-boo-come-slide-with-me-ai/song) |
| [Shoulder Carry Trend AI](https://trendtemplate.com/shoulder-carry-trend-ai) (I'm the One trend, Cause I'm the One trend, I'm the One dance trend, I'm the One TikTok trend) | 9 s | 1–2 + pets | [How to](https://trendtemplate.com/shoulder-carry-trend-ai/how-to) · [Where it started](https://trendtemplate.com/shoulder-carry-trend-ai/trend) |
| [I Love the Smiths AI Elevator Scene](https://trendtemplate.com/i-love-the-smiths-ai) (I said I love the Smiths, I love the Smiths trend, 500 Days of Summer elevator scene, I love the Smiths elevator scene) | 6 s / 25 s | 1–2 + pets | [How to](https://trendtemplate.com/i-love-the-smiths-ai/how-to) · [Where it started](https://trendtemplate.com/i-love-the-smiths-ai/trend) |
| [Pimpwalk Entrance AI Video Generator](https://trendtemplate.com/pimpwalk-entrance-ai) (Pimp walk entrance, Pimpwalk trend, Hold the door trend, Doorway entrance trend) | 7 s / 15 s | 1–2 + pets | [How to](https://trendtemplate.com/pimpwalk-entrance-ai/how-to) · [Where it started](https://trendtemplate.com/pimpwalk-entrance-ai/trend) |
| [Fish Cutting Meme AI Video Generator](https://trendtemplate.com/fish-cutting-meme-ai) (Precise entries meme, Fish chopping trend, Chop fish almost cut finger, Cowboy fish cutting meme) | 6 s / 10 s | 1 + pets | [How to](https://trendtemplate.com/fish-cutting-meme-ai/how-to) · [Where it started](https://trendtemplate.com/fish-cutting-meme-ai/trend) |
| [Wipe Me Down AI Dance Generator](https://trendtemplate.com/wipe-me-down-ai) (Wipe Me Down dance, Wipe Me Down trend, Wipe Me Down TikTok dance, Wipe Me Down challenge) | 6 s / 15 s | 1–2 + pets | [How to](https://trendtemplate.com/wipe-me-down-ai/how-to) · [Where it started](https://trendtemplate.com/wipe-me-down-ai/trend) |
| [Santa Couple Dance AI Video](https://trendtemplate.com/santa-couple-dance-ai) | 7 s / 15 s | 1–2 + pets | — |
| [Christmas Elf Dance AI Video](https://trendtemplate.com/elf-dance-ai) | 7 s / 15 s | 1–3 | [How to](https://trendtemplate.com/elf-dance-ai/how-to) |
| [End of Watch AI Video Generator](https://trendtemplate.com/end-of-watch-ai) (End of Watch locker scene, End of Watch locker room meme, Jake Gyllenhaal locker scene, Jake Gyllenhaal locker room meme) | 6 s / 11 s | 1–2 + pets | [End of Watch AI With a Friend: The Two-Person Version](https://trendtemplate.com/end-of-watch-ai/with-a-friend) · [Song](https://trendtemplate.com/end-of-watch-ai/song) · [Where it started](https://trendtemplate.com/end-of-watch-ai/trend) · [How to](https://trendtemplate.com/end-of-watch-ai/how-to) |
| [Hotel Lobby (Migos) AI Video Generator](https://trendtemplate.com/hotel-lobby-ai) (Migos AI video generator, Migos AI video, Migos rap duo AI, Hotel Lobby meme) | 6 s / 21 s | 1–2 + pets | [Hotel Lobby AI Prompt: Copy-Paste Prompts (Solo & Duo)](https://trendtemplate.com/hotel-lobby-ai/prompt) · [Best App for the Hotel Lobby Trend: Options Compared](https://trendtemplate.com/hotel-lobby-ai/apps) · [Where it started](https://trendtemplate.com/hotel-lobby-ai/trend) · [How to](https://trendtemplate.com/hotel-lobby-ai/how-to) |
| [Alors On Danse AI Video Generator](https://trendtemplate.com/alors-on-danse-ai) (Alors On Danse meme, Alors On Danse Jamel Debbouze, Jamel Debbouze and Stromae sketch, Alors On Danse meme template) | 6 s / 15 s | 1–2 + pets | [How to](https://trendtemplate.com/alors-on-danse-ai/how-to) |
| [Smalltown Boy AI Cat Dance Generator](https://trendtemplate.com/smalltown-boy-ai) (Smalltown Boy cats, Smalltown Boy cat dance, Smalltown Boy cat meme, Smalltown Boy meme dance) | 20 s | 1–2 + pets | [How to](https://trendtemplate.com/smalltown-boy-ai/how-to) |
| [Ozil Goal AI Video Generator](https://trendtemplate.com/ozil-goal-ai) (Ozil goal vs Ludogorets, Ozil AI goal, Ozil goal meme, Ozil goal AI template) | 10 s | 1 | [How to](https://trendtemplate.com/ozil-goal-ai/how-to) |
| [Oh You Can Make It Cap AI](https://trendtemplate.com/make-it-cap-ai) | 6 s / 12 s | 1–2 + pets | [Where it started](https://trendtemplate.com/make-it-cap-ai/trend) · [How to](https://trendtemplate.com/make-it-cap-ai/how-to) |
| [Outstanding Tiny Desk AI Video Generator](https://trendtemplate.com/tiny-desk-concert-ai) (Outstanding Tiny Desk meme, Charlie Wilson Tiny Desk AI, Charlie Wilson Tiny Desk meme, Outstanding Tiny Desk AI template) | 6 s / 19 s | 1–3 + pets | [Tiny Desk AI Band: Put 1–3 Friends in the Outstanding Set](https://trendtemplate.com/tiny-desk-concert-ai/band) · [Where it started](https://trendtemplate.com/tiny-desk-concert-ai/trend) · [How to](https://trendtemplate.com/tiny-desk-concert-ai/how-to) |
| [Dime Dime Baby AI](https://trendtemplate.com/dime-dime-baby-ai) (Dime Dime Baby dance, Dime Dime Baby TikTok, Dime Dime Baby meme) | 7 s | 1–2 + pets | [Where it started](https://trendtemplate.com/dime-dime-baby-ai/trend) · [How to](https://trendtemplate.com/dime-dime-baby-ai/how-to) |
| [Bulin 47 AI](https://trendtemplate.com/bulin-47-ai) (Dame Hombro, Bulin 47 Dame Hombro, Bulin 47 freestyle, Bulin 47 AI video) | 5 s / 30 s | 1 | [Where it started](https://trendtemplate.com/bulin-47-ai/trend) · [How to](https://trendtemplate.com/bulin-47-ai/how-to) |
<!-- trend-index:end -->

## License

MIT. See [LICENSE](LICENSE). Trend clips, songs and artwork belong to their creators; this repo only contains code and text.

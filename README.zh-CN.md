# AI 热梗视频工具包

[English](README.md) | 中文

用来翻拍 TikTok、YouTube Shorts、Instagram Reels 热梗视频的一套东西：一个原片准备脚本、一个给 AI 编程助手用的 skill，还有一份如实写的「把你的脸放进热梗视频」的工具对比。

> 由 [TrendTemplate](https://trendtemplate.com) 团队制作，下面对比表里也有我们自己的产品。脚本和 skill 不依赖我们的网站，单独就能用。

- **[`trendclip.py`](trendclip.py)**：贴一个 TikTok / Shorts / Reels 链接，拿到裁成 9:16 或 16:9 的原片、原声 MP3、每个镜头的切换时间，还有一张逐镜头预览图。另外还能每个镜头存一张图、做「原版 vs 我」的并排视频、判断两条视频是不是同一段声音。
- **[`skills/trend-video`](skills/trend-video/SKILL.md)**：给 Claude Code、Codex 等 AI 编程助手用的 skill。跟它说「帮我做 Wassup In A Minute 的视频」，它会去找原片、跑 `trendclip`、告诉你是什么歌，再给出最省事的做法。
- 下面还有 **[AI 热梗视频工具对比](#把你的脸放进热梗视频的-ai-工具)** 和 **[热梗索引](#热梗索引)**（当前热梗的歌名和来历）。

## trendclip：把热梗原片准备好

需要 Python 3.9+、[ffmpeg](https://ffmpeg.org) 和 [yt-dlp](https://github.com/yt-dlp/yt-dlp)，不用装任何 pip 包。

```bash
brew install ffmpeg yt-dlp          # macOS；Linux 用系统的包管理器，或 pip install yt-dlp
git clone https://github.com/ken-fs/ai-trend-video && cd ai-trend-video

python3 trendclip.py prep "https://www.tiktok.com/@nianaguerrero/video/7700194484528729345" --ratio 16:9 --short 7 --out wassup
```

```
1620x1080 15.0 s · 4 shots · cuts at 3.64 s, 7.2 s, 10.76 s
crop 1620x910 at (0,84) → 1280x720. Look at wassup/sheet.jpg to check nobody is cut off
wrote wassup/SHOTS.md and shots.json
```

输出文件夹里有这些：

| 文件 | 是什么 |
|---|---|
| `original.mp4` | 下载下来的原片，能拿到的最高画质 |
| `clip.mp4` / `clip.mp3` | 按你选的比例裁好、720p 的视频，和原声 |
| `clip-7s.mp4` / `clip-7s.mp3` | 加 `--short 7` 时多导出的前 7 秒 |
| `sheet.jpg` | 每 0.5 秒一帧的预览图，用来检查有没有人被裁掉、看清每个动作 |
| `SHOTS.md` / `shots.json` | 每个镜头的开始、结束时间和长度（[示例](examples/wassup-SHOTS.md)） |

参数：

- `--ratio`：`9:16`（默认）、`16:9`、`1:1`、`4:5`、`3:4`。横屏的多人画面裁成 9:16 会把两边的人裁掉，这种保留 16:9。
- `--short 7`：再导出前 7 秒。长度最好正好停在镜头切换处（看 `SHOTS.md`），停在镜头开头不到一秒会像剪错了。
- `--x-offset` / `--y-offset`：画面边上的人被裁掉时，左右 / 上下挪动裁切框。
- `--threshold 0.25`：画面变化多大算一次切换。两个镜头长得很像、没被认出来时调低到 0.15。
- `python3 trendclip.py cuts my_clip.mp4`：只看手上已有视频的镜头表。

### 其它命令

```bash
python3 trendclip.py frames wassup/clip.mp4 --out frames                 # 每个镜头存一张图（分镜、封面、首帧）
python3 trendclip.py compare wassup/clip.mp4 my_version.mp4 --labels "Original,Me"   # 「原版 vs 我」左右并排
python3 trendclip.py compare wassup/clip.mp4 my_version.mp4 --layout stack           # 上下叠放
python3 trendclip.py match original.mp4 repost.mp4                       # 是不是同一段声音？一条从另一条的第几秒开始？
```

`match` 比的是两段声音的节奏（低音、中音、高音分开比），所以转发被重新压缩、音量变小、或者短了几秒也能认出来。可以用来找哪条才是真正的原片（转发和 AI 重做常常是新画面配旧声音），或者找一段热梗从完整歌曲的第几秒开始。我们测试时，同一段声音得分 0.82–1.00，不同的舞曲最高 0.41：

```
same sound: score 1.00; hey-boo-15s.mp3 starts 11.88 s into hey-boo-full.mp3
different sound: score 0.41
```

`compare --labels` 需要 ffmpeg 带 `drawtext` 功能；没有的话会照样出片，只是不带文字标签。

**支持哪些链接**：TikTok、YouTube Shorts、Instagram Reels、Facebook、X，以及 [yt-dlp 支持的](https://github.com/yt-dlp/yt-dlp/blob/master/supportedsites.md)大多数网站，本地视频文件也行。TikTok、Shorts、Reels 我们 2026 年 11 月 14 日都实测过。

**要求登录时**：有些 TikTok 帖子、以及很多 YouTube 视频（网络繁忙时）要已登录的浏览器才能下。加上 `--cookies-from-browser chrome`（也可以是 `firefox`、`safari`、`edge`）。YouTube 一直提示「Sign in to confirm you're not a bot」的话，[导出 cookies.txt](https://github.com/yt-dlp/yt-dlp/wiki/Extractors#exporting-youtube-cookies)，再加 `--cookies cookies.txt`。

只下载你有权使用的视频，发布时注明原作者。

## trend-video skill

把文件夹复制到 AI 助手读取 skill 的目录：

```bash
# Claude Code
mkdir -p ~/.claude/skills && cp -r skills/trend-video ~/.claude/skills/
# Codex 或其它支持 skill 的助手：把 skills/trend-video 放到它加载 skill 的位置
```

然后就可以这样问：「帮我和朋友做 Wassup In A Minute 的视频」「Hotline Bling 那个舞是什么歌」，或者直接贴一个链接说「我想做这个」。skill 里写的是 AI 该怎么做：先找到真正的原片（不是转发），把歌名说对（梗名经常是把歌词听错了），跑 `trendclip`，再根据你要的给出做法：自己拍、用 CapCut 剪，或者用 AI 换脸，发布前再过一遍清单（比例、标题、注明原作者、AI 标注）。skill 本身是英文写的，你用中文问，助手照样用中文回答。

## 把你的脸放进热梗视频的 AI 工具

2026 年 11 月 14 日在各家自己的页面上核对的，价格会变，买之前再看一眼。

| 工具 | 怎么用 | 官网写的价格 |
|---|---|---|
| [TrendTemplate](https://trendtemplate.com/zh)（我们的） | 传 1–3 张照片（很多模板也能用宠物），拿到换上你的脸、带原声的真实原片，5–30 秒，720p，无水印。付款前每个模板可以免费预览 2 次（2026 年 11 月 24 日起）；生成失败积分自动退回。 | 积分包：USD 4.99（5 积分，一条短版）、9.99（15 积分，一条完整版）、19.99、49.99。积分不过期。 |
| [Jump on the Trend](https://jumponthetrend.app) | 热梗模板，付款前可以免费预览。 | USD 6.99 买 100 积分；Pro 每月 USD 19.99，300 积分。 |
| [ViralRemix](https://viralremix.org) | 热梗模板，很多梗有多个动漫风格版本。 | 每条约 USD 9.90；4 条 USD 29，8 条 USD 49。 |
| [Starrd](https://www.getstarrd.app) | 热梗模板，1–3 人，部分能用宠物。 | 积分包 USD 4.99 / 100 积分起；Wassup In A Minute 模板一条 150 积分。 |
| [Flowlio](https://flowlioai.com) | 热梗模板，有 480p、720p、1080p。 | 按积分收（Wassup In A Minute 模板 480p 促销价 600 积分，720p 1,600 积分）；模板页没写美元价。 |
| [MakeViral](https://www.makeviral.ai) | 模板很多，几乎每天上新梗。 | 每个模板按积分收；模板页没写美元价。 |
| [CapCut](https://www.capcut.com) | 大多数热梗都有用户做的模板：放进你自己的照片或视频，它按节拍剪好。 | 有免费模板，另有付费 Pro。 |

按你想要的选：用自己的照片和视频剪出同款（CapCut）；把你的脸换进热梗原片、带原声（TrendTemplate 和上面几家模板站）；想先免费看效果再付钱（Jump on the Trend、TrendTemplate）。

## 热梗索引

TrendTemplate 上现有的热梗，每个都有一页回答常见问题（是什么歌、谁先开始的、怎么做）。时长是模板的时长（短版 / 完整版）。按上线时间从新到旧排，这张表每天按 TrendTemplate 的公开模板接口自动重新生成（`scripts/sync-index.mjs`）。想看现在大家在用 AI 翻拍哪些梗，看每日的 [TikTok AI 热梗榜](https://trendtemplate.com/zh/tiktok-ai-trends)。

<!-- trend-index:start -->
| 热梗 | 时长 | 人数 | 攻略 |
|---|---|---|---|
| [2026 vs 2027 Handshake AI Video Generator](https://trendtemplate.com/zh/2026-vs-2027-handshake-ai) | 9 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/2026-vs-2027-handshake-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/2026-vs-2027-handshake-ai/trend) · [Origin of the 2026 vs 2027 Handshake New Year AI Meme](https://trendtemplate.com/zh/2026-vs-2027-handshake-ai/origin) |
| [2027 Is Coming Buddy AI Video Generator](https://trendtemplate.com/zh/2027-is-coming-buddy-ai) | 14 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/2027-is-coming-buddy-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/2027-is-coming-buddy-ai/trend) · [是什么歌](https://trendtemplate.com/zh/2027-is-coming-buddy-ai/song) |
| [Avengers Doomsday Incursion Sky AI Video Generator](https://trendtemplate.com/zh/avengers-doomsday-incursion-sky-ai) | 11 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/avengers-doomsday-incursion-sky-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/avengers-doomsday-incursion-sky-ai/trend) · [是什么歌](https://trendtemplate.com/zh/avengers-doomsday-incursion-sky-ai/song) |
| [IShowSpeed Chinese Dance AI Video Generator](https://trendtemplate.com/zh/ishowspeed-chinese-dance-ai) | 13 秒 | 1–2 人 | [怎么做](https://trendtemplate.com/zh/ishowspeed-chinese-dance-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/ishowspeed-chinese-dance-ai/trend) · [是什么歌](https://trendtemplate.com/zh/ishowspeed-chinese-dance-ai/song) |
| [Eyebrow Slit Filter AI Video Generator](https://trendtemplate.com/zh/eyebrow-slit-filter-ai) | 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/eyebrow-slit-filter-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/eyebrow-slit-filter-ai/trend) · [是什么歌](https://trendtemplate.com/zh/eyebrow-slit-filter-ai/song) |
| [Home Alone Whoopty Dance AI Video Generator](https://trendtemplate.com/zh/home-alone-whoopty-dance-ai) | 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/home-alone-whoopty-dance-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/home-alone-whoopty-dance-ai/trend) · [Origin of the Gas-Station Whoopty Holiday Dance Parody](https://trendtemplate.com/zh/home-alone-whoopty-dance-ai/origin) |
| [Can I Ride Dance AI Video Generator](https://trendtemplate.com/zh/can-i-ride-dance-ai) | 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/can-i-ride-dance-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/can-i-ride-dance-ai/trend) · [Origin of the Can I Ride Dance Challenge](https://trendtemplate.com/zh/can-i-ride-dance-ai/origin) |
| [Angel Bite Dance AI Video Generator](https://trendtemplate.com/zh/angel-bite-dance-ai) | 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/angel-bite-dance-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/angel-bite-dance-ai/trend) · [Origin of the Angel Bite Dance Challenge](https://trendtemplate.com/zh/angel-bite-dance-ai/origin) |
| [Happy New Year 2027 AI Video Generator (Mountain Summit)](https://trendtemplate.com/zh/happy-new-year-2027-ai) | 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/happy-new-year-2027-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/happy-new-year-2027-ai/trend) · [Origin of the Giant 2027 Mountain AI Trend](https://trendtemplate.com/zh/happy-new-year-2027-ai/origin) |
| [To Me, My X-Men AI Video Generator](https://trendtemplate.com/zh/to-me-my-x-men-ai) | 12 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/to-me-my-x-men-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/to-me-my-x-men-ai/trend) · [To Me, My X-Men Meme Origin Explained](https://trendtemplate.com/zh/to-me-my-x-men-ai/origin) |
| [Under Arrest Dance AI Video Generator](https://trendtemplate.com/zh/under-arrest-dance-ai) | 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/under-arrest-dance-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/under-arrest-dance-ai/trend) · [是什么歌](https://trendtemplate.com/zh/under-arrest-dance-ai/song) |
| [Police Chase AI Video Generator](https://trendtemplate.com/zh/police-chase-ai) | 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/police-chase-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/police-chase-ai/trend) · [是什么歌](https://trendtemplate.com/zh/police-chase-ai/song) |
| [Don Moretti Mafia Boss Dance AI Video Generator](https://trendtemplate.com/zh/don-moretti-mafia-boss-dance-ai) | 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/don-moretti-mafia-boss-dance-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/don-moretti-mafia-boss-dance-ai/trend) · [是什么歌](https://trendtemplate.com/zh/don-moretti-mafia-boss-dance-ai/song) |
| [Voy a Llevarte Pa PR AI Video Generator](https://trendtemplate.com/zh/voy-a-llevarte-pa-pr-ai) | 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/voy-a-llevarte-pa-pr-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/voy-a-llevarte-pa-pr-ai/trend) · [是什么歌](https://trendtemplate.com/zh/voy-a-llevarte-pa-pr-ai/song) |
| [What Does the Fox Say Hair Flip AI Video Generator](https://trendtemplate.com/zh/what-does-the-fox-say-hair-flip-ai) | 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/what-does-the-fox-say-hair-flip-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/what-does-the-fox-say-hair-flip-ai/trend) · [是什么歌](https://trendtemplate.com/zh/what-does-the-fox-say-hair-flip-ai/song) |
| [Ghost Call of Duty AI Video Generator](https://trendtemplate.com/zh/ghost-call-of-duty-ai) | 15 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/ghost-call-of-duty-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/ghost-call-of-duty-ai/trend) · [是什么歌](https://trendtemplate.com/zh/ghost-call-of-duty-ai/song) |
| [Keep the Change Pizza Delivery AI Video Generator](https://trendtemplate.com/zh/keep-the-change-pizza-delivery-ai) | 15 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/keep-the-change-pizza-delivery-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/keep-the-change-pizza-delivery-ai/trend) · [是什么歌](https://trendtemplate.com/zh/keep-the-change-pizza-delivery-ai/song) |
| [Tricycle Crashes into a Tree AI Video Generator](https://trendtemplate.com/zh/tricycle-crashes-into-a-tree-ai) | 8 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/tricycle-crashes-into-a-tree-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/tricycle-crashes-into-a-tree-ai/trend) · [是什么歌](https://trendtemplate.com/zh/tricycle-crashes-into-a-tree-ai/song) |
| [Filoso de Kane Rodriguez AI Video Generator](https://trendtemplate.com/zh/filoso-de-kane-rodriguez-ai) | 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/filoso-de-kane-rodriguez-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/filoso-de-kane-rodriguez-ai/trend) · [是什么歌](https://trendtemplate.com/zh/filoso-de-kane-rodriguez-ai/song) |
| [Theater Going Insane AI Video Generator](https://trendtemplate.com/zh/theater-going-insane-ai) | 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/theater-going-insane-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/theater-going-insane-ai/trend) · [是什么歌](https://trendtemplate.com/zh/theater-going-insane-ai/song) |
| [Sculpt Your Own Statue AI Video Generator](https://trendtemplate.com/zh/sculpt-your-own-statue-ai) | 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/sculpt-your-own-statue-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/sculpt-your-own-statue-ai/trend) · [是什么歌](https://trendtemplate.com/zh/sculpt-your-own-statue-ai/song) |
| [Pressure Makes Diamonds AI Video Generator](https://trendtemplate.com/zh/pressure-makes-diamonds-ai) | 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/pressure-makes-diamonds-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/pressure-makes-diamonds-ai/trend) · [是什么歌](https://trendtemplate.com/zh/pressure-makes-diamonds-ai/song) |
| [Sent for a Hotdog AI Video Generator](https://trendtemplate.com/zh/sent-for-a-hotdog-ai) | 8 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/sent-for-a-hotdog-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/sent-for-a-hotdog-ai/trend) · [是什么歌](https://trendtemplate.com/zh/sent-for-a-hotdog-ai/song) |
| [La Bamba New York Subway AI Video Generator](https://trendtemplate.com/zh/la-bamba-new-york-subway-ai) | 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/la-bamba-new-york-subway-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/la-bamba-new-york-subway-ai/trend) · [是什么歌](https://trendtemplate.com/zh/la-bamba-new-york-subway-ai/song) |
| [Patrick Dance AI Video Generator](https://trendtemplate.com/zh/patrick-dance-ai) | 8 秒 | 1–2 人 | [怎么做](https://trendtemplate.com/zh/patrick-dance-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/patrick-dance-ai/trend) · [是什么歌](https://trendtemplate.com/zh/patrick-dance-ai/song) |
| [Leaving My Old Self in 2026 AI Video Generator](https://trendtemplate.com/zh/leaving-my-old-self-in-2026-ai) | 15 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/leaving-my-old-self-in-2026-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/leaving-my-old-self-in-2026-ai/trend) · [是什么歌](https://trendtemplate.com/zh/leaving-my-old-self-in-2026-ai/song) |
| [Black and White Christmas Lights Portrait AI Video Generator](https://trendtemplate.com/zh/black-and-white-christmas-lights-portrait-ai) | 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/black-and-white-christmas-lights-portrait-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/black-and-white-christmas-lights-portrait-ai/trend) · [是什么歌](https://trendtemplate.com/zh/black-and-white-christmas-lights-portrait-ai/song) |
| [Head Bop AI Video Generator](https://trendtemplate.com/zh/head-bop-ai) | 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/head-bop-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/head-bop-ai/trend) |
| [Steering Wheel Outfit Change AI Video Generator](https://trendtemplate.com/zh/steering-wheel-outfit-change-ai) | 9 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/steering-wheel-outfit-change-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/steering-wheel-outfit-change-ai/trend) |
| [Soy Adicto al Peligro AI Video Generator](https://trendtemplate.com/zh/soy-adicto-al-peligro-ai) | 9 秒 | 1 人 | [是什么歌](https://trendtemplate.com/zh/soy-adicto-al-peligro-ai/song) · [来历和时间线](https://trendtemplate.com/zh/soy-adicto-al-peligro-ai/trend) · [怎么做](https://trendtemplate.com/zh/soy-adicto-al-peligro-ai/how-to) |
| [Super Idol AI Video Generator](https://trendtemplate.com/zh/super-idol-ai) | 7 秒 / 14 秒 | 1–2 人 | [怎么做](https://trendtemplate.com/zh/super-idol-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/super-idol-ai/trend) · [是什么歌](https://trendtemplate.com/zh/super-idol-ai/song) · [Super Idol AI Apps & Sites Compared](https://trendtemplate.com/zh/super-idol-ai/apps) |
| [Pixar Snow Globe AI Video Generator](https://trendtemplate.com/zh/pixar-snow-globe-ai) | 9 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/pixar-snow-globe-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/pixar-snow-globe-ai/trend) · [Pixar Snow Globe AI Apps & Sites Compared](https://trendtemplate.com/zh/pixar-snow-globe-ai/apps) |
| [Elf on the Shelf Moving AI Video Generator](https://trendtemplate.com/zh/elf-on-the-shelf-moving-ai) | 9 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/elf-on-the-shelf-moving-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/elf-on-the-shelf-moving-ai/trend) |
| [Snow Trampoline AI Video Generator](https://trendtemplate.com/zh/snow-trampoline-ai) | 9 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/snow-trampoline-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/snow-trampoline-ai/trend) |
| [Angry Dance Filter AI Video Generator](https://trendtemplate.com/zh/angry-dance-filter-ai) | 9 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/angry-dance-filter-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/angry-dance-filter-ai/trend) · [是什么歌](https://trendtemplate.com/zh/angry-dance-filter-ai/song) · [Angry Dance Filter AI Prompt (Copy-Paste)](https://trendtemplate.com/zh/angry-dance-filter-ai/prompt) · [Angry Dance Filter Apps & Sites Compared](https://trendtemplate.com/zh/angry-dance-filter-ai/apps) |
| [Baby Doll Dance AI Video Generator](https://trendtemplate.com/zh/baby-doll-dance-ai) | 7 秒 / 12 秒 | 1–2 人 | [怎么做](https://trendtemplate.com/zh/baby-doll-dance-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/baby-doll-dance-ai/trend) · [是什么歌](https://trendtemplate.com/zh/baby-doll-dance-ai/song) · [Baby Doll Dance AI Prompt (Copy-Paste)](https://trendtemplate.com/zh/baby-doll-dance-ai/prompt) · [Baby Doll Dance AI Apps & Sites Compared](https://trendtemplate.com/zh/baby-doll-dance-ai/apps) |
| [Werewolf Selfie AI Video Generator](https://trendtemplate.com/zh/werewolf-selfie-ai) | 9 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/werewolf-selfie-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/werewolf-selfie-ai/trend) · [是什么歌](https://trendtemplate.com/zh/werewolf-selfie-ai/song) · [Werewolf Selfie AI Prompt (Copy-Paste)](https://trendtemplate.com/zh/werewolf-selfie-ai/prompt) · [Werewolf Selfie AI Apps & Sites Compared](https://trendtemplate.com/zh/werewolf-selfie-ai/apps) |
| [Toy Car to Real Car AI Video Generator](https://trendtemplate.com/zh/toy-car-to-real-car-ai) | 9 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/toy-car-to-real-car-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/toy-car-to-real-car-ai/trend) · [是什么歌](https://trendtemplate.com/zh/toy-car-to-real-car-ai/song) · [Toy Car to Real Car AI Video Prompts](https://trendtemplate.com/zh/toy-car-to-real-car-ai/prompt) · [Toy Car to Real Car AI Apps Compared](https://trendtemplate.com/zh/toy-car-to-real-car-ai/apps) |
| [APT AI Video Generator](https://trendtemplate.com/zh/apt-ai-video) | 8 秒 / 15 秒 | 1–2 人 | [怎么做](https://trendtemplate.com/zh/apt-ai-video/how-to) · [来历和时间线](https://trendtemplate.com/zh/apt-ai-video/trend) · [是什么歌](https://trendtemplate.com/zh/apt-ai-video/song) · [APT AI Video Prompt (Copy-Paste 16:9 Pink Studio Prompts)](https://trendtemplate.com/zh/apt-ai-video/prompt) · [APT AI Video Apps Compared (December 2026)](https://trendtemplate.com/zh/apt-ai-video/apps) |
| [Drake Burning Bridges AI Video Generator](https://trendtemplate.com/zh/drake-burning-bridges-ai) | 8 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/drake-burning-bridges-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/drake-burning-bridges-ai/trend) · [是什么歌](https://trendtemplate.com/zh/drake-burning-bridges-ai/song) · [Drake Burning Bridges AI Prompt (Copy-Paste Guide)](https://trendtemplate.com/zh/drake-burning-bridges-ai/prompt) · [Drake Burning Bridges AI Apps Compared (Dec 2026)](https://trendtemplate.com/zh/drake-burning-bridges-ai/apps) |
| [Tsundere Hmph AI Video Generator](https://trendtemplate.com/zh/tsundere-hmph-ai) | 8 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/tsundere-hmph-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/tsundere-hmph-ai/trend) · [是什么歌](https://trendtemplate.com/zh/tsundere-hmph-ai/song) |
| [Supermodel SZA Overlay AI Video Generator](https://trendtemplate.com/zh/supermodel-sza-overlay-ai) | 7 秒 / 15 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/supermodel-sza-overlay-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/supermodel-sza-overlay-ai/trend) · [是什么歌](https://trendtemplate.com/zh/supermodel-sza-overlay-ai/song) |
| [Goodbye 2026 Welcome 2027 AI Video Generator](https://trendtemplate.com/zh/goodbye-2026-welcome-2027-ai) | 9 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/goodbye-2026-welcome-2027-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/goodbye-2026-welcome-2027-ai/trend) |
| [Goodbye 2026 Hello 2027 AI Video Generator](https://trendtemplate.com/zh/goodbye-2026-hello-2027-ai) | 9 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/goodbye-2026-hello-2027-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/goodbye-2026-hello-2027-ai/trend) |
| [One Day I'll Just Be a Memory AI Video Generator](https://trendtemplate.com/zh/one-day-i-will-be-just-a-memory-ai) | 9 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/one-day-i-will-be-just-a-memory-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/one-day-i-will-be-just-a-memory-ai/trend) · [是什么歌](https://trendtemplate.com/zh/one-day-i-will-be-just-a-memory-ai/song) |
| [Icy Blue Snowflake AI Video Generator](https://trendtemplate.com/zh/icy-blue-snowflake-ai) | 8 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/icy-blue-snowflake-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/icy-blue-snowflake-ai/trend) · [是什么歌](https://trendtemplate.com/zh/icy-blue-snowflake-ai/song) |
| [Substitute Teacher AI Video Generator](https://trendtemplate.com/zh/substitute-teacher-ai) | 6 秒 / 28 秒 | 1–2 人 | [怎么做](https://trendtemplate.com/zh/substitute-teacher-ai/how-to) · [Key & Peele Substitute Teacher Episode](https://trendtemplate.com/zh/substitute-teacher-ai/episode) · [Substitute Teacher Names: Full Roll Call](https://trendtemplate.com/zh/substitute-teacher-ai/names) · [Who Plays Aaron in Substitute Teacher?](https://trendtemplate.com/zh/substitute-teacher-ai/aaron) |
| [Shake It Off Dance AI Video Generator](https://trendtemplate.com/zh/shake-it-off-dance-ai) | 7 秒 / 13 秒 | 1–3 人 | [怎么做](https://trendtemplate.com/zh/shake-it-off-dance-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/shake-it-off-dance-ai/trend) · [是什么歌](https://trendtemplate.com/zh/shake-it-off-dance-ai/song) · [Shake It Off Dance: Is It Adam Sandler?](https://trendtemplate.com/zh/shake-it-off-dance-ai/adam-sandler) |
| [Home Alone New York Prank AI](https://trendtemplate.com/zh/home-alone-new-york-prank-ai) | 8 秒 / 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/home-alone-new-york-prank-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/home-alone-new-york-prank-ai/trend) |
| [Champagne Birthday AI Trend](https://trendtemplate.com/zh/champagne-birthday-ai) | 6 秒 / 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/champagne-birthday-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/champagne-birthday-ai/trend) |
| [Touch My Body AI Video Generator](https://trendtemplate.com/zh/touch-my-body-ai) | 7 秒 / 15 秒 | 1–2 人 | [怎么做](https://trendtemplate.com/zh/touch-my-body-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/touch-my-body-ai/trend) · [是什么歌](https://trendtemplate.com/zh/touch-my-body-ai/song) |
| [Drunk Santa AI: Trash Can Fail](https://trendtemplate.com/zh/drunk-santa-ai) | 7 秒 / 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/drunk-santa-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/drunk-santa-ai/trend) |
| [Red Carpet Dance AI Video Generator](https://trendtemplate.com/zh/red-carpet-dance-ai) | 6 秒 / 10 秒 | 1–2 人 | [怎么做](https://trendtemplate.com/zh/red-carpet-dance-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/red-carpet-dance-ai/trend) |
| [Will Byers Dance AI: Retro Hip Sway](https://trendtemplate.com/zh/will-byers-dance-ai) | 6 秒 / 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/will-byers-dance-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/will-byers-dance-ai/trend) |
| [Villain Trend AI: Spin, Lean, Smirk](https://trendtemplate.com/zh/villain-trend-ai) | 7 秒 / 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/villain-trend-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/villain-trend-ai/trend) |
| [Glove Knock: Boxing Glove AI](https://trendtemplate.com/zh/glove-knock-ai) | 6 秒 / 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/glove-knock-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/glove-knock-ai/trend) |
| [Heaven Hug AI: One More Hug](https://trendtemplate.com/zh/heaven-hug-ai) | 6 秒 / 10 秒 | 1–2 人 | [怎么做](https://trendtemplate.com/zh/heaven-hug-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/heaven-hug-ai/trend) |
| [Christmas Ice Queen AI Video](https://trendtemplate.com/zh/christmas-ice-queen-ai) | 6 秒 / 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/christmas-ice-queen-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/christmas-ice-queen-ai/trend) |
| [Banana Leaf Flying AI Video Generator](https://trendtemplate.com/zh/banana-leaf-flying-ai) | 6 秒 / 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/banana-leaf-flying-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/banana-leaf-flying-ai/trend) |
| [Hand of God AI: God Picked Me Up](https://trendtemplate.com/zh/hand-of-god-ai) | 6 秒 / 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/hand-of-god-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/hand-of-god-ai/trend) |
| [365 Elevator AI Video Generator](https://trendtemplate.com/zh/365-elevator-ai) | 7 秒 / 14 秒 | 1–2 人 | [怎么做](https://trendtemplate.com/zh/365-elevator-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/365-elevator-ai/trend) · [Which App Makes the 365 Elevator AI Video? (Dec 2026)](https://trendtemplate.com/zh/365-elevator-ai/apps) |
| [C Is For Cherry AI: Spell It in ASL](https://trendtemplate.com/zh/c-is-for-cherry-ai) | 8 秒 / 16 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/c-is-for-cherry-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/c-is-for-cherry-ai/trend) |
| [The Box AI: 2020 President Candidate](https://trendtemplate.com/zh/the-box-ai) | 8 秒 / 14 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/the-box-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/the-box-ai/trend) |
| [Perhaps Not AI: White Chicks Scene](https://trendtemplate.com/zh/perhaps-not-ai) | 8 秒 / 24 秒 | 1–2 人 | [怎么做](https://trendtemplate.com/zh/perhaps-not-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/perhaps-not-ai/trend) |
| [Huss Huss Huss AI: In This Town Lip Sync](https://trendtemplate.com/zh/huss-huss-huss-ai) | 7 秒 / 15 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/huss-huss-huss-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/huss-huss-huss-ai/trend) |
| [Waiting On My Fries AI Trend](https://trendtemplate.com/zh/waiting-on-my-fries-ai) | 10 秒 / 23 秒 | 1–2 人 | [怎么做](https://trendtemplate.com/zh/waiting-on-my-fries-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/waiting-on-my-fries-ai/trend) |
| [Cartoon Vlogmas Intro AI](https://trendtemplate.com/zh/vlogmas-intro-ai) | 7 秒 / 11 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/vlogmas-intro-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/vlogmas-intro-ai/trend) |
| [Frozen Viking Warrior AI Video Generator](https://trendtemplate.com/zh/frozen-viking-warrior-ai) | 8 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/frozen-viking-warrior-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/frozen-viking-warrior-ai/trend) |
| [Boom Clap Trend AI](https://trendtemplate.com/zh/boom-clap-confetti-cannon-ai) | 6 秒 / 12 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/boom-clap-confetti-cannon-ai/how-to) |
| [Boom Clap Confetti AI Video Generator](https://trendtemplate.com/zh/boom-clap-confetti-ai) | 6 秒 / 13 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/boom-clap-confetti-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/boom-clap-confetti-ai/trend) · [是什么歌](https://trendtemplate.com/zh/boom-clap-confetti-ai/song) · [Which App Makes the Boom Clap Confetti AI Video? (Dec 2026)](https://trendtemplate.com/zh/boom-clap-confetti-ai/apps) |
| [No I Ain't Crazy YB AI Video Generator](https://trendtemplate.com/zh/no-i-aint-crazy-yb-ai) | 6 秒 / 12 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/no-i-aint-crazy-yb-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/no-i-aint-crazy-yb-ai/trend) · [是什么歌](https://trendtemplate.com/zh/no-i-aint-crazy-yb-ai/song) |
| [Goodbye GTA 5 AI Video Generator](https://trendtemplate.com/zh/gta-5-goodbye-ai) | 10 秒 / 30 秒 | 1–2 人 | [怎么做](https://trendtemplate.com/zh/gta-5-goodbye-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/gta-5-goodbye-ai/trend) · [是什么歌](https://trendtemplate.com/zh/gta-5-goodbye-ai/song) |
| [Christmas Photobooth AI](https://trendtemplate.com/zh/christmas-photobooth-ai) | 7 秒 / 15 秒 | 1–2 人 | [怎么做](https://trendtemplate.com/zh/christmas-photobooth-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/christmas-photobooth-ai/trend) · [是什么歌](https://trendtemplate.com/zh/christmas-photobooth-ai/song) |
| [Pterodactyl Juárez AI Video Generator](https://trendtemplate.com/zh/pterodactyl-juarez-ai) | 7 秒 / 10 秒 | 1 人 | [来历和时间线](https://trendtemplate.com/zh/pterodactyl-juarez-ai/trend) · ["Ya Lo Agarré" Pterodactyl Meme: What It Means](https://trendtemplate.com/zh/pterodactyl-juarez-ai/ya-lo-agarre) · [怎么做](https://trendtemplate.com/zh/pterodactyl-juarez-ai/how-to) |
| [Santa Nice List AI Video Generator](https://trendtemplate.com/zh/santa-nice-list-ai) | 7 秒 / 12 秒 | 1 人，可用宠物 | [怎么做](https://trendtemplate.com/zh/santa-nice-list-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/santa-nice-list-ai/trend) · [Santa Nice List for Pets: Put Your Dog or Cat on the List](https://trendtemplate.com/zh/santa-nice-list-ai/pets) |
| [Jingle Bell Brazil Dance AI](https://trendtemplate.com/zh/jingle-bell-brazil-dance-ai) | 7 秒 / 15 秒 | 1–3 人 | [是什么歌](https://trendtemplate.com/zh/jingle-bell-brazil-dance-ai/song) · [来历和时间线](https://trendtemplate.com/zh/jingle-bell-brazil-dance-ai/trend) · [怎么做](https://trendtemplate.com/zh/jingle-bell-brazil-dance-ai/how-to) |
| [Snowman Dance AI](https://trendtemplate.com/zh/snowman-dance-ai) | 6 秒 / 12 秒 | 1–2 人 | [是什么歌](https://trendtemplate.com/zh/snowman-dance-ai/song) · [怎么做](https://trendtemplate.com/zh/snowman-dance-ai/how-to) · [Snowman Dance Tutorial: The Couples Steps, Part by Part](https://trendtemplate.com/zh/snowman-dance-ai/tutorial) |
| [Santa Hug AI Video Generator](https://trendtemplate.com/zh/santa-hug-ai) | 7 秒 / 12 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/santa-hug-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/santa-hug-ai/trend) · [Santa Hug Video as a Christmas Card: Ways to Send It](https://trendtemplate.com/zh/santa-hug-ai/christmas-card) |
| [Santa Caught on Camera AI](https://trendtemplate.com/zh/santa-caught-on-camera-ai) | 7 秒 / 15 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/santa-caught-on-camera-ai/how-to) · [Santa Caught on Camera at Home: Christmas Morning Ideas](https://trendtemplate.com/zh/santa-caught-on-camera-ai/christmas-morning) · [Santa Caught on Camera Free? Apps vs AI Video Compared](https://trendtemplate.com/zh/santa-caught-on-camera-ai/app) |
| [Nutcracker Soldier Dance AI Video Generator](https://trendtemplate.com/zh/nutcracker-soldier-dance-ai) | 7 秒 / 15 秒 | 1–2 人 | [Nutcracker Soldier Dance Music: Trepak, Not the March](https://trendtemplate.com/zh/nutcracker-soldier-dance-ai/music) · [怎么做](https://trendtemplate.com/zh/nutcracker-soldier-dance-ai/how-to) |
| [Dancing Snowman AI](https://trendtemplate.com/zh/dancing-snowman-ai) | 7 秒 / 12 秒 | 1 人 | [来历和时间线](https://trendtemplate.com/zh/dancing-snowman-ai/trend) · [怎么做](https://trendtemplate.com/zh/dancing-snowman-ai/how-to) · [Dancing Snowman Christmas Card and Family Chat Ideas](https://trendtemplate.com/zh/dancing-snowman-ai/christmas-card) |
| [Give It All to Me AI Trend](https://trendtemplate.com/zh/give-it-all-to-me-ai) | 6 秒 / 12 秒 | 1 人，可用宠物 | [是什么歌](https://trendtemplate.com/zh/give-it-all-to-me-ai/song) · [怎么做](https://trendtemplate.com/zh/give-it-all-to-me-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/give-it-all-to-me-ai/trend) |
| [Dancing With Santa AI](https://trendtemplate.com/zh/dancing-with-santa-ai) | 6 秒 / 14 秒 | 1–2 人，可用宠物 | [是什么歌](https://trendtemplate.com/zh/dancing-with-santa-ai/song) · [怎么做](https://trendtemplate.com/zh/dancing-with-santa-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/dancing-with-santa-ai/trend) |
| [Never Let Her Pay AI Trend](https://trendtemplate.com/zh/never-let-her-pay-ai) | 6 秒 / 11 秒 | 1–2 人 | [怎么做](https://trendtemplate.com/zh/never-let-her-pay-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/never-let-her-pay-ai/trend) |
| [Need for Speed AI Video Generator](https://trendtemplate.com/zh/need-for-speed-ai) | 7 秒 / 14 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/need-for-speed-ai/how-to) · [What Movie Is the Need for Speed AI Trend From?](https://trendtemplate.com/zh/need-for-speed-ai/movie) · [来历和时间线](https://trendtemplate.com/zh/need-for-speed-ai/trend) |
| [Wassup In A Minute Dance AI](https://trendtemplate.com/zh/wassup-in-a-minute-ai) | 7 秒 / 15 秒 | 1–2 人，可用宠物 | [怎么做](https://trendtemplate.com/zh/wassup-in-a-minute-ai/how-to) · [是什么歌](https://trendtemplate.com/zh/wassup-in-a-minute-ai/song) · [来历和时间线](https://trendtemplate.com/zh/wassup-in-a-minute-ai/trend) |
| [Waist Heart AI Video Generator](https://trendtemplate.com/zh/waist-heart-ai) | 9 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/waist-heart-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/waist-heart-ai/trend) |
| [Drake Hotline Bling Dance AI](https://trendtemplate.com/zh/drake-hotline-bling-dance-ai) | 7 秒 / 14 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/drake-hotline-bling-dance-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/drake-hotline-bling-dance-ai/trend) · [是什么歌](https://trendtemplate.com/zh/drake-hotline-bling-dance-ai/song) |
| [Christmas Pajama Dance AI](https://trendtemplate.com/zh/christmas-pajama-dance-ai) | 7 秒 / 14 秒 | 1–2 人，可用宠物 | [怎么做](https://trendtemplate.com/zh/christmas-pajama-dance-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/christmas-pajama-dance-ai/trend) · [是什么歌](https://trendtemplate.com/zh/christmas-pajama-dance-ai/song) |
| [Hey Boo Come Slide With Me AI](https://trendtemplate.com/zh/hey-boo-come-slide-with-me-ai) | 15 秒 / 27 秒 | 1–2 人，可用宠物 | [怎么做](https://trendtemplate.com/zh/hey-boo-come-slide-with-me-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/hey-boo-come-slide-with-me-ai/trend) · [是什么歌](https://trendtemplate.com/zh/hey-boo-come-slide-with-me-ai/song) |
| [Shoulder Carry Trend AI](https://trendtemplate.com/zh/shoulder-carry-trend-ai) | 9 秒 | 1–2 人，可用宠物 | [怎么做](https://trendtemplate.com/zh/shoulder-carry-trend-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/shoulder-carry-trend-ai/trend) |
| [I Love the Smiths AI Elevator Scene](https://trendtemplate.com/zh/i-love-the-smiths-ai) | 6 秒 / 25 秒 | 1–2 人，可用宠物 | [怎么做](https://trendtemplate.com/zh/i-love-the-smiths-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/i-love-the-smiths-ai/trend) |
| [Pimpwalk Entrance AI Video Generator](https://trendtemplate.com/zh/pimpwalk-entrance-ai) | 7 秒 / 15 秒 | 1–2 人，可用宠物 | [怎么做](https://trendtemplate.com/zh/pimpwalk-entrance-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/pimpwalk-entrance-ai/trend) · [Which App Makes the Pimpwalk Entrance AI Video? (Dec 2026)](https://trendtemplate.com/zh/pimpwalk-entrance-ai/apps) |
| [Fish Cutting Meme AI Video Generator](https://trendtemplate.com/zh/fish-cutting-meme-ai) | 6 秒 / 10 秒 | 1 人，可用宠物 | [怎么做](https://trendtemplate.com/zh/fish-cutting-meme-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/fish-cutting-meme-ai/trend) |
| [Wipe Me Down AI Dance Generator](https://trendtemplate.com/zh/wipe-me-down-ai) | 6 秒 / 15 秒 | 1–2 人，可用宠物 | [怎么做](https://trendtemplate.com/zh/wipe-me-down-ai/how-to) · [来历和时间线](https://trendtemplate.com/zh/wipe-me-down-ai/trend) |
| [Santa Couple Dance AI Video Generator](https://trendtemplate.com/zh/santa-couple-dance-ai) | 7 秒 / 15 秒 | 1–2 人，可用宠物 | — |
| [Christmas Elf Dance AI Video](https://trendtemplate.com/zh/elf-dance-ai) | 7 秒 / 15 秒 | 1–3 人 | [怎么做](https://trendtemplate.com/zh/elf-dance-ai/how-to) |
| [End of Watch AI Video Generator](https://trendtemplate.com/zh/end-of-watch-ai) | 6 秒 / 11 秒 | 1–2 人，可用宠物 | [End of Watch AI With a Friend: The Two-Person Version](https://trendtemplate.com/zh/end-of-watch-ai/with-a-friend) · [是什么歌](https://trendtemplate.com/zh/end-of-watch-ai/song) · [来历和时间线](https://trendtemplate.com/zh/end-of-watch-ai/trend) · [怎么做](https://trendtemplate.com/zh/end-of-watch-ai/how-to) |
| [Hotel Lobby (Migos) AI Video Generator](https://trendtemplate.com/zh/hotel-lobby-ai) | 6 秒 / 21 秒 | 1–2 人，可用宠物 | [Hotel Lobby AI Prompt: Copy-Paste Prompts (Solo & Duo)](https://trendtemplate.com/zh/hotel-lobby-ai/prompt) · [Best App for the Hotel Lobby Trend: Options Compared](https://trendtemplate.com/zh/hotel-lobby-ai/apps) · [来历和时间线](https://trendtemplate.com/zh/hotel-lobby-ai/trend) · [怎么做](https://trendtemplate.com/zh/hotel-lobby-ai/how-to) |
| [Alors On Danse AI Video Generator](https://trendtemplate.com/zh/alors-on-danse-ai) | 6 秒 / 15 秒 | 1–2 人，可用宠物 | [怎么做](https://trendtemplate.com/zh/alors-on-danse-ai/how-to) |
| [Smalltown Boy Cat Dance AI Video Generator](https://trendtemplate.com/zh/smalltown-boy-ai) | 20 秒 | 1–2 人，可用宠物 | [怎么做](https://trendtemplate.com/zh/smalltown-boy-ai/how-to) |
| [Ozil Goal AI Video Generator](https://trendtemplate.com/zh/ozil-goal-ai) | 10 秒 | 1 人 | [怎么做](https://trendtemplate.com/zh/ozil-goal-ai/how-to) |
| [Oh You Can Make It Cap AI Video Generator](https://trendtemplate.com/zh/make-it-cap-ai) | 6 秒 / 12 秒 | 1–2 人，可用宠物 | [来历和时间线](https://trendtemplate.com/zh/make-it-cap-ai/trend) · [怎么做](https://trendtemplate.com/zh/make-it-cap-ai/how-to) |
| [Tiny Desk AI Video Generator](https://trendtemplate.com/zh/tiny-desk-concert-ai) | 6 秒 / 19 秒 | 1–3 人，可用宠物 | [Tiny Desk AI Band: Put 1–3 Friends in the Outstanding Set](https://trendtemplate.com/zh/tiny-desk-concert-ai/band) · [来历和时间线](https://trendtemplate.com/zh/tiny-desk-concert-ai/trend) · [怎么做](https://trendtemplate.com/zh/tiny-desk-concert-ai/how-to) |
| [Dime Dime Baby AI](https://trendtemplate.com/zh/dime-dime-baby-ai) | 7 秒 | 1–2 人，可用宠物 | [来历和时间线](https://trendtemplate.com/zh/dime-dime-baby-ai/trend) · [怎么做](https://trendtemplate.com/zh/dime-dime-baby-ai/how-to) |
| [Bulin 47 Dame Hombro AI Video Generator](https://trendtemplate.com/zh/bulin-47-ai) | 5 秒 / 30 秒 | 1 人 | [来历和时间线](https://trendtemplate.com/zh/bulin-47-ai/trend) · [怎么做](https://trendtemplate.com/zh/bulin-47-ai/how-to) |
<!-- trend-index:end -->

## 许可证

MIT，见 [LICENSE](LICENSE)。热梗原片、歌曲和画作归原作者所有，本仓库只包含代码和文字。

#!/usr/bin/env node
// 从 trendtemplate.com 的公开模板接口（GET /api/v1/templates）重新生成 README.md / README.zh-CN.md 里的「Trend index / 热梗索引」表。
// 为什么：以前每上一个新梗手动加一行，2026-12-01 查出漏了 22 个（包括卖得最好的 365 Elevator），中文版更旧。
// 只改 <!-- trend-index:start --> 和 <!-- trend-index:end --> 之间的内容；没变化就不写文件（GitHub Action 据此决定要不要提交）。
// 用法：node scripts/sync-index.mjs        需要 Node 18+，不依赖任何包
import { readFileSync, writeFileSync } from 'node:fs'

const API = 'https://trendtemplate.com/api/v1/templates'
const START = '<!-- trend-index:start -->'
const END = '<!-- trend-index:end -->'
const DEMO = new Set(['neon-shuffle-ai', 'beach-wave-ai', 'office-moonwalk-ai'])

async function fetchAll() {
  const out = []
  for (let offset = 0; offset < 1000; offset += 50) {
    const r = await fetch(`${API}?limit=50&offset=${offset}`, { headers: { 'User-Agent': 'ai-trend-video-index/1.0 (+https://github.com/ken-fs/ai-trend-video)' } })
    if (!r.ok) throw new Error(`${API} → HTTP ${r.status}`)
    const d = await r.json()
    out.push(...d.results)
    if (d.nextOffset == null || !d.results.length) break
  }
  // 接口本来就按上线时间从新到旧排（早期几个梗没写上线日期，排在最后）。站点自带的三个演示模板不是热梗，不列
  return out.filter((t) => !DEMO.has(t.slug))
}

const L = {
  en: {
    secs: (s) => `${s} s`,
    people: (t) => `${t.maxPhotos > 1 ? `1–${t.maxPhotos}` : '1'}${t.petsAllowed ? ' + pets' : ''}`,
    guide: { song: 'Song', trend: 'Where it started', 'how-to': 'How to' },
    url: (u) => u,
    head: '| Trend | Length | People | Guides |\n|---|---|---|---|',
    aka: (a) => (a.length ? ` (${a.slice(0, 4).join(', ')})` : ''),
  },
  zh: {
    secs: (s) => `${s} 秒`,
    people: (t) => `${t.maxPhotos > 1 ? `1–${t.maxPhotos} 人` : '1 人'}${t.petsAllowed ? '，可用宠物' : ''}`,
    guide: { song: '是什么歌', trend: '来历和时间线', 'how-to': '怎么做' },
    url: (u) => u.replace('https://trendtemplate.com/', 'https://trendtemplate.com/zh/'),
    head: '| 热梗 | 时长 | 人数 | 攻略 |\n|---|---|---|---|',
    aka: () => '',
  },
}

const cell = (s) => String(s).replace(/\|/g, '\\|')

function table(list, lang) {
  const l = L[lang]
  const rows = list.map((t) => {
    const lengths = t.lengths.map((x) => l.secs(x.seconds)).join(' / ')
    const guides = (t.guides || []).map((g) => {
      const slug = g.url.split('/').pop()
      return `[${l.guide[slug] || cell(g.title)}](${l.url(g.url)})`
    })
    return `| [${cell(t.name)}](${l.url(t.url)})${cell(l.aka(t.alsoCalled || []))} | ${lengths} | ${l.people(t)} | ${guides.join(' · ') || '—'} |`
  })
  return `${l.head}\n${rows.join('\n')}`
}

const list = await fetchAll()
let changed = 0
for (const [file, lang] of [['README.md', 'en'], ['README.zh-CN.md', 'zh']]) {
  const s = readFileSync(file, 'utf8')
  const a = s.indexOf(START), b = s.indexOf(END)
  if (a < 0 || b < a) throw new Error(`${file}: 找不到 ${START} / ${END}`)
  const next = `${s.slice(0, a + START.length)}\n${table(list, lang)}\n${s.slice(b)}`
  if (next !== s) { writeFileSync(file, next); changed++ }
}
console.log(`${list.length} 个模板；${changed ? `更新了 ${changed} 个文件` : '没有变化'}`)

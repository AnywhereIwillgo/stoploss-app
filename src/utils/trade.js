// 손익 계산
export const pnl = (t) => (t.sellPrice - t.buy) * t.qty
export const pnlPct = (t) => ((t.sellPrice - t.buy) / t.buy) * 100
export const risk = (t) => (t.buy - t.stop) * t.qty

// 숫자 포맷
export const fmt = (n) => Math.round(n).toLocaleString('ko-KR')

// 검색 매치
export const matchSearch = (t, q) => {
  if (!q) return true
  const hay = (t.name + ' ' + (t.memo || '')).toLowerCase()
  return hay.includes(q)
}

// 하이라이트 (정규식 안 쓰는 안전 버전)
export const highlight = (text, q) => {
  if (!q || !text) return text || ''
  const lower = text.toLowerCase()
  const parts = []
  let i = 0
  while (i < text.length) {
    const idx = lower.indexOf(q, i)
    if (idx === -1) { parts.push({ t: text.slice(i), hit: false }); break }
    if (idx > i) parts.push({ t: text.slice(i, idx), hit: false })
    parts.push({ t: text.slice(idx, idx + q.length), hit: true })
    i = idx + q.length
  }
  return parts
}

// 정렬
export const sortRows = (rows, key, asc) => {
  return [...rows].sort((a, b) => {
    let av, bv
    if (key === 'date') { av = a.date || a.sellDate || ''; bv = b.date || b.sellDate || '' }
    else if (key === 'name') { av = a.name; bv = b.name }
    else if (key === 'sector') { av = a.sector; bv = b.sector }
    else if (key === 'pnl') {
      av = a.status === 'closed' ? pnl(a) : -risk(a)
      bv = b.status === 'closed' ? pnl(b) : -risk(b)
    }
    if (typeof av === 'string') return asc ? av.localeCompare(bv) : bv.localeCompare(av)
    return asc ? av - bv : bv - av
  })
}

export const SECTORS = ['반도체', '바이오', '2차전지', 'IT', '금융', '자동차', '화학', '유통', '에너지', '조선', '여행', 'ETF', '기타']

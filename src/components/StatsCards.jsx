import { useState, useMemo } from 'react'
import { pnl, fmt } from '../utils/trade'

const today = () => new Date().toISOString().slice(0, 10)
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}
const monthStart = () => {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10)
}

export default function StatsCards({ trades }) {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const open = trades.filter(t => t.status === 'open')

  // 매도일 기간 필터링된 종료 거래
  const closed = useMemo(() => {
    return trades.filter(t => {
      if (t.status !== 'closed') return false
      if (from && t.sellDate < from) return false
      if (to && t.sellDate > to) return false
      return true
    })
  }, [trades, from, to])

  const totalPnl = closed.reduce((s, t) => s + pnl(t), 0)
  const wins = closed.filter(t => pnl(t) > 0)
  const losses = closed.filter(t => pnl(t) <= 0)
  const winRate = closed.length ? (wins.length / closed.length * 100) : 0
  const avgWin = wins.length ? wins.reduce((s, t) => s + pnl(t), 0) / wins.length : 0
  const avgLoss = losses.length ? Math.abs(losses.reduce((s, t) => s + pnl(t), 0) / losses.length) : 0
  const rr = avgLoss ? (avgWin / avgLoss).toFixed(2) : '-'

  const isAll = !from && !to
  const setPreset = (key) => {
    if (key === 'all') { setFrom(''); setTo('') }
    else if (key === 'month') { setFrom(monthStart()); setTo(today()) }
    else if (key === '30d') { setFrom(daysAgo(30)); setTo(today()) }
    else if (key === '7d') { setFrom(daysAgo(7)); setTo(today()) }
  }

  return (
    <>
      <div className="date-filter">
        <span className="date-filter-label">📅 매도일 기간:</span>
        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        <span>~</span>
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        <div className="date-presets">
          <span className={`preset ${isAll ? 'active' : ''}`} onClick={() => setPreset('all')}>전체</span>
          <span className="preset" onClick={() => setPreset('month')}>이번달</span>
          <span className="preset" onClick={() => setPreset('30d')}>최근 30일</span>
          <span className="preset" onClick={() => setPreset('7d')}>최근 7일</span>
        </div>
      </div>

      <div className="cards">
        <div className="card">
          <div className="label">총 손익 {!isAll && <span className="card-sub">(기간)</span>}</div>
          <div className={`val ${totalPnl >= 0 ? 'pos' : 'neg'}`}>
            {(totalPnl >= 0 ? '+' : '') + fmt(totalPnl)}원
          </div>
        </div>
        <div className="card"><div className="label">승률</div><div className="val neu">{winRate.toFixed(0)}%</div></div>
        <div className="card"><div className="label">평균 손익비 (R)</div><div className="val">{rr}</div></div>
        <div className="card"><div className="label">진행중 / 종료(기간)</div><div className="val">{open.length} / {closed.length}</div></div>
      </div>
    </>
  )
}

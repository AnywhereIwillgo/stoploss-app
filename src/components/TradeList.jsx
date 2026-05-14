import { useState } from 'react'
import { pnl, pnlPct, risk, fmt, matchSearch, highlight, sortRows } from '../utils/trade'
import PnlChart from './PnlChart'

function HL({ text, q }) {
  const parts = highlight(text, q)
  if (typeof parts === 'string') return parts
  return parts.map((p, i) => p.hit ? <span key={i} className="search-hit">{p.t}</span> : p.t)
}

export default function TradeList({ trades, onSell, onDelete, onUpdateMemo }) {
  const [tab, setTab] = useState('open')
  const [sector, setSector] = useState('전체')
  const [sortKey, setSortKey] = useState('date')
  const [asc, setAsc] = useState(false)
  const [query, setQuery] = useState('')
  const [openMemos, setOpenMemos] = useState(new Set())

  const [selling, setSelling] = useState(null)
  const [sellPrice, setSellPrice] = useState('')
  const [sellDate, setSellDate] = useState('')

  // 메모 편집 상태
  const [editingMemo, setEditingMemo] = useState(null)  // 편집 중인 종목 id
  const [memoDraft, setMemoDraft] = useState('')

  const q = query.trim().toLowerCase()

  const toggleMemo = (id) => {
    const next = new Set(openMemos)
    next.has(id) ? next.delete(id) : next.add(id)
    setOpenMemos(next)
  }

  const startEditMemo = (t) => {
    setEditingMemo(t.id)
    setMemoDraft(t.memo || '')
    // 메모창이 닫혀 있으면 자동으로 열기
    if (!openMemos.has(t.id)) {
      const next = new Set(openMemos)
      next.add(t.id)
      setOpenMemos(next)
    }
  }
  const saveMemo = () => {
    onUpdateMemo(editingMemo, memoDraft.trim())
    setEditingMemo(null)
    setMemoDraft('')
  }
  const cancelEditMemo = () => {
    setEditingMemo(null)
    setMemoDraft('')
  }

  const pool = trades.filter(t => tab === 'open' ? t.status === 'open' : t.status === 'closed')
  const sectors = ['전체', ...new Set(pool.map(t => t.sector))]
  const filtered = pool.filter(t =>
    (sector === '전체' || t.sector === sector) && matchSearch(t, q)
  )
  const rows = sortRows(filtered, sortKey, asc)

  const openSellModal = (t) => {
    setSelling(t)
    setSellPrice(t.stop)
    setSellDate(new Date().toISOString().slice(0, 10))
  }
  const closeSellModal = () => { setSelling(null); setSellPrice(''); setSellDate('') }
  const confirmSell = (e) => {
    e.preventDefault()
    if (!sellPrice || !sellDate) { alert('매도가와 매도일을 모두 입력해주세요'); return }
    onSell(selling.id, +sellPrice, sellDate)
    closeSellModal()
  }
  const handleDelete = (id) => {
    if (!confirm('삭제할까요?')) return
    onDelete(id)
  }

  // 메모 셀 렌더링 (편집 모드 / 일반 모드)
  const renderMemoCell = (t, colSpan) => {
    if (editingMemo === t.id) {
      return (
        <tr className="memo-row">
          <td colSpan={colSpan}>
            <span className="memo-tag">메모 편집</span>
            <textarea
              className="memo-edit-area"
              value={memoDraft}
              onChange={(e) => setMemoDraft(e.target.value)}
              placeholder="메모를 입력하세요"
              autoFocus
              rows={3}
            />
            <div className="memo-edit-actions">
              <button type="button" className="ghost" onClick={cancelEditMemo}>취소</button>
              <button type="button" className="success" onClick={saveMemo}>저장</button>
            </div>
          </td>
        </tr>
      )
    }
    if (openMemos.has(t.id) && t.memo) {
      return (
        <tr className="memo-row">
          <td colSpan={colSpan}>
            <span className="memo-tag">메모</span>
            <HL text={t.memo} q={q} />
            <button className="memo-edit-btn" onClick={() => startEditMemo(t)}>✏️ 편집</button>
          </td>
        </tr>
      )
    }
    return null
  }

  return (
    <div className="panel">
      <div className="tabs">
        {[['open', '진행중'], ['closed', '종료'], ['chart', '손익 추이']].map(([k, label]) => (
          <div key={k} className={`tab ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>{label}</div>
        ))}
      </div>

      {tab !== 'chart' && (
        <>
          <div className="list-tools">
            <div className="search-wrap">
              <span className="search-icon">🔍</span>
              <input type="text" placeholder="종목명 또는 메모 검색..." value={query} onChange={(e) => setQuery(e.target.value)} />
              {query && <button className="clear-btn show" onClick={() => setQuery('')}>×</button>}
            </div>
            <div className="sort-bar">
              정렬:
              {[['date', '매수일'], ['name', '종목명'], ['pnl', '손익'], ['sector', '섹터']].map(([k, label]) => (
                <span key={k} className={`sort-btn ${sortKey === k ? 'active' : ''}`} onClick={() => setSortKey(k)}>{label}</span>
              ))}
              <span className="dir-btn" onClick={() => setAsc(!asc)}>{asc ? '▲' : '▼'}</span>
            </div>
          </div>
          <div className="sector-bar">
            {sectors.map(s => (
              <span key={s} className={`s-chip ${s === sector ? 'active' : ''}`} onClick={() => setSector(s)}>
                {s}<span className="cnt">{s === '전체' ? pool.length : pool.filter(t => t.sector === s).length}</span>
              </span>
            ))}
          </div>
        </>
      )}

      {tab === 'open' && (
        <table>
          <thead><tr><th>종목</th><th>매수가</th><th>손절(%)</th><th>리스크</th><th></th></tr></thead>
          <tbody>
            {rows.length ? rows.flatMap(t => {
              const stopPct = ((t.buy - t.stop) / t.buy * 100).toFixed(1)
              const mOpen = openMemos.has(t.id) || editingMemo === t.id
              const main = (
                <tr key={t.id}>
                  <td>
                    <b><HL text={t.name} q={q} /></b>
                    <span className={`sec-badge b-${t.sector}`}>{t.sector}</span><br />
                    <span style={{ color: 'var(--muted)', fontSize: 11 }}>{t.date}</span>
                  </td>
                  <td>{fmt(t.buy)}</td>
                  <td className="neg">{fmt(t.stop)}<br /><span style={{ fontSize: 11 }}>-{stopPct}%</span></td>
                  <td className="neg">-{fmt(risk(t))}</td>
                  <td className="actions">
                    <button className={`memo-btn ${mOpen ? 'on' : ''}`} onClick={() => t.memo ? toggleMemo(t.id) : startEditMemo(t)} title={t.memo ? '메모 보기' : '메모 추가'}>
                      {t.memo ? '📝' : '➕'}
                    </button>
                    <button className="success" onClick={() => openSellModal(t)}>매도</button>
                    <button className="ghost" onClick={() => handleDelete(t.id)}>×</button>
                  </td>
                </tr>
              )
              const memoRow = renderMemoCell(t, 5)
              return memoRow ? [main, memoRow] : [main]
            }) : (
              <tr><td colSpan="5" className="empty">{q ? '🔍 검색 결과가 없습니다' : '표시할 종목이 없습니다'}</td></tr>
            )}
          </tbody>
        </table>
      )}

      {tab === 'closed' && (
        <table>
          <thead><tr><th>종목</th><th>매수→매도</th><th>손익</th><th></th></tr></thead>
          <tbody>
            {rows.length ? rows.flatMap(t => {
              const p = pnl(t), pct = pnlPct(t)
              const cls = p >= 0 ? 'pos' : 'neg', bcls = p >= 0 ? 'b-win' : 'b-loss'
              const mOpen = openMemos.has(t.id) || editingMemo === t.id
              const main = (
                <tr key={t.id}>
                  <td>
                    <b><HL text={t.name} q={q} /></b>
                    <span className={`sec-badge b-${t.sector}`}>{t.sector}</span><br />
                    <span style={{ color: 'var(--muted)', fontSize: 11 }}>{t.sellDate}</span>
                  </td>
                  <td>{fmt(t.buy)} → {fmt(t.sellPrice)}</td>
                  <td className={cls}>{(p >= 0 ? '+' : '') + fmt(p)}<br /><span style={{ fontSize: 11 }}>{(pct >= 0 ? '+' : '') + pct.toFixed(1)}%</span></td>
                  <td className="actions">
                    <span className={`badge ${bcls}`}>{p >= 0 ? '수익' : '손실'}</span>
                    <button className={`memo-btn ${mOpen ? 'on' : ''}`} onClick={() => t.memo ? toggleMemo(t.id) : startEditMemo(t)} title={t.memo ? '메모 보기' : '메모 추가'}>
                      {t.memo ? '📝' : '➕'}
                    </button>
                    <button className="ghost" onClick={() => handleDelete(t.id)}>×</button>
                  </td>
                </tr>
              )
              const memoRow = renderMemoCell(t, 4)
              return memoRow ? [main, memoRow] : [main]
            }) : (
              <tr><td colSpan="4" className="empty">{q ? '🔍 검색 결과가 없습니다' : '표시할 종목이 없습니다'}</td></tr>
            )}
          </tbody>
        </table>
      )}

      {tab === 'chart' && <PnlChart trades={trades} />}

      {selling && (
        <div className="modal-bg" onClick={closeSellModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>💰 매도 기록 — {selling.name}</h3>
            <form onSubmit={confirmSell}>
              <label>매도가 <span className="hint">(매수가: {selling.buy.toLocaleString()})</span>
                <input type="number" step="0.01" required autoFocus value={sellPrice} onChange={(e) => setSellPrice(e.target.value)} />
              </label>
              <label>매도일
                <input type="date" required value={sellDate} onChange={(e) => setSellDate(e.target.value)} />
              </label>
              <div className="modal-actions">
                <button type="button" className="ghost" onClick={closeSellModal}>취소</button>
                <button type="submit" className="success">매도 확정</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

import { useState, useEffect, useRef } from 'react'
import { useTrades } from './hooks/useTrades'
import StatsCards from './components/StatsCards'
import TradeForm from './components/TradeForm'
import TradeList from './components/TradeList'
import './App.css'

const TITLE_KEY = 'stoploss_title_v1'

export default function App() {
  const { trades, addTrade, sellTrade, deleteTrade, updateMemo, importTrades } = useTrades()

  const [title, setTitle] = useState(() =>
    localStorage.getItem(TITLE_KEY) || '📒 나의 손절 기록장'
  )
  const [editingTitle, setEditingTitle] = useState(false)
  const titleInputRef = useRef(null)

  useEffect(() => {
    localStorage.setItem(TITLE_KEY, title)
  }, [title])

  useEffect(() => {
    if (editingTitle) titleInputRef.current?.select()
  }, [editingTitle])

  const finishEdit = () => {
    setEditingTitle(false)
    if (!title.trim()) setTitle('📒 나의 손절 기록장')
  }

  const exportData = () => {
    const blob = new Blob([JSON.stringify(trades, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `trades_${new Date().toISOString().slice(0, 10)}.json`
    a.click()
  }

  const importData = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      try {
        importTrades(JSON.parse(ev.target.result))
        alert('가져오기 완료!')
      } catch { alert('파일 형식이 잘못되었습니다') }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div>
      <div className="toolbar">
        {editingTitle ? (
          <input
            ref={titleInputRef}
            className="title-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={finishEdit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') finishEdit()
              if (e.key === 'Escape') finishEdit()
            }}
            maxLength={40}
          />
        ) : (
          <h1 className="title-h1" onClick={() => setEditingTitle(true)} title="클릭해서 제목 수정">
            {title} <span className="edit-hint">✏️</span>
          </h1>
        )}
        <div>
          <button className="ghost" onClick={exportData}>📤 내보내기</button>
          <label className="ghost" style={{ display: 'inline-block', cursor: 'pointer', padding: '9px 14px', borderRadius: 6, marginLeft: 4 }}>
            📥 가져오기
            <input type="file" accept=".json" style={{ display: 'none' }} onChange={importData} />
          </label>
        </div>
      </div>

      <StatsCards trades={trades} />

      <div className="grid">
        <TradeForm onAdd={addTrade} />
        <TradeList
          trades={trades}
          onSell={sellTrade}
          onDelete={deleteTrade}
          onUpdateMemo={updateMemo}
        />
      </div>
    </div>
  )
}

const updateMemo = (id, memo) => {
  setTrades(trades.map(t => t.id === id ? { ...t, memo } : t))
}

import { useState, useEffect } from 'react'

const KEY = 'stoploss_trades_v1'

export function useTrades() {
  const [trades, setTrades] = useState(() => {
    const raw = localStorage.getItem(KEY)
    const arr = raw ? JSON.parse(raw) : []
    arr.forEach(t => { if (!t.sector) t.sector = '기타' })
    return arr
  })

  // 변경 시 자동 저장
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(trades))
  }, [trades])

  const addTrade = (t) => {
    const nextId = trades.reduce((m, x) => Math.max(m, x.id), 0) + 1
    setTrades([...trades, { ...t, id: nextId, status: 'open' }])
  }

const sellTrade = (id, sellPrice, sellDate) => {
  setTrades(trades.map(t =>
    t.id === id
      ? { 
          ...t, 
          sellPrice, 
          sellDate: sellDate || new Date().toISOString().slice(0, 10), 
          status: 'closed' 
        }
      : t
  ))
}


  const deleteTrade = (id) => setTrades(trades.filter(t => t.id !== id))

  const importTrades = (arr) => {
    arr.forEach(t => { if (!t.sector) t.sector = '기타' })
    setTrades(arr)
  }

  return { trades, addTrade, sellTrade, deleteTrade, updateMemo, importTrades }

}

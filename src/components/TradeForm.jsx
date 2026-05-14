import { useState, useEffect } from 'react'
import { SECTORS, fmt } from '../utils/trade'
import PctSelector from './PctSelector'

const today = () => new Date().toISOString().slice(0, 10)

const empty = {
  name: '', sector: '반도체', date: today(),
  qty: '', buy: '', stop: '', target: '',
  stopPct: 5, targetPct: 10, memo: ''
}

export default function TradeForm({ onAdd }) {
  const [f, setF] = useState(empty)

  // 매수가 또는 % 바뀌면 손절/익절가 자동 계산
  useEffect(() => {
    const b = +f.buy
    if (b > 0) {
      setF(prev => ({
        ...prev,
        stop: Math.round(b * (1 - prev.stopPct / 100)),
        target: Math.round(b * (1 + prev.targetPct / 100))
      }))
    }
    // eslint-disable-next-line
  }, [f.buy, f.stopPct, f.targetPct])

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const loss = (+f.buy - +f.stop) * +f.qty
  const profit = (+f.target - +f.buy) * +f.qty
  const rr = (+f.buy - +f.stop) > 0 ? ((+f.target - +f.buy) / (+f.buy - +f.stop)).toFixed(2) : '-'

  const submit = (e) => {
    e.preventDefault()
    onAdd({
      name: f.name, sector: f.sector, date: f.date,
      buy: +f.buy, qty: +f.qty, stop: +f.stop, target: +f.target || null,
      stopPct: f.stopPct, targetPct: f.targetPct, memo: f.memo
    })
    setF({ ...empty, date: today() })
  }

  return (
    <div className="panel">
      <h3>➕ 매매 기록 추가</h3>
      <form onSubmit={submit}>
        <label>종목명<input required value={f.name} onChange={set('name')} placeholder="무엇을담을까" /></label>
        <label>섹터
          <select value={f.sector} onChange={set('sector')}>
            {SECTORS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label>매수일<input type="date" required value={f.date} onChange={set('date')} /></label>
        <label>수량<input type="number" step="1" required value={f.qty} onChange={set('qty')} placeholder="10" /></label>
        <label className="fullw">매수가<input type="number" step="0.01" required value={f.buy} onChange={set('buy')} placeholder="70000" /></label>

        <div className="stop-grp">
          <label>손절가<input type="number" step="0.01" required value={f.stop} onChange={set('stop')} /></label>
          <PctSelector kind="stop" value={f.stopPct} onChange={(p) => setF({ ...f, stopPct: p })} />
        </div>

        <div className="tgt-grp">
          <label>익절가<input type="number" step="0.01" value={f.target} onChange={set('target')} /></label>
          <PctSelector kind="tgt" value={f.targetPct} onChange={(p) => setF({ ...f, targetPct: p })} />
        </div>

        <div className="preview-box">
          <div className="it"><div className="k">예상 손실</div><div className="v neg">{loss > 0 ? '-' + fmt(loss) + '원' : '-'}</div></div>
          <div className="it"><div className="k">예상 수익</div><div className="v pos">{profit > 0 ? '+' + fmt(profit) + '원' : '-'}</div></div>
          <div className="it"><div className="k">손익비</div><div className="v neu">{rr === '-' ? '-' : '1 : ' + rr}</div></div>
        </div>

        <label className="fullw">진입 사유 / 감정 메모
          <textarea value={f.memo} onChange={set('memo')} placeholder="예: 5일선 지지 확인 후 매수 / 약간 조급함" />
        </label>
        <button className="fullw" type="submit">기록 추가</button>
      </form>
    </div>
  )
}

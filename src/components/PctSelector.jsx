const PRESETS = [2, 3, 5, 7, 10, 15, 30]

export default function PctSelector({ kind, value, onChange }) {
  // kind: 'stop' | 'tgt'
  const isStop = kind === 'stop'
  const sign = isStop ? '-' : '+'
  const cls = isStop ? 'stop-grp' : 'tgt-grp'

  return (
    <div className={cls}>
      <div className="pct-group">
        <div className="pct-label">
          <span>{isStop ? '손절 %' : '익절 %'}</span>
          <span className="pv">{sign}{value}%</span>
        </div>
        <div className="chips">
          {PRESETS.map(p => (
            <span
              key={p}
              className={`chip ${value === p ? 'active' : ''}`}
              onClick={() => onChange(p)}
            >
              {sign}{p}%
            </span>
          ))}
        </div>
        <input
          type="range" min="1" max="15" step="0.5"
          value={value}
          onChange={(e) => onChange(+e.target.value)}
        />
      </div>
    </div>
  )
}

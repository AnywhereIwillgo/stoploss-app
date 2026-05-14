import { useEffect, useRef } from 'react'
import {
  Chart,
  CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, Filler, LineController
} from 'chart.js'
import { pnl, fmt } from '../utils/trade'

Chart.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler, LineController)

export default function PnlChart({ trades }) {
  const canvasRef = useRef(null)
  const chartRef = useRef(null)

  const closed = trades.filter(t => t.status === 'closed')
  const sorted = [...closed].sort((a, b) => a.sellDate.localeCompare(b.sellDate))
  let cum = 0
  const labels = sorted.map(t => t.sellDate)
  const data = sorted.map(t => { cum += pnl(t); return cum })

  useEffect(() => {
    if (closed.length === 0 || !canvasRef.current) return

    // 기존 차트가 있으면 제거 (재렌더 시 충돌 방지)
    if (chartRef.current) {
      chartRef.current.destroy()
    }

    chartRef.current = new Chart(canvasRef.current, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: '누적 손익',
          data,
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59,130,246,0.15)',
          fill: true,
          tension: 0.25,
          pointRadius: 4,
          pointHoverRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' } },
          y: { ticks: { color: '#94a3b8', callback: v => fmt(v) }, grid: { color: '#334155' } }
        },
        plugins: {
          legend: { labels: { color: '#e5e7eb' } },
          tooltip: {
            callbacks: { label: (ctx) => `누적: ${fmt(ctx.parsed.y)}원` }
          }
        }
      }
    })

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy()
        chartRef.current = null
      }
    }
  }, [labels.join(','), data.join(',')])

  if (closed.length === 0) {
    return (
      <div className="chart-empty">
        <div style={{ fontSize: 40, marginBottom: 10 }}>📊</div>
        <div style={{ fontSize: 14, marginBottom: 6 }}>아직 종료된 거래가 없어요</div>
        <div style={{ fontSize: 12, color: 'var(--muted)' }}>
          매도가 완료되면 여기에 <b>누적 손익 추이</b>가 표시됩니다
        </div>
      </div>
    )
  }

  return (
    <div className="chart-box">
      <canvas ref={canvasRef}></canvas>
    </div>
  )
}

import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import '../styles/EmotionChart.css'

export default function EmotionChart({ emotion, date }) {
  if (!emotion) {
    return (
      <div className="chart-empty">
        <p>날짜를 선택하면 감정 그래프를 볼 수 있어요</p>
      </div>
    )
  }

  const data = [
    { subject: '외로움', value: emotion.avg_loneliness, fullMark: 10 },
    { subject: '불안', value: emotion.avg_anxiety, fullMark: 10 },
    { subject: '우울', value: emotion.avg_depression, fullMark: 10 },
    { subject: '활력', value: emotion.avg_vitality, fullMark: 10 },
    { subject: '유대감', value: emotion.avg_connection, fullMark: 10 },
    { subject: '희망', value: emotion.avg_hope, fullMark: 10 },
  ]

  const getRiskColor = (risk) => {
    if (risk >= 7.0) return '#ff4444'
    if (risk >= 5.0) return '#ffaa00'
    return '#44cc88'
  }

  const getRiskLabel = (risk) => {
    if (risk >= 7.0) return '위험'
    if (risk >= 5.0) return '주의'
    return '안정'
  }

  return (
    <div className="chart-container">
      <p className="chart-date">{date} 감정 분석</p>

      {/* 위험도 요약 */}
      <div
        className="chart-risk"
        style={{ borderColor: getRiskColor(emotion.avg_overall_risk) }}
      >
        <span
          className="chart-risk-label"
          style={{ color: getRiskColor(emotion.avg_overall_risk) }}
        >
          {getRiskLabel(emotion.avg_overall_risk)}
        </span>
        <span className="chart-risk-score">
          위험도 {emotion.avg_overall_risk}점
        </span>
        <span className="chart-risk-max">
          최고 {emotion.max_overall_risk}점
        </span>
      </div>

      {/* 레이더 차트 */}
      <ResponsiveContainer width="100%" height={280}>
        <RadarChart data={data}>
          <PolarGrid />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fontSize: 13 }}
          />
          <Radar
            name="감정"
            dataKey="value"
            stroke="#4A90E2"
            fill="#4A90E2"
            fillOpacity={0.3}
          />
          <Tooltip />
        </RadarChart>
      </ResponsiveContainer>

      {/* 상세 점수 */}
      <div className="chart-details">
        {data.map((item, i) => (
          <div key={i} className="chart-detail-item">
            <span className="chart-detail-label">{item.subject}</span>
            <div className="chart-detail-bar-wrap">
              <div
                className="chart-detail-bar"
                style={{ width: `${item.value * 10}%` }}
              />
            </div>
            <span className="chart-detail-value">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
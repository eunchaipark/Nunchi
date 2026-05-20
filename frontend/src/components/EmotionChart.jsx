import {
    RadarChart,
    Radar,
    PolarGrid,
    PolarAngleAxis,
    ResponsiveContainer,
    Tooltip,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Legend,
} from 'recharts'
import '../styles/EmotionChart.css'

export default function EmotionChart({emotion, emotionRange, date}) {

    // 날짜 범위 선 그래프
    if (emotionRange && emotionRange.length > 0) {
        return (
            <div className="chart-container">
                <p className="chart-date">날짜별 감정 추이</p>

                <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={emotionRange}>
                        <CartesianGrid strokeDasharray="3 3"/>
                        <XAxis
                            dataKey="date"
                            tick={{fontSize: 11}}
                            tickFormatter={(d) => d.slice(5)} // MM-DD만 표시
                        />
                        <YAxis domain={[0, 10]} tick={{fontSize: 11}}/>
                        <Tooltip
                            labelFormatter={(d) => d}
                            formatter={(value, name) => [value, name]}
                        />
                        <Legend/>
                        <Line type="monotone" dataKey="avg_overall_risk" name="위험도" stroke="#ff4444" strokeWidth={2}
                              dot={true}/>
                        <Line type="monotone" dataKey="avg_loneliness" name="외로움" stroke="#8884d8" strokeWidth={1.5}
                              dot={false}/>
                        <Line type="monotone" dataKey="avg_anxiety" name="불안" stroke="#ffa500" strokeWidth={1.5}
                              dot={false}/>
                        <Line type="monotone" dataKey="avg_depression" name="우울" stroke="#6666ff" strokeWidth={1.5}
                              dot={false}/>
                        <Line type="monotone" dataKey="avg_vitality" name="활력" stroke="#44cc88" strokeWidth={1.5}
                              dot={false}/>
                        <Line type="monotone" dataKey="avg_connection" name="유대감" stroke="#00bcd4" strokeWidth={1.5}
                              dot={false}/>
                        <Line type="monotone" dataKey="avg_hope" name="희망" stroke="#ff69b4" strokeWidth={1.5}
                              dot={false}/>
                    </LineChart>
                </ResponsiveContainer>
            </div>
        )
    }

    // 날짜 1개 레이더 차트
    if (!emotion) {
        return (
            <div className="chart-empty">
                <p>날짜를 선택하고 조회 버튼을 눌러주세요</p>
            </div>
        )
    }

    const data = [
        {subject: '외로움', value: emotion.avg_loneliness, fullMark: 10},
        {subject: '불안', value: emotion.avg_anxiety, fullMark: 10},
        {subject: '우울', value: emotion.avg_depression, fullMark: 10},
        {subject: '활력', value: emotion.avg_vitality, fullMark: 10},
        {subject: '유대감', value: emotion.avg_connection, fullMark: 10},
        {subject: '희망', value: emotion.avg_hope, fullMark: 10},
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

            <div
                className="chart-risk"
                style={{borderColor: getRiskColor(emotion.avg_overall_risk)}}
            >
        <span
            className="chart-risk-label"
            style={{color: getRiskColor(emotion.avg_overall_risk)}}
        >
          {getRiskLabel(emotion.avg_overall_risk)}
        </span>
                <span className="chart-risk-score">위험도 {emotion.avg_overall_risk}점</span>
                <span className="chart-risk-max">최고 {emotion.max_overall_risk}점</span>
            </div>

            <ResponsiveContainer width="100%" height={280}>
                <RadarChart data={data}>
                    <PolarGrid/>
                    <PolarAngleAxis dataKey="subject" tick={{fontSize: 13}}/>
                    <Radar name="감정" dataKey="value" stroke="#4A90E2" fill="#4A90E2" fillOpacity={0.3}/>
                    <Tooltip/>
                </RadarChart>
            </ResponsiveContainer>

            <div className="chart-details">
                {data.map((item, i) => (
                    <div key={i} className="chart-detail-item">
                        <span className="chart-detail-label">{item.subject}</span>
                        <div className="chart-detail-bar-wrap">
                            <div
                                className="chart-detail-bar"
                                style={{width: `${item.value * 10}%`}}
                            />
                        </div>
                        <span className="chart-detail-value">{item.value}</span>
                    </div>
                ))}
            </div>
        </div>
    )
}
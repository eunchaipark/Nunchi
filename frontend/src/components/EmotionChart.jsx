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

const getRiskColor = (risk) => {
    if (risk >= 7.0) return '#C0392B'
    if (risk >= 5.0) return '#E67E22'
    return '#27AE60'
}

const getRiskLabel = (risk) => {
    if (risk >= 7.0) return '위험'
    if (risk >= 5.0) return '주의'
    return '안정'
}

const getRiskClass = (risk) => {
    if (risk >= 7.0) return 'danger'
    if (risk >= 5.0) return 'warning'
    return 'safe'
}

export default function EmotionChart({emotion, emotionRange, date}) {

    // 날짜 범위 선 그래프
    if (emotionRange && emotionRange.length > 0) {
        return (
            <div className="chart-container">
                <p className="chart-date">날짜별 감정 추이</p>
                <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={emotionRange}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E8E4E0"/>
                        <XAxis
                            dataKey="date"
                            tick={{fontSize: 11, fill: '#888'}}
                            tickFormatter={(d) => d.slice(5)}
                        />
                        <YAxis domain={[0, 10]} tick={{fontSize: 11, fill: '#888'}}/>
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#F7F5F2',
                                border: '1px solid #E0DDD9',
                                borderRadius: 10,
                            }}
                        />
                        <Legend/>
                        <Line type="monotone" dataKey="avg_overall_risk" name="위험도" stroke="#C0392B" strokeWidth={2} dot={true}/>
                        <Line type="monotone" dataKey="avg_loneliness" name="외로움" stroke="#8884d8" strokeWidth={1.5} dot={false}/>
                        <Line type="monotone" dataKey="avg_anxiety" name="불안" stroke="#E67E22" strokeWidth={1.5} dot={false}/>
                        <Line type="monotone" dataKey="avg_depression" name="우울" stroke="#5B6ABF" strokeWidth={1.5} dot={false}/>
                        <Line type="monotone" dataKey="avg_vitality" name="활력" stroke="#27AE60" strokeWidth={1.5} dot={false}/>
                        <Line type="monotone" dataKey="avg_connection" name="유대감" stroke="#16A085" strokeWidth={1.5} dot={false}/>
                        <Line type="monotone" dataKey="avg_hope" name="희망" stroke="#D98CA0" strokeWidth={1.5} dot={false}/>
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

    return (
        <div className="chart-container">
            <p className="chart-date">{date} 감정 분석</p>

            {/* 위험도 카드 */}
            <div className="chart-risk">
                <div className="chart-risk-left">
                    <span className={`chart-risk-label ${getRiskClass(emotion.avg_overall_risk)}`}>
                        {getRiskLabel(emotion.avg_overall_risk)}
                    </span>
                </div>
                <div className="chart-risk-right">
                    <span className="chart-risk-score">위험도 {emotion.avg_overall_risk}점</span>
                    <span className="chart-risk-max">최고 {emotion.max_overall_risk}점</span>
                </div>
            </div>

            {/* 레이더 차트 */}
            <ResponsiveContainer width="100%" height={260} style={{outline: 'none'}}>
                <RadarChart data={data} style={{outline: 'none'}}>
                    <PolarGrid stroke="#E0DDD9"/>
                    <PolarAngleAxis
                        dataKey="subject"
                        tick={{fontSize: 12, fill: '#666'}}
                    />
                    <Radar
                        name="감정"
                        dataKey="value"
                        stroke="#7D9BB5"
                        fill="#7D9BB5"
                        fillOpacity={0.35}
                        isAnimationActive={false}
                        dot={false}
                        activeDot={false}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#F7F5F2',
                            border: '1px solid #E0DDD9',
                            borderRadius: 10,
                        }}
                        cursor={false}
                    />
                </RadarChart>
            </ResponsiveContainer>
        </div>
    )
}
import { Text, View, useWindowDimensions } from 'react-native';
import Svg, { Defs, LinearGradient, Line, Path, Stop } from 'react-native-svg';

import { buildChartDateTicks, buildChartPriceTicks, type HistoryPoint } from '@/domain/history';
import { useAppColors } from '@/hooks/use-app-colors';
import { formatMoney } from '@/utils/format';

export function PriceChart({ points }: { points: HistoryPoint[] }) {
  const colors = useAppColors();
  const { width } = useWindowDimensions();
  const chartWidth = Math.min(width - 40, 720);
  const axisWidth = width < 390 ? 50 : 58;
  const plotWidth = chartWidth - axisWidth;
  const height = 230;
  if (points.length < 2) return null;

  const closes = points.map((point) => point.close);
  const min = Math.min(...closes);
  const max = Math.max(...closes);
  const spread = max - min || 1;
  const direction = closes.at(-1)! >= closes[0] ? 'up' : 'down';
  const directionColor = direction === 'up' ? colors.gain : colors.loss;
  const dateTicks = buildChartDateTicks(points);
  const priceTicks = buildChartPriceTicks(min, max);
  const coordinates = points.map((point, index) => ({
    x: (index / (points.length - 1)) * plotWidth,
    y: 18 + ((max - point.close) / spread) * (height - 44),
  }));
  const line = coordinates.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');
  const area = `${line} L ${plotWidth} ${height} L 0 ${height} Z`;

  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: colors.inkMuted, fontSize: 12 }}>LOW {formatMoney(min)}</Text>
        <Text style={{ color: colors.inkMuted, fontSize: 12 }}>HIGH {formatMoney(max)}</Text>
      </View>
      <View style={{ width: chartWidth, height, flexDirection: 'row' }}>
        <Svg
          width={plotWidth}
          height={height}
          accessibilityLabel={`Historical price chart from ${points[0].date} to ${points.at(-1)?.date}, ${direction}, low ${formatMoney(min)}, high ${formatMoney(max)}`}
        >
          <Defs>
            <LinearGradient id="area" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={directionColor} stopOpacity="0.24" />
              <Stop offset="1" stopColor={directionColor} stopOpacity="0" />
            </LinearGradient>
          </Defs>
          {priceTicks.map((tick) => (
            <Line key={tick.position} x1="0" x2={plotWidth} y1={height * tick.position} y2={height * tick.position} stroke={colors.line} />
          ))}
          {dateTicks.map((tick) => (
            <Line
              key={`${tick.label}-${tick.position}`}
              x1={plotWidth * tick.position}
              x2={plotWidth * tick.position}
              y1="0"
              y2={height}
              stroke={colors.line}
            />
          ))}
          <Path d={area} fill="url(#area)" />
          <Path d={line} fill="none" stroke={directionColor} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        </Svg>
        <View style={{ width: axisWidth, justifyContent: 'space-between', paddingLeft: 7 }}>
          {priceTicks.map((tick) => (
            <Text key={tick.position} numberOfLines={1} style={{ color: colors.inkMuted, fontSize: 10, fontVariant: ['tabular-nums'] }}>
              {tick.value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
            </Text>
          ))}
        </View>
      </View>
      <View style={{ width: plotWidth, flexDirection: 'row' }}>
        {dateTicks.map((tick, index) => (
          <Text
            key={`${tick.label}-${tick.position}`}
            style={{
              flex: 1,
              color: colors.inkMuted,
              fontSize: 11,
              fontVariant: ['tabular-nums'],
              textAlign: index === 0 ? 'left' : index === dateTicks.length - 1 ? 'right' : 'center',
            }}
          >
            {tick.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

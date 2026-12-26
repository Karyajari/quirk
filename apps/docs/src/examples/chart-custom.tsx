'use client';

import { Chart, type ChartColors } from '@quirk-ui/react/chart';

const plans = ['Free', 'Pro', 'Team', 'Enterprise'];
const seats = [420, 310, 180, 64];

// Defined outside the component, so the chart is not redrawn on every render.
const option = (colors: ChartColors) => ({
  grid: { left: 0, right: 24, top: 8, bottom: 0, outerBoundsMode: 'same' },
  tooltip: { backgroundColor: colors.surface, borderColor: colors.grid, textStyle: { color: colors.text } },
  xAxis: { type: 'value', axisLabel: { color: colors.subtle }, splitLine: { lineStyle: { color: colors.grid } } },
  yAxis: { type: 'category', inverse: true, data: plans, axisTick: { show: false }, axisLine: { lineStyle: { color: colors.grid } }, axisLabel: { color: colors.subtle } },
  series: [{ type: 'bar', data: seats, barMaxWidth: 24, itemStyle: { borderRadius: [0, 4, 4, 0] }, label: { show: true, position: 'right', color: colors.text } }],
});

export default function Example() {
  return <Chart aria-label={`Seats per plan: ${plans.map((plan, index) => `${plan} ${seats[index]}`).join(', ')}`} option={option} height={220} />;
}

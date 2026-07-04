import * as echarts from 'echarts/core'

/** 统一深海军蓝-亮蓝调色板 */
export const PALETTE = {
  brand: '#1E66F0',
  brandLight: '#5E9DFF',
  navy: '#0F1E36',
  high: '#DC3D43',
  mid: '#E89B2C',
  low: '#3AAE67',
  purple: '#7C5CFF',
  ink: '#1E293B',
  inkLight: '#475569',
  line: '#94A3B8',
}

export const AXIS_LINE = { lineStyle: { color: '#334155' } }
export const SPLIT_LINE = { lineStyle: { color: '#CBD5E1', type: 'dashed' as const } }
export const AXIS_LABEL = { color: '#1E293B', fontSize: 11 }
export const AXIS_NAME = { color: '#1E293B', fontSize: 12 }
export const LEGEND_STYLE = { textStyle: { color: '#1E293B', fontSize: 11 } }
export const TOOLTIP = {
  backgroundColor: 'rgba(16, 42, 67, 0.94)',
  borderColor: 'transparent',
  textStyle: { color: '#fff', fontSize: 12 },
  padding: [8, 12],
  extraCssText: 'border-radius:8px; backdrop-filter: blur(4px);',
  // 统一数值保留 2 位小数（仅对 number 生效）
  valueFormatter: (v: any) => (typeof v === 'number' ? v.toFixed(2) : v),
}

export function registerOnce() {
  // 占位，确保 echarts 已加载
  return echarts
}

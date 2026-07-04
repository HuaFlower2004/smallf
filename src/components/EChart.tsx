import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

interface Props {
  option: EChartsOption
  className?: string
  style?: React.CSSProperties
  onEvents?: Record<string, (params: any) => void>
}

export default function EChart({ option, className, style, onEvents }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const chartRef = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    if (!ref.current) return
    if (!chartRef.current) {
      chartRef.current = echarts.init(ref.current)
      if (onEvents) {
        Object.entries(onEvents).forEach(([k, fn]) =>
          chartRef.current!.on(k, fn as any),
        )
      }
    }
    chartRef.current.setOption(option, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [option])

  useEffect(() => {
    const handle = () => chartRef.current?.resize()
    window.addEventListener('resize', handle)
    const ro = new ResizeObserver(handle)
    if (ref.current) ro.observe(ref.current)
    return () => {
      window.removeEventListener('resize', handle)
      ro.disconnect()
      chartRef.current?.dispose()
      chartRef.current = null
    }
  }, [])

  return <div ref={ref} className={className} style={{ width: '100%', height: '100%', ...style }} />
}

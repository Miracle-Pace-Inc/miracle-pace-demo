import { Spinner } from '@/ui/components/spinner'
import {
  type ActiveElement,
  CategoryScale,
  Chart as ChartJS,
  type ChartEvent,
  type ChartOptions,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js'
import type { TFunction } from 'i18next'
import { useEffect, useState } from 'react'
import { Line } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
)

export interface ForexChartPoint {
  label: string
  polygonRate: number
  miracleRate: number
}

interface ForexChartCanvasProps {
  isLoading: boolean
  chartData: ForexChartPoint[]
  t: TFunction
}

function useCompactChart() {
  const [isCompact, setIsCompact] = useState(false)

  useEffect(() => {
    if (!window.matchMedia) return

    const mediaQuery = window.matchMedia('(max-width: 640px)')
    const handleChange = () => setIsCompact(mediaQuery.matches)

    handleChange()
    mediaQuery.addEventListener('change', handleChange)

    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  return isCompact
}

export function ForexChartCanvas({
  isLoading,
  chartData,
  t,
}: ForexChartCanvasProps) {
  const isCompact = useCompactChart()
  const [activePointIndex, setActivePointIndex] = useState<number | null>(null)
  const activePoint =
    activePointIndex === null ? chartData.at(-1) : chartData[activePointIndex]

  const handleActiveElements = (activeElements: ActiveElement[]) => {
    const nextIndex = activeElements[0]?.index
    setActivePointIndex(typeof nextIndex === 'number' ? nextIndex : null)
  }

  const chartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: isCompact ? 0 : 300,
    },
    layout: {
      padding: isCompact
        ? { top: 64, right: 0, bottom: 0, left: 0 }
        : { top: 8, right: 12, bottom: 4, left: 4 },
    },
    interaction: {
      mode: 'index',
      intersect: false,
    },
    onHover(_event: ChartEvent, activeElements) {
      if (!isCompact) return
      handleActiveElements(activeElements)
    },
    plugins: {
      legend: {
        display: !isCompact,
        position: 'top',
        align: 'end',
        labels: {
          color: '#475569',
          boxWidth: 10,
          boxHeight: 2,
          padding: 18,
          usePointStyle: true,
          font: {
            size: 12,
            weight: 600,
          },
        },
      },
      title: { display: false },
      tooltip: {
        enabled: !isCompact,
        backgroundColor: 'rgba(15, 23, 42, 0.92)',
        borderColor: 'rgba(148, 163, 184, 0.28)',
        borderWidth: 1,
        padding: 10,
        displayColors: true,
        titleFont: { size: 12, weight: 600 },
        bodyFont: { size: 12 },
        callbacks: {
          label: (context) =>
            `${context.dataset.label}: ${Number(context.parsed.y).toFixed(4)}`,
        },
      },
    },
    scales: {
      x: {
        ticks: {
          autoSkip: true,
          maxRotation: isCompact ? 0 : 45,
          minRotation: 0,
          maxTicksLimit: isCompact ? 3 : 8,
          color: '#64748b',
          padding: isCompact ? 6 : 3,
          font: { size: isCompact ? 9 : 12 },
        },
        grid: { display: false },
        border: { display: false },
      },
      y: {
        beginAtZero: false,
        position: 'right',
        ticks: {
          callback: (value) => Number(value).toFixed(4),
          maxTicksLimit: isCompact ? 3 : 6,
          color: '#64748b',
          font: { size: isCompact ? 9 : 12 },
          padding: isCompact ? 2 : 8,
        },
        grid: {
          color: 'rgba(148, 163, 184, 0.18)',
        },
        border: { display: false },
      },
    },
  }

  return (
    <div className="relative h-[360px] overflow-hidden rounded-lg border border-slate-200/80 bg-white p-2 shadow-inner sm:h-[390px] sm:p-4 lg:h-[420px]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-linear-to-b from-slate-50 to-transparent" />
      {isLoading ? (
        <div className="flex h-full items-center justify-center">
          <Spinner className="size-8" />
        </div>
      ) : chartData.length > 0 ? (
        <>
          <div className="absolute inset-x-2 top-2 z-10 rounded-md bg-white/90 px-2.5 py-2 text-[11px] ring-1 ring-slate-200/70 backdrop-blur-sm sm:hidden">
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="truncate font-semibold text-slate-700">
                {activePoint?.label}
              </span>
              <span className="shrink-0 text-[10px] font-medium text-slate-400">
                {t('chart.point.count.label', { count: chartData.length })}
              </span>
            </div>
            <span className="mr-3 inline-flex items-center gap-1.5 font-semibold text-slate-500">
              <span className="size-2 rounded-full bg-rose-600" />
              {activePoint?.polygonRate.toFixed(4)}
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-500">
              <span className="size-2 rounded-full bg-sky-600" />
              {activePoint?.miracleRate.toFixed(4)}
            </span>
          </div>
          <Line
            data={{
              labels: chartData.map((d) => d.label),
              datasets: [
                {
                  label: t('chart.polygon.rate.label'),
                  data: chartData.map((d) => d.polygonRate),
                  borderColor: 'rgb(225, 29, 72)',
                  backgroundColor: 'rgba(225, 29, 72, 0.08)',
                  borderWidth: isCompact ? 2.25 : 2.5,
                  tension: 0.35,
                  fill: false,
                  pointRadius: 0,
                  pointHoverRadius: isCompact ? 3 : 4,
                  pointHoverBorderWidth: 2,
                },
                {
                  label: t('chart.miracle.rate.label'),
                  data: chartData.map((d) => d.miracleRate),
                  borderColor: 'rgb(2, 132, 199)',
                  backgroundColor: 'rgba(2, 132, 199, 0.08)',
                  borderWidth: isCompact ? 2.25 : 2.5,
                  tension: 0.35,
                  fill: false,
                  pointRadius: 0,
                  pointHoverRadius: isCompact ? 3 : 4,
                  pointHoverBorderWidth: 2,
                },
              ],
            }}
            options={chartOptions}
            onMouseOut={() => setActivePointIndex(null)}
            onTouchEnd={() => setActivePointIndex(null)}
          />
        </>
      ) : (
        <p className="mt-20 text-center text-muted-foreground">
          {t('no.data.available.label')}
        </p>
      )}
    </div>
  )
}

"use client"

import * as React from "react"
import { toast } from "sonner"
import {
  ChartNoAxesCombined,
  ChartSpline,
  ChartColumnStacked,
  TrendingUp,
  ChartBarIncreasing,
  Gauge,
  BrainCog,
  ChartPie,
  SquareActivity,
  SmilePlus,
  Brain,
  School,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"

type TrendPoint = { x: string; y: number }
type StackedDatum = { label: string; values: { key: string; value: number }[] }
type DonutSlice = { label: string; value: number; color?: string }

export type InstitutionalDashboardProps = {
  className?: string
  style?: React.CSSProperties
  /**
   * Semester or time range filter values the parent wants to control
   */
  defaultRange?: "last-30" | "last-90" | "semester" | "year"
  /**
   * Data props (all optional; component provides safe defaults)
   */
  stressTrend?: TrendPoint[]
  crisisTrend?: TrendPoint[]
  seasonalTrend?: TrendPoint[]
  resourceUtilization?: StackedDatum[]
  interventionOutcomes?: DonutSlice[]
  demographicsByDept?: StackedDatum[]
  benchmarking?: {
    institutionPercentile: number
    peerAverageStress: number
    ourStress: number
    historicalChangePct: number
  }
  earlyWarnings?: {
    riskIndex: number // 0..100
    indicators: { label: string; severity: "low" | "medium" | "high" }[]
    recommendations: string[]
  }
}

const chartPalette = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
]

/**
 * Minimal, accessible SVG line chart for small trends
 */
function MiniLineChart({
  data,
  stroke = "var(--chart-3)",
  ariaLabel,
}: {
  data: TrendPoint[]
  stroke?: string
  ariaLabel: string
}) {
  const width = 320
  const height = 96
  const padding = 12

  const ys = data.map((d) => d.y)
  const minY = Math.min(...ys, 0)
  const maxY = Math.max(...ys, 1)
  const xs = data.map((_, i) => i)
  const minX = 0
  const maxX = Math.max(xs.length - 1, 1)

  const scaleX = (i: number) =>
    padding + (i - minX) * ((width - padding * 2) / (maxX - minX || 1))
  const scaleY = (v: number) =>
    height - padding - (v - minY) * ((height - padding * 2) / (maxY - minY || 1))

  const dAttr = data
    .map((p, i) => `${i === 0 ? "M" : "L"} ${scaleX(i)} ${scaleY(p.y)}`)
    .join(" ")

  const areaPath =
    `M ${scaleX(0)} ${scaleY(data[0]?.y ?? 0)} ` +
    data.map((p, i) => `L ${scaleX(i)} ${scaleY(p.y)}`).join(" ") +
    ` L ${scaleX(maxX)} ${height - padding} L ${scaleX(0)} ${height - padding} Z`

  return (
    <svg
      role="img"
      aria-label={ariaLabel}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-24"
    >
      <title>{ariaLabel}</title>
      <desc>Line chart showing trend values over time.</desc>
      <defs>
        <linearGradient id="areaGrad" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.25" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width={width} height={height} fill="transparent" />
      <path d={areaPath} fill="url(#areaGrad)" />
      <path d={dAttr} fill="none" stroke={stroke} strokeWidth={2} />
      {data.map((p, i) => (
        <circle
          key={i}
          cx={scaleX(i)}
          cy={scaleY(p.y)}
          r={2.5}
          fill={stroke}
          aria-hidden="true"
        />
      ))}
    </svg>
  )
}

/**
 * Minimal stacked column chart using flex rows per category
 */
function StackedBars({
  data,
  keys,
  ariaLabel,
}: {
  data: StackedDatum[]
  keys: string[]
  ariaLabel: string
}) {
  const totals = data.map((d) => d.values.reduce((s, v) => s + v.value, 0))
  const maxTotal = Math.max(...totals, 1)

  return (
    <div role="group" aria-label={ariaLabel} className="space-y-3">
      {data.map((d, idx) => {
        const total = totals[idx]
        return (
          <div key={d.label} className="w-full">
            <div className="mb-1 flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-foreground">{d.label}</span>
              <span className="text-xs text-muted-foreground">{total}</span>
            </div>
            <div
              className="flex h-3 w-full overflow-hidden rounded-full bg-muted"
              aria-label={`${d.label} total ${total}`}
            >
              {keys.map((k, i) => {
                const v = d.values.find((vv) => vv.key === k)?.value ?? 0
                const pct = (v / maxTotal) * 100
                return (
                  <div
                    key={k}
                    className="h-full"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: chartPalette[i % chartPalette.length],
                    }}
                    aria-hidden={v === 0}
                  />
                )
              })}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              {keys.map((k, i) => {
                const v = d.values.find((vv) => vv.key === k)?.value ?? 0
                return (
                  <div key={k} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span
                      className="inline-block h-2 w-2 rounded"
                      style={{ backgroundColor: chartPalette[i % chartPalette.length] }}
                    />
                    <span className="min-w-0 truncate">{k}</span>
                    <span aria-label={`${k} count`}>{v}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/**
 * Minimal donut chart
 */
function Donut({
  data,
  size = 140,
  thickness = 14,
  ariaLabel,
}: {
  data: DonutSlice[]
  size?: number
  thickness?: number
  ariaLabel: string
}) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1
  const radius = (size - thickness) / 2
  const circumference = 2 * Math.PI * radius

  let acc = 0
  const segments = data.map((d, i) => {
    const value = d.value / total
    const length = value * circumference
    const dasharray = `${length} ${circumference - length}`
    const dashoffset = -(acc * circumference)
    acc += value
    return {
      ...d,
      dasharray,
      dashoffset,
      color: d.color ?? chartPalette[i % chartPalette.length],
    }
  })

  return (
    <div className="relative inline-flex items-center justify-center" role="img" aria-label={ariaLabel}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <g transform={`translate(${size / 2}, ${size / 2})`}>
          {segments.map((s, i) => (
            <circle
              key={i}
              r={radius}
              cx={0}
              cy={0}
              fill="transparent"
              stroke={s.color}
              strokeWidth={thickness}
              strokeDasharray={s.dasharray}
              strokeDashoffset={s.dashoffset}
              transform="rotate(-90)"
            />
          ))}
          <circle
            r={radius}
            cx={0}
            cy={0}
            fill="transparent"
            stroke="var(--muted)"
            strokeWidth={1}
            opacity={0.2}
          />
        </g>
      </svg>
      <div className="absolute text-center">
        <div className="text-sm font-medium text-foreground">Outcomes</div>
        <div className="text-xs text-muted-foreground">{total} cases</div>
      </div>
    </div>
  )
}

export default function InstitutionalDashboard({
  className,
  style,
  defaultRange = "semester",
  stressTrend = [
    { x: "W1", y: 48 },
    { x: "W2", y: 52 },
    { x: "W3", y: 57 },
    { x: "W4", y: 59 },
    { x: "W5", y: 55 },
    { x: "W6", y: 62 },
    { x: "W7", y: 64 },
    { x: "W8", y: 61 },
  ],
  crisisTrend = [
    { x: "W1", y: 3 },
    { x: "W2", y: 4 },
    { x: "W3", y: 5 },
    { x: "W4", y: 4 },
    { x: "W5", y: 6 },
    { x: "W6", y: 7 },
    { x: "W7", y: 5 },
    { x: "W8", y: 6 },
  ],
  seasonalTrend = [
    { x: "Fall", y: 58 },
    { x: "Winter", y: 61 },
    { x: "Spring", y: 54 },
    { x: "Summer", y: 47 },
  ],
  resourceUtilization = [
    {
      label: "Counseling",
      values: [
        { key: "Booked", value: 320 },
        { key: "Attended", value: 285 },
        { key: "Follow-ups", value: 128 },
      ],
    },
    {
      label: "Peer Support",
      values: [
        { key: "Joined", value: 610 },
        { key: "Active", value: 420 },
        { key: "Referrals", value: 96 },
      ],
    },
    {
      label: "Workshops",
      values: [
        { key: "Registered", value: 480 },
        { key: "Showed Up", value: 350 },
        { key: "Completed", value: 290 },
      ],
    },
  ],
  interventionOutcomes = [
    { label: "Improved", value: 260 },
    { label: "Stable", value: 140 },
    { label: "Escalated", value: 35 },
  ],
  demographicsByDept = [
    {
      label: "Engineering",
      values: [
        { key: "Low risk", value: 420 },
        { key: "Moderate", value: 220 },
        { key: "High", value: 58 },
      ],
    },
    {
      label: "Arts",
      values: [
        { key: "Low risk", value: 360 },
        { key: "Moderate", value: 180 },
        { key: "High", value: 40 },
      ],
    },
    {
      label: "Sciences",
      values: [
        { key: "Low risk", value: 390 },
        { key: "Moderate", value: 210 },
        { key: "High", value: 61 },
      ],
    },
  ],
  benchmarking = {
    institutionPercentile: 78,
    peerAverageStress: 61,
    ourStress: 58,
    historicalChangePct: -6.2,
  },
  earlyWarnings = {
    riskIndex: 64,
    indicators: [
      { label: "Midterm week pressure", severity: "high" },
      { label: "Wait times spiking", severity: "medium" },
      { label: "After-hours chat load", severity: "medium" },
    ],
    recommendations: [
      "Extend counseling hours during assessment weeks",
      "Add two peer support group sessions on weekdays",
      "Push campus-wide stress management micro-modules",
    ],
  },
}: InstitutionalDashboardProps) {
  const [range, setRange] = React.useState(defaultRange)
  const [benchCompare, setBenchCompare] = React.useState<"peers" | "history">("peers")
  const [autoAlerts, setAutoAlerts] = React.useState(true)

  const exportReport = () => {
    toast.success("Report exported", {
      description: "A CSV with anonymized, aggregate metrics has been generated.",
    })
  }

  const generateStakeholderReport = (who: string) => {
    toast.info(`Generated ${who} report`, {
      description: "Customized insights prepared with relevant KPIs and charts.",
    })
  }

  const connectSystems = () => {
    toast.success("Connected to campus systems", {
      description: "Secure integration enabled for anonymized, population-level analytics.",
    })
  }

  const keysUtil = Array.from(
    new Set(resourceUtilization.flatMap((d) => d.values.map((v) => v.key))),
  )
  const keysDemo = Array.from(
    new Set(demographicsByDept.flatMap((d) => d.values.map((v) => v.key))),
  )

  return (
    <section
      className={cn(
        "w-full max-w-full rounded-lg bg-card shadow-sm ring-1 ring-border",
        "p-4 sm:p-6 lg:p-8",
        className,
      )}
      style={style}
      aria-label="Institutional analytics dashboard"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <SquareActivity className="h-5 w-5 text-primary" aria-hidden="true" />
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Institutional Insights</h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Anonymized, population-level mental health analytics to guide campus strategy.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="secondary" onClick={connectSystems} className="bg-secondary">
                  <BrainCog className="mr-2 h-4 w-4" />
                  Connect systems
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Integrate with campus health and SIS</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <Button variant="outline" onClick={exportReport}>
            <ChartNoAxesCombined className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-4">
        <Card className="bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Stress index</CardTitle>
            <CardDescription>Average self-reported score</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="flex items-center justify-between">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-semibold">{stressTrend.at(-1)?.y ?? 0}</span>
                <Badge variant="secondary" className="bg-accent text-accent-foreground">
                  <TrendingUp className="mr-1 h-3.5 w-3.5" />
                  {(stressTrend.at(-1)?.y ?? 0) - (stressTrend[0]?.y ?? 0) >= 0 ? "+ " : ""}
                  {(((stressTrend.at(-1)?.y ?? 0) - (stressTrend[0]?.y ?? 1)) /
                    Math.max(stressTrend[0]?.y ?? 1, 1) *
                    100).toFixed(1)}
                  %
                </Badge>
              </div>
              <School className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="mt-3">
              <MiniLineChart data={stressTrend} ariaLabel="Stress trend line chart" stroke="var(--chart-3)" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Crisis incidents</CardTitle>
            <CardDescription>Weekly aggregate count</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="flex items-center justify-between">
              <span className="text-3xl font-semibold">{crisisTrend.at(-1)?.y ?? 0}</span>
              <Gauge className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="mt-3">
              <MiniLineChart data={crisisTrend} ariaLabel="Crisis incidents trend" stroke="var(--chart-1)" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Resource utilization</CardTitle>
            <CardDescription>Most used services this term</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="space-y-2">
              {resourceUtilization.slice(0, 3).map((r, i) => {
                const total = r.values.reduce((s, v) => s + v.value, 0)
                const pct = Math.min(100, (total / 1000) * 100)
                return (
                  <div key={r.label} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{r.label}</span>
                      <span className="text-muted-foreground">{total}</span>
                    </div>
                    <Progress value={pct} aria-label={`${r.label} utilization`} />
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Early warning index</CardTitle>
            <CardDescription>Population-level risk</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="flex items-center justify-between">
              <div className="flex items-end gap-2">
                <span className="text-3xl font-semibold">{earlyWarnings.riskIndex}</span>
                <span className="text-xs text-muted-foreground mb-1">/ 100</span>
              </div>
              <Brain className="h-5 w-5 text-muted-foreground" />
            </div>
            <Progress
              value={earlyWarnings.riskIndex}
              aria-label="Early warning index"
              className="mt-3"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {earlyWarnings.indicators.map((ind) => (
                <Badge
                  key={ind.label}
                  variant="secondary"
                  className={cn(
                    "bg-secondary text-secondary-foreground",
                    ind.severity === "high" && "bg-destructive text-destructive-foreground",
                    ind.severity === "medium" && "bg-accent text-accent-foreground",
                  )}
                >
                  {ind.label}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 sm:gap-6 lg:grid-cols-3">
        <Card className="bg-card lg:col-span-2">
          <CardHeader className="pb-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <ChartSpline className="h-4 w-4 text-primary" />
                  Seasonal trend analysis
                </CardTitle>
                <CardDescription>Patterns across academic cycles</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Select onValueChange={(v) => setRange(v as typeof range)} defaultValue={defaultRange}>
                  <SelectTrigger className="w-[150px]" aria-label="Select time range">
                    <SelectValue placeholder="Select range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="last-30">Last 30 days</SelectItem>
                    <SelectItem value="last-90">Last 90 days</SelectItem>
                    <SelectItem value="semester">This semester</SelectItem>
                    <SelectItem value="year">This year</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex items-center gap-2">
                  <Switch
                    id="auto-alerts"
                    checked={autoAlerts}
                    onCheckedChange={setAutoAlerts}
                    aria-label="Toggle automated alerts"
                  />
                  <label htmlFor="auto-alerts" className="text-sm text-muted-foreground">
                    Auto alerts
                  </label>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <MiniLineChart
                  data={seasonalTrend}
                  ariaLabel="Seasonal stress trends"
                  stroke="var(--chart-4)"
                />
                <div className="mt-2 text-sm text-muted-foreground">
                  Peak periods typically around Winter exams; consider proactive campaigns during {seasonalTrend.reduce((max, cur) => (cur.y > max.y ? cur : max), seasonalTrend[0]).x}.
                </div>
              </div>
              <div className="rounded-lg border bg-muted/20 p-3">
                <div className="flex items-center gap-2">
                  <SmilePlus className="h-4 w-4 text-primary" />
                  <p className="text-sm font-medium">Recommendations</p>
                </div>
                <ul className="mt-2 list-disc pl-5 text-sm text-muted-foreground">
                  {earlyWarnings.recommendations.map((r) => (
                    <li key={r} className="break-words">{r}</li>
                  ))}
                </ul>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" onClick={() => generateStakeholderReport("Dean")}>
                    <School className="mr-2 h-4 w-4" />
                    Dean report
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => generateStakeholderReport("Counseling")}>
                    <BrainCog className="mr-2 h-4 w-4" />
                    Counseling report
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <ChartPie className="h-4 w-4 text-primary" />
              Intervention outcomes
            </CardTitle>
            <CardDescription>Aggregate post-intervention status</CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="flex items-center gap-6">
              <Donut data={interventionOutcomes} ariaLabel="Intervention outcomes donut chart" />
              <div className="min-w-0 space-y-2">
                {interventionOutcomes.map((s, i) => (
                  <div key={s.label} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="inline-block h-2.5 w-2.5 rounded"
                        style={{ backgroundColor: chartPalette[i % chartPalette.length] }}
                        aria-hidden="true"
                      />
                      <span className="text-sm">{s.label}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
            <Separator className="my-4" />
            <div className="text-xs text-muted-foreground">
              Outcomes are aggregated and anonymized; no individual data is displayed.
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 sm:gap-6 lg:grid-cols-3">
        <Card className="bg-card lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <ChartColumnStacked className="h-4 w-4 text-primary" />
              Resource allocation insights
            </CardTitle>
            <CardDescription>Which services are most utilized and effective</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <StackedBars
              data={resourceUtilization}
              keys={keysUtil}
              ariaLabel="Resource utilization stacked bars"
            />
            <div className="mt-4 rounded-lg bg-secondary p-3 text-sm text-secondary-foreground">
              Tip: Reallocate staff toward services with high bookings but lower completion to improve follow-through.
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <ChartBarIncreasing className="h-4 w-4 text-primary" />
              Benchmarking
            </CardTitle>
            <CardDescription>Peers vs. historical performance</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <Tabs defaultValue="peers" onValueChange={(v) => setBenchCompare(v as typeof benchCompare)} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="peers">Peers</TabsTrigger>
                <TabsTrigger value="history">History</TabsTrigger>
              </TabsList>
              <TabsContent value="peers" className="mt-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Our stress index</span>
                    <span className="font-medium">{benchmarking.ourStress}</span>
                  </div>
                  <Progress value={(benchmarking.ourStress / 100) * 100} aria-label="Our stress index" />
                  <div className="flex items-center justify-between text-sm">
                    <span>Peer average</span>
                    <span className="font-medium">{benchmarking.peerAverageStress}</span>
                  </div>
                  <Progress value={(benchmarking.peerAverageStress / 100) * 100} aria-label="Peer stress index" />
                  <div className="mt-2 text-xs text-muted-foreground">
                    Percentile: <span className="font-medium text-foreground">{benchmarking.institutionPercentile}th</span>
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="history" className="mt-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Change vs. last year</span>
                    <Badge variant="secondary" className="bg-accent text-accent-foreground">
                      <TrendingUp className="mr-1 h-3.5 w-3.5" />
                      {benchmarking.historicalChangePct}%
                    </Badge>
                  </div>
                  <div className="mt-2 text-xs text-muted-foreground">
                    Trend indicates {benchmarking.historicalChangePct < 0 ? "improvement" : "deterioration"} in average stress levels.
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 sm:gap-6 lg:grid-cols-3">
        <Card className="bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <ChartBarIncreasing className="h-4 w-4 text-primary" />
              Demographics by department
            </CardTitle>
            <CardDescription>Risk category distribution</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <StackedBars
              data={demographicsByDept}
              keys={keysDemo}
              ariaLabel="Department risk distribution"
            />
          </CardContent>
        </Card>

        <Card className="bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <SquareActivity className="h-4 w-4 text-primary" />
              Alerts
            </CardTitle>
            <CardDescription>Concerning trends requiring attention</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="space-y-3">
              {earlyWarnings.indicators.map((ind) => (
                <div
                  key={ind.label}
                  className={cn(
                    "rounded-md border p-3",
                    ind.severity === "high" && "border-destructive/50 bg-destructive/5",
                    ind.severity === "medium" && "bg-accent/30",
                    ind.severity === "low" && "bg-muted",
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium">{ind.label}</span>
                    <Badge
                      variant="secondary"
                      className={cn(
                        "text-xs",
                        ind.severity === "high" && "bg-destructive text-destructive-foreground",
                        ind.severity === "medium" && "bg-accent text-accent-foreground",
                      )}
                    >
                      {ind.severity}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Automated monitoring flags this trend at the population level. No PII is processed.
                  </p>
                </div>
              ))}
              <Button
                className="w-full"
                onClick={() => toast.message("Alert routing updated", { description: "High severity alerts will notify counseling leadership and student affairs." })}
              >
                Update routing
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <ChartBarIncreasing className="h-4 w-4 text-primary" />
              Custom reporting
            </CardTitle>
            <CardDescription>Generate insights per stakeholder</CardDescription>
          </CardHeader>
          <CardContent className="pt-2 space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Audience</label>
              <Select onValueChange={(v) => generateStakeholderReport(v)}>
                <SelectTrigger aria-label="Select audience">
                  <SelectValue placeholder="Choose audience" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Provost">Provost</SelectItem>
                  <SelectItem value="Dean">Dean</SelectItem>
                  <SelectItem value="Counseling">Counseling</SelectItem>
                  <SelectItem value="Student Affairs">Student Affairs</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Focus</label>
              <div className="flex flex-wrap gap-2">
                {["Stress", "Crisis", "Utilization", "Outcomes", "Demographics"].map((f, i) => (
                  <Badge key={f} variant="secondary" className="cursor-pointer bg-secondary text-secondary-foreground hover:opacity-90">
                    {f}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Include recommendations</label>
              <div className="flex items-center gap-2">
                <Switch id="include-recs" defaultChecked aria-label="Include recommendations" />
                <label htmlFor="include-recs" className="text-sm text-muted-foreground">
                  Tailored to audience
                </label>
              </div>
            </div>
            <div className="flex gap-2">
              <Button className="flex-1" onClick={() => toast.success("Report generated", { description: "Ready to share with selected audience." })}>
                Generate report
              </Button>
              <Button variant="outline" className="flex-1" onClick={exportReport}>
                Download CSV
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="sr-only" aria-live="polite">
        Current range: {range}. Benchmark view: {benchCompare}. Auto alerts {autoAlerts ? "enabled" : "disabled"}.
      </div>
    </section>
  )
}
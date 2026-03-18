"use client";

import { useState } from "react";
import Link from "next/link";
import { StoryPlan } from "@/types/storyPlan";
import { PILLAR_COLORS } from "@/lib/utils";

interface CalendarViewProps {
  plans: StoryPlan[];
  view: "mes" | "semana" | "dia";
}

const WEEKDAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

const MONTH_NAMES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

function plansByDate(plans: StoryPlan[]): Record<string, StoryPlan[]> {
  const map: Record<string, StoryPlan[]> = {};
  for (const p of plans) {
    if (!map[p.date]) map[p.date] = [];
    map[p.date].push(p);
  }
  return map;
}

function toISODate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function startOfWeek(d: Date): Date {
  const day = d.getDay(); // 0=Sun
  const diff = day === 0 ? -6 : 1 - day; // adjust to Mon
  const result = new Date(d);
  result.setDate(d.getDate() + diff);
  return result;
}

function PlanChip({ plan, compact = false }: { plan: StoryPlan; compact?: boolean }) {
  const colorClass = PILLAR_COLORS[plan.pillar];
  return (
    <Link
      href={`/dashboard/${plan.id}`}
      className={`block truncate rounded px-1.5 py-0.5 text-xs font-medium transition-opacity hover:opacity-80 ${colorClass} ${compact ? "text-[10px]" : ""}`}
      title={plan.title}
    >
      {plan.title}
    </Link>
  );
}

export function CalendarView({ plans, view }: CalendarViewProps) {
  const today = new Date();
  const [current, setCurrent] = useState(new Date(today.getFullYear(), today.getMonth(), today.getDate()));
  const byDate = plansByDate(plans);

  if (view === "mes") return <MonthView current={current} setCurrent={setCurrent} byDate={byDate} />;
  if (view === "semana") return <WeekView current={current} setCurrent={setCurrent} byDate={byDate} />;
  return <DayView current={current} setCurrent={setCurrent} byDate={byDate} />;
}

function MonthView({
  current,
  setCurrent,
  byDate,
}: {
  current: Date;
  setCurrent: (d: Date) => void;
  byDate: Record<string, StoryPlan[]>;
}) {
  const year = current.getFullYear();
  const month = current.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1; // Mon=0

  const today = toISODate(new Date());

  const cells: (number | null)[] = [
    ...Array(startOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  // pad to full weeks
  while (cells.length % 7 !== 0) cells.push(null);

  function prev() {
    setCurrent(new Date(year, month - 1, 1));
  }
  function next() {
    setCurrent(new Date(year, month + 1, 1));
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button onClick={prev} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-500">
          ←
        </button>
        <span className="text-sm font-semibold text-gray-900">
          {MONTH_NAMES[month]} {year}
        </span>
        <button onClick={next} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-500">
          →
        </button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 mb-1">
        {WEEKDAYS.map((d) => (
          <div key={d} className="text-center text-xs font-semibold text-gray-400 py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 border-l border-t border-gray-100">
        {cells.map((day, i) => {
          const dateStr = day
            ? `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
            : null;
          const dayPlans = dateStr ? (byDate[dateStr] ?? []) : [];
          const isToday = dateStr === today;

          return (
            <div
              key={i}
              className="min-h-[90px] border-r border-b border-gray-100 p-1.5"
            >
              {day && (
                <>
                  <span
                    className={`inline-flex w-6 h-6 items-center justify-center rounded-full text-xs font-medium mb-1 ${
                      isToday
                        ? "text-white"
                        : "text-gray-500"
                    }`}
                    style={isToday ? { backgroundColor: "#0C1232" } : {}}
                  >
                    {day}
                  </span>
                  <div className="space-y-0.5">
                    {dayPlans.slice(0, 2).map((p) => (
                      <PlanChip key={p.id} plan={p} compact />
                    ))}
                    {dayPlans.length > 2 && (
                      <span className="text-[10px] text-gray-400 px-1">
                        +{dayPlans.length - 2} mais
                      </span>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DayView({
  current,
  setCurrent,
  byDate,
}: {
  current: Date;
  setCurrent: (d: Date) => void;
  byDate: Record<string, StoryPlan[]>;
}) {
  const dateStr = toISODate(current);
  const dayPlans = byDate[dateStr] ?? [];
  const isToday = dateStr === toISODate(new Date());

  function prev() {
    const d = new Date(current);
    d.setDate(d.getDate() - 1);
    setCurrent(d);
  }
  function next() {
    const d = new Date(current);
    d.setDate(d.getDate() + 1);
    setCurrent(d);
  }

  const label = `${WEEKDAYS[(current.getDay() + 6) % 7]}, ${current.getDate()} de ${MONTH_NAMES[current.getMonth()]} ${current.getFullYear()}`;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button onClick={prev} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-500">
          ←
        </button>
        <span className={`text-sm font-semibold ${isToday ? "" : "text-gray-900"}`} style={isToday ? { color: "#0C1232" } : {}}>
          {isToday ? "Hoje — " : ""}{label}
        </span>
        <button onClick={next} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-500">
          →
        </button>
      </div>

      {dayPlans.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-sm text-gray-400">Nenhum plano para este dia.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {dayPlans.map((p) => (
            <Link
              key={p.id}
              href={`/dashboard/${p.id}`}
              className="block bg-gray-50 hover:bg-gray-100 rounded-xl p-4 transition-colors border border-gray-100 hover:border-gray-200"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  {p.time && (
                    <p className="text-xs text-gray-400 mb-1">{p.time}</p>
                  )}
                  <p className="text-sm font-semibold text-gray-900">{p.title}</p>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{p.summary}</p>
                </div>
                <span className="text-xs font-medium flex-shrink-0" style={{ color: "#E80000" }}>
                  Ver →
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function WeekView({
  current,
  setCurrent,
  byDate,
}: {
  current: Date;
  setCurrent: (d: Date) => void;
  byDate: Record<string, StoryPlan[]>;
}) {
  const weekStart = startOfWeek(current);
  const today = toISODate(new Date());

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return d;
  });

  function prev() {
    const d = new Date(weekStart);
    d.setDate(d.getDate() - 7);
    setCurrent(new Date(d.getFullYear(), d.getMonth(), 1));
    // keep week tracking via weekStart derived from current
    setCurrent(d);
  }
  function next() {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + 7);
    setCurrent(d);
  }

  const rangeLabel = (() => {
    const end = days[6];
    const startMonth = MONTH_NAMES[weekStart.getMonth()].slice(0, 3);
    const endMonth = MONTH_NAMES[end.getMonth()].slice(0, 3);
    if (startMonth === endMonth) {
      return `${weekStart.getDate()}–${end.getDate()} ${startMonth} ${end.getFullYear()}`;
    }
    return `${weekStart.getDate()} ${startMonth} – ${end.getDate()} ${endMonth} ${end.getFullYear()}`;
  })();

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button onClick={prev} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-500">
          ←
        </button>
        <span className="text-sm font-semibold text-gray-900">{rangeLabel}</span>
        <button onClick={next} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-500">
          →
        </button>
      </div>

      {/* Week columns */}
      <div className="grid grid-cols-7 border-l border-t border-gray-100">
        {days.map((d, i) => {
          const dateStr = toISODate(d);
          const dayPlans = byDate[dateStr] ?? [];
          const isToday = dateStr === today;

          return (
            <div key={i} className="border-r border-b border-gray-100">
              {/* Day header */}
              <div className={`text-center py-2 border-b border-gray-100 ${isToday ? "bg-mkz-navy" : "bg-gray-50"}`}>
                <p className={`text-[10px] font-medium ${isToday ? "text-white/60" : "text-gray-400"}`}>
                  {WEEKDAYS[i]}
                </p>
                <p className={`text-sm font-bold ${isToday ? "text-white" : "text-gray-700"}`}>
                  {d.getDate()}
                </p>
              </div>
              {/* Plans */}
              <div className="p-1.5 space-y-1 min-h-[120px]">
                {dayPlans.map((p) => (
                  <PlanChip key={p.id} plan={p} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

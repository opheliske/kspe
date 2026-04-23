"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { format, eachDayOfInterval, parseISO, subDays } from "date-fns";
import { fr } from "date-fns/locale";
import { calculateAdherence } from "@/lib/utils/adherence";

interface Props {
  sessions: { date: string; eva: number | null }[];
  completions: { completed_at: string }[];
  programStartDate?: string;
  programEndDate?: string;
}

export function ProgressionCharts({ sessions, completions, programStartDate, programEndDate }: Props) {
  const now = new Date();
  const thirtyDaysAgo = subDays(now, 30);

  // EVA trend from sessions
  const evaData = sessions
    .filter((s) => s.eva !== null)
    .map((s) => ({
      date: format(parseISO(s.date), "d MMM", { locale: fr }),
      eva: s.eva,
    }));

  // Adherence by day (last 30 days)
  const days = eachDayOfInterval({ start: thirtyDaysAgo, end: now });
  const completionsByDay = completions.reduce<Record<string, number>>((acc, c) => {
    const day = c.completed_at.slice(0, 10);
    acc[day] = (acc[day] ?? 0) + 1;
    return acc;
  }, {});

  const adherenceData = days.map((d) => {
    const key = d.toISOString().slice(0, 10);
    return {
      date: format(d, "d/M"),
      exercises: completionsByDay[key] ?? 0,
    };
  });

  const totalCompleted = completions.length;
  const avgPerDay = totalCompleted > 0 ? (totalCompleted / 30).toFixed(1) : "0";

  return (
    <div className="flex flex-col gap-6">
      {/* Summary */}
      <div className="grid grid-cols-2 gap-3">
        <div className="kspe-card text-center">
          <p className="text-xs text-kspe-muted font-lora">Exercices effectués</p>
          <p className="font-playfair font-bold text-kspe-brown text-2xl">{totalCompleted}</p>
          <p className="text-xs text-kspe-muted">30 derniers jours</p>
        </div>
        <div className="kspe-card text-center">
          <p className="text-xs text-kspe-muted font-lora">Moyenne / jour</p>
          <p className="font-playfair font-bold text-kspe-brown text-2xl">{avgPerDay}</p>
          <p className="text-xs text-kspe-muted">exercices/jour</p>
        </div>
      </div>

      {/* EVA trend */}
      {evaData.length > 0 && (
        <div className="kspe-card">
          <p className="text-sm font-playfair font-bold text-kspe-brown mb-3">Évolution de la douleur</p>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={evaData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#C9BC99" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#7A6951" }} />
              <YAxis domain={[0, 10]} tick={{ fontSize: 10, fill: "#7A6951" }} />
              <Tooltip
                contentStyle={{ borderRadius: "10px", border: "0.5px solid #C9BC99", fontSize: 12 }}
              />
              <Line
                type="monotone"
                dataKey="eva"
                stroke="#3D2416"
                strokeWidth={2}
                dot={{ r: 3, fill: "#3D2416" }}
                name="EVA"
              />
            </LineChart>
          </ResponsiveContainer>
          <p className="text-xs text-kspe-muted font-lora italic mt-1 text-center">
            Échelle de 0 (aucune douleur) à 10 (maximale)
          </p>
        </div>
      )}

      {/* Adherence bar chart */}
      <div className="kspe-card">
        <p className="text-sm font-playfair font-bold text-kspe-brown mb-3">Adhérence aux exercices</p>
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={adherenceData.slice(-14)} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#C9BC99" />
            <XAxis dataKey="date" tick={{ fontSize: 9, fill: "#7A6951" }} interval={2} />
            <YAxis tick={{ fontSize: 9, fill: "#7A6951" }} />
            <Tooltip
              contentStyle={{ borderRadius: "10px", border: "0.5px solid #C9BC99", fontSize: 11 }}
            />
            <Bar dataKey="exercises" fill="#3D2416" name="Exercices" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
        <p className="text-xs text-kspe-muted font-lora italic mt-1 text-center">14 derniers jours</p>
      </div>
    </div>
  );
}

"use client";

import { format, addDays, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import Link from "next/link";
import type { Appointment } from "@/types/database";

interface AppointmentWithPatient extends Appointment {
  patient?: {
    first_name: string;
    last_name: string;
    avatar_url: string | null;
  };
}

interface Props {
  appointments: AppointmentWithPatient[];
  weekStart: string;
}

const WORK_HOURS = Array.from({ length: 11 }, (_, i) => i + 8); // 8h - 18h

function getSlotPosition(startAt: string): { top: number; height: number } {
  const date = parseISO(startAt);
  const hours = date.getHours() + date.getMinutes() / 60;
  const top = (hours - 8) * 48; // 48px per hour
  return { top, height: 48 };
}

export function AgendaWeekView({ appointments, weekStart }: Props) {
  const start = parseISO(weekStart);
  const days = Array.from({ length: 5 }, (_, i) => addDays(start, i)); // Mon-Fri

  const apptByDay = appointments.reduce<Record<string, AppointmentWithPatient[]>>((acc, appt) => {
    const day = appt.start_at.slice(0, 10);
    if (!acc[day]) acc[day] = [];
    acc[day].push(appt);
    return acc;
  }, {});

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="overflow-x-auto -mx-4 px-4">
      <div className="min-w-[320px]">
        {/* Day headers */}
        <div className="grid grid-cols-5 gap-1 mb-1">
          {days.map((day) => {
            const dayStr = day.toISOString().slice(0, 10);
            const isToday = dayStr === today;
            return (
              <div
                key={dayStr}
                className={`text-center py-1 rounded-[6px] ${isToday ? "bg-kspe-primary text-kspe-cream" : "bg-kspe-band text-kspe-brown"}`}
              >
                <p className="text-[10px] font-lora uppercase">{format(day, "EEE", { locale: fr })}</p>
                <p className="text-sm font-playfair font-bold">{format(day, "d")}</p>
              </div>
            );
          })}
        </div>

        {/* Time grid */}
        <div className="relative" style={{ height: `${11 * 48}px` }}>
          {/* Hour lines */}
          {WORK_HOURS.map((h) => (
            <div
              key={h}
              className="absolute left-0 right-0 border-t border-kspe-border/30"
              style={{ top: `${(h - 8) * 48}px` }}
            >
              <span className="text-[9px] text-kspe-muted absolute -top-2.5 -left-1 font-lora">{h}h</span>
            </div>
          ))}

          {/* Appointments columns */}
          <div className="absolute inset-0 grid grid-cols-5 gap-1 ml-5">
            {days.map((day) => {
              const dayStr = day.toISOString().slice(0, 10);
              const dayAppts = apptByDay[dayStr] ?? [];

              return (
                <div key={dayStr} className="relative h-full">
                  {dayAppts.map((appt) => {
                    const { top, height } = getSlotPosition(appt.start_at);
                    const actualHeight = Math.max(height, (appt.duration_min / 60) * 48);
                    return (
                      <Link
                        key={appt.id}
                        href={`/patients/${appt.patient_id}`}
                        className="absolute left-0 right-0 bg-kspe-primary rounded-[4px] px-1 py-0.5 overflow-hidden"
                        style={{ top: `${top}px`, height: `${actualHeight}px` }}
                      >
                        <p className="text-[10px] text-kspe-cream font-lora leading-tight truncate">
                          {appt.patient?.first_name} {appt.patient?.last_name?.[0]}.
                        </p>
                        <p className="text-[9px] text-kspe-cream/70 leading-none">
                          {format(parseISO(appt.start_at), "HH:mm")}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

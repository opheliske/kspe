"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { KspeBanner } from "@/components/kspe/KspeBanner";
import { SectionBanner } from "@/components/kspe/SectionBanner";
import { ArrowLeft, Mic, MicOff } from "lucide-react";
import { writeAuditLog } from "@/lib/utils/audit";

const sessionSchema = z.object({
  date: z.string().min(1, "Date requise"),
  duration_min: z.coerce.number().min(5).max(180),
  eva: z.coerce.number().min(0).max(10).optional(),
  notes: z.string().optional(),
  techniques: z.string().optional(),
});

type SessionForm = z.infer<typeof sessionSchema>;

export default function NewSessionPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);

  const { register, handleSubmit, watch, formState: { errors } } = useForm<SessionForm>({
    resolver: zodResolver(sessionSchema),
    defaultValues: {
      date: new Date().toISOString().slice(0, 16),
      duration_min: 45,
    },
  });

  const evaValue = watch("eva");

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: "audio/webm;codecs=opus" });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm;codecs=opus" });
        setAudioBlob(blob);
      };
      recorder.start();
      setMediaRecorder(recorder);
      setRecording(true);
    } catch {
      setError("Microphone inaccessible.");
    }
  }

  function stopRecording() {
    mediaRecorder?.stop();
    setRecording(false);
  }

  async function onSubmit(data: SessionForm) {
    setLoading(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non authentifié");

      let voiceNoteUrl: string | null = null;
      if (audioBlob) {
        const filename = `${id}/${Date.now()}.webm`;
        const { data: uploadData } = await supabase.storage
          .from("patient-media")
          .upload(filename, audioBlob);
        if (uploadData) {
          const { data: urlData } = supabase.storage.from("patient-media").getPublicUrl(uploadData.path);
          voiceNoteUrl = urlData.publicUrl;
        }
      }

      const techniques = data.techniques
        ? data.techniques.split(",").map((t) => t.trim()).filter(Boolean)
        : [];

      const { error: insertError } = await supabase.from("sessions").insert({
        patient_id: id,
        kine_id: user.id,
        date: new Date(data.date).toISOString(),
        duration_min: data.duration_min,
        eva: data.eva ?? null,
        notes: data.notes || null,
        techniques,
        voice_note_url: voiceNoteUrl,
      });

      if (insertError) throw insertError;

      await writeAuditLog("create_session", "sessions", undefined);
      router.push(`/patients/${id}?tab=seances`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur lors de l'enregistrement.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="kspe-page">
      <KspeBanner subtitle="Espace kinésithérapeute" />
      <div className="kspe-content pb-8">
        <div className="flex items-center gap-2 mt-2 mb-4">
          <Link href={`/patients/${id}`} className="text-kspe-muted hover:text-kspe-ink">
            <ArrowLeft size={20} />
          </Link>
          <SectionBanner title="Nouvelle séance" className="flex-1 mb-0" />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-[10px] px-4 py-3 mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-lora font-medium mb-1" htmlFor="date">Date et heure</label>
              <input id="date" type="datetime-local" className="kspe-input" {...register("date")} />
              {errors.date && <p className="text-xs text-red-600 mt-1">{errors.date.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-lora font-medium mb-1" htmlFor="duration_min">Durée (min)</label>
              <input id="duration_min" type="number" min={5} max={180} className="kspe-input" {...register("duration_min")} />
              {errors.duration_min && <p className="text-xs text-red-600 mt-1">{errors.duration_min.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-lora font-medium mb-1" htmlFor="eva">
              Douleur EVA : {evaValue ?? "—"}/10
            </label>
            <input
              id="eva"
              type="range"
              min={0}
              max={10}
              className="w-full accent-kspe-primary"
              {...register("eva")}
            />
            <div className="flex justify-between text-xs text-kspe-muted mt-0.5">
              <span>0 — aucune</span>
              <span>10 — maximale</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-lora font-medium mb-1" htmlFor="techniques">
              Techniques utilisées <span className="text-kspe-muted text-xs">(séparées par des virgules)</span>
            </label>
            <input
              id="techniques"
              type="text"
              placeholder="Massage, Mobilisation articulaire, Électrostimulation…"
              className="kspe-input"
              {...register("techniques")}
            />
          </div>

          <div>
            <label className="block text-sm font-lora font-medium mb-1" htmlFor="notes">Notes de séance</label>
            <textarea
              id="notes"
              rows={4}
              className="kspe-input resize-none"
              placeholder="Observations cliniques, évolution du patient…"
              {...register("notes")}
            />
          </div>

          {/* Voice note */}
          <div>
            <label className="block text-sm font-lora font-medium mb-2">Note vocale</label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={recording ? stopRecording : startRecording}
                className={`flex items-center gap-2 px-4 py-2 rounded-[10px] text-sm font-lora transition-colors ${
                  recording
                    ? "bg-red-500 text-white"
                    : "bg-kspe-band text-kspe-brown"
                }`}
              >
                {recording ? <MicOff size={16} /> : <Mic size={16} />}
                {recording ? "Arrêter" : "Enregistrer"}
              </button>
              {audioBlob && (
                <span className="text-xs text-kspe-free font-lora">Note enregistrée</span>
              )}
            </div>
          </div>

          <button type="submit" className="kspe-btn-primary w-full mt-2" disabled={loading}>
            {loading ? "Enregistrement…" : "Sauvegarder la séance"}
          </button>
        </form>
      </div>
    </div>
  );
}

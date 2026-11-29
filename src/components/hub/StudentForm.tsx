import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LEVELS, WEEKDAYS_PT, type ScheduleSlot } from "@/lib/hub-rules";

export type StudentFormValue = { full_name: string; email: string; level: string; schedule: ScheduleSlot[] };

export function StudentForm({ value, onChange, emailLocked }: { value: StudentFormValue; onChange: (v: StudentFormValue) => void; emailLocked?: boolean }) {
  const [wd, setWd] = useState("1");
  const [time, setTime] = useState("18:00");
  return (
    <div className="grid gap-3">
      <div className="space-y-1.5"><Label htmlFor="sf-name">Nome</Label><Input id="sf-name" value={value.full_name} onChange={(e) => onChange({ ...value, full_name: e.target.value })} /></div>
      <div className="space-y-1.5"><Label htmlFor="sf-email">E-mail</Label><Input id="sf-email" type="email" disabled={emailLocked} value={value.email} onChange={(e) => onChange({ ...value, email: e.target.value })} /></div>
      <div className="space-y-1.5">
        <Label>Nível</Label>
        <Select value={value.level} onValueChange={(v) => onChange({ ...value, level: v })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>{LEVELS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label>Dias e horários fixos</Label>
        <div className="flex flex-wrap gap-2">
          {value.schedule.map((s, i) => (
            <span key={i} className="inline-flex items-center gap-1 rounded-full bg-terracotta-soft px-3 py-1 text-xs text-accent-foreground">
              {WEEKDAYS_PT[s.weekday]} {s.time}
              <button type="button" aria-label="Remover" onClick={() => onChange({ ...value, schedule: value.schedule.filter((_, j) => j !== i) })}><X className="size-3" /></button>
            </span>
          ))}
          {!value.schedule.length && <span className="text-xs text-muted-foreground">Nenhum dia definido</span>}
        </div>
        <div className="grid grid-cols-[1fr_auto_auto] gap-2">
          <Select value={wd} onValueChange={setWd}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{WEEKDAYS_PT.map((d, i) => <SelectItem key={d} value={String(i)}>{d}</SelectItem>)}</SelectContent>
          </Select>
          <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-28" />
          <Button type="button" variant="outline" size="icon" aria-label="Adicionar dia" onClick={() => onChange({ ...value, schedule: [...value.schedule, { weekday: Number(wd), time }].sort((a, b) => a.weekday - b.weekday) })}><Plus className="size-4" /></Button>
        </div>
      </div>
    </div>
  );
}

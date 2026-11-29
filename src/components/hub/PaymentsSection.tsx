import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Check, FileDown, FileSignature, Plus, Trash2, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { contractsQuery, openFile, paymentsQuery, uploadFile, type Payment } from "@/lib/hub-data";
import { formatBRL, formatDateBR, MONTHS_FULL_PT, parseISODate, paymentStatus, toISODate } from "@/lib/hub-rules";
import { useHub } from "./context";
import { check, useAction } from "./actions";
import { Empty, PageHeader, Stat, StatusPill } from "./ui";

const methodLabel: Record<Payment["method"], string> = { pix: "Pix", cartao: "Cartão", boleto: "Boleto", transferencia: "Transferência" };

export function PaymentsSection() {
  const { studentId, editable } = useHub();
  const { data: payments } = useSuspenseQuery(paymentsQuery(studentId));
  const { data: contracts } = useSuspenseQuery(contractsQuery(studentId));
  const [newPay, setNewPay] = useState(false);
  const [newContract, setNewContract] = useState(false);
  const today = new Date();
  const open = payments.filter((p) => p.status !== "pago").sort((a, b) => a.due_date.localeCompare(b.due_date));
  const next = open[0];
  const keys = [["payments", studentId]];
  const markPaid = useAction(async (p: Payment) => check(await supabase.from("payments").update({ status: "pago", paid_at: toISODate(new Date()) }).eq("id", p.id)), keys, "Marcado como pago");
  const del = useAction(async (id: string) => check(await supabase.from("payments").delete().eq("id", id)), keys);
  const attach = useAction(async (a: { id: string; file: File }) => {
    const path = await uploadFile(studentId, a.file);
    check(await supabase.from("payments").update({ invoice_path: path }).eq("id", a.id));
  }, keys, "Nota fiscal anexada");
  const delC = useAction(async (id: string) => check(await supabase.from("contracts").delete().eq("id", id)), [["contracts", studentId]]);
  const monthName = (iso: string) => { const d = parseISODate(iso); return `${MONTHS_FULL_PT[d.getMonth()]} ${d.getFullYear()}`; };

  return (
    <div>
      <PageHeader eyebrow="Financeiro" title="Pagamentos">
        {editable && <Button onClick={() => setNewPay(true)}><Plus className="size-4" /> Mensalidade</Button>}
      </PageHeader>
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Stat label="Próximo vencimento" value={next ? formatDateBR(next.due_date) : "—"} hint={next ? monthName(next.ref_month) : "Nada em aberto"} />
        <Stat label="Valor" value={next ? formatBRL(Number(next.amount)) : "—"} />
        <Stat label="Em aberto" value={open.length} hint={open.some((p) => paymentStatus(p, today) === "atrasado") ? "Há mensalidade atrasada" : "Tudo em dia"} />
      </div>
      <h2 className="mb-3 text-2xl">Mensalidades</h2>
      {payments.length === 0 ? <Empty>Nenhuma mensalidade cadastrada.</Empty> : (
        <div className="card-soft divide-y overflow-hidden">
          {payments.map((p) => {
            const st = paymentStatus(p, today);
            return (
              <div key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4 sm:grid-cols-[1.4fr_1fr_1fr_auto_auto]">
                <div className="min-w-0">
                  <p className="truncate font-medium">{monthName(p.ref_month)}</p>
                  <p className="text-xs text-muted-foreground sm:hidden">{formatBRL(Number(p.amount))} · vence {formatDateBR(p.due_date)}</p>
                </div>
                <p className="hidden text-sm sm:block">{formatBRL(Number(p.amount))}</p>
                <p className="hidden text-sm text-muted-foreground sm:block">Vence {formatDateBR(p.due_date)} · {methodLabel[p.method]}</p>
                <StatusPill status={st} />
                <div className="col-span-2 flex flex-wrap justify-end gap-1 sm:col-span-1">
                  {p.invoice_path && <Button size="sm" variant="outline" onClick={() => void openFile(p.invoice_path!)}><FileDown className="size-3.5" /> Nota fiscal</Button>}
                  {editable && (
                    <>
                      <label className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted">
                        <Upload className="size-3.5" /> NF
                        <input type="file" accept="application/pdf" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) attach.mutate({ id: p.id, file: f }); }} />
                      </label>
                      {p.status !== "pago" && <Button size="sm" variant="ghost" onClick={() => markPaid.mutate(p)}><Check className="size-3.5" /> Pago</Button>}
                      <Button size="icon" variant="ghost" aria-label="Excluir" onClick={() => confirm("Excluir mensalidade?") && del.mutate(p.id)}><Trash2 className="size-4" /></Button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mb-3 mt-10 flex items-center justify-between">
        <h2 className="text-2xl">Contrato</h2>
        {editable && <Button variant="outline" size="sm" onClick={() => setNewContract(true)}><Plus className="size-4" /> Contrato</Button>}
      </div>
      {contracts.length === 0 ? <Empty>Nenhum contrato anexado.</Empty> : (
        <div className="grid gap-3 sm:grid-cols-2">
          {contracts.map((c, i) => (
            <div key={c.id} className="card-soft p-5">
              <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
                <FileSignature className="mt-0.5 size-5 text-terracotta" />
                <div className="min-w-0">
                  <p className="truncate font-medium">{c.title}{i === 0 && <span className="ml-2 text-xs text-success">vigente</span>}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Assinado em {formatDateBR(c.signed_at)}</p>
                  <p className="text-xs text-muted-foreground">Vigência {formatDateBR(c.start_date)} a {formatDateBR(c.end_date)}</p>
                  <p className="mt-1 text-sm">{formatBRL(Number(c.amount))}/mês</p>
                </div>
                {editable && <Button size="icon" variant="ghost" aria-label="Excluir" onClick={() => confirm("Excluir contrato?") && delC.mutate(c.id)}><Trash2 className="size-4" /></Button>}
              </div>
              {c.file_path && <Button size="sm" variant="outline" className="mt-4" onClick={() => void openFile(c.file_path!)}><FileDown className="size-3.5" /> Baixar PDF</Button>}
            </div>
          ))}
        </div>
      )}
      {newPay && <NewPayment onClose={() => setNewPay(false)} />}
      {newContract && <NewContract onClose={() => setNewContract(false)} />}
    </div>
  );
}

function NewPayment({ onClose }: { onClose: () => void }) {
  const { studentId } = useHub();
  const now = new Date();
  const [f, setF] = useState({ ref_month: toISODate(new Date(now.getFullYear(), now.getMonth(), 1)).slice(0, 7), amount: "", due_date: toISODate(new Date(now.getFullYear(), now.getMonth(), 10)), method: "pix" as Payment["method"], paid: false });
  const [file, setFile] = useState<File | null>(null);
  const save = useAction(async () => {
    const amount = Number(f.amount.replace(",", "."));
    if (!amount) throw new Error("Informe o valor.");
    const invoice_path = file ? await uploadFile(studentId, file) : null;
    check(await supabase.from("payments").insert({ student_id: studentId, ref_month: `${f.ref_month}-01`, amount, due_date: f.due_date, method: f.method, status: f.paid ? "pago" : "pendente", paid_at: f.paid ? toISODate(new Date()) : null, invoice_path }));
    onClose();
  }, [["payments", studentId]], "Mensalidade cadastrada");
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Nova mensalidade</DialogTitle></DialogHeader>
        <div className="grid gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>Mês de referência</Label><Input type="month" value={f.ref_month} onChange={(e) => setF({ ...f, ref_month: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Valor (R$)</Label><Input inputMode="decimal" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>Vencimento</Label><Input type="date" value={f.due_date} onChange={(e) => setF({ ...f, due_date: e.target.value })} /></div>
            <div className="space-y-1.5">
              <Label>Forma de pagamento</Label>
              <Select value={f.method} onValueChange={(v) => setF({ ...f, method: v as Payment["method"] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{Object.entries(methodLabel).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5"><Label>Nota fiscal (PDF, opcional)</Label><Input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.paid} onChange={(e) => setF({ ...f, paid: e.target.checked })} /> Já está pago</label>
        </div>
        <DialogFooter><Button onClick={() => save.mutate(undefined)} disabled={save.isPending}>Salvar</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NewContract({ onClose }: { onClose: () => void }) {
  const { studentId } = useHub();
  const t = toISODate(new Date());
  const [f, setF] = useState({ title: "Contrato de prestação de serviços", signed_at: t, start_date: t, end_date: t, amount: "" });
  const [file, setFile] = useState<File | null>(null);
  const save = useAction(async () => {
    const amount = Number(f.amount.replace(",", "."));
    if (!amount) throw new Error("Informe o valor contratado.");
    const file_path = file ? await uploadFile(studentId, file) : null;
    check(await supabase.from("contracts").insert({ student_id: studentId, title: f.title, signed_at: f.signed_at, start_date: f.start_date, end_date: f.end_date, amount, file_path }));
    onClose();
  }, [["contracts", studentId]], "Contrato anexado");
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Novo contrato</DialogTitle></DialogHeader>
        <div className="grid gap-3">
          <div className="space-y-1.5"><Label>Título</Label><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5"><Label>Assinatura</Label><Input type="date" value={f.signed_at} onChange={(e) => setF({ ...f, signed_at: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Início</Label><Input type="date" value={f.start_date} onChange={(e) => setF({ ...f, start_date: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Fim</Label><Input type="date" value={f.end_date} onChange={(e) => setF({ ...f, end_date: e.target.value })} /></div>
          </div>
          <div className="space-y-1.5"><Label>Valor mensal (R$)</Label><Input inputMode="decimal" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} /></div>
          <div className="space-y-1.5"><Label>PDF do contrato</Label><Input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></div>
        </div>
        <DialogFooter><Button onClick={() => save.mutate(undefined)} disabled={save.isPending}>Salvar</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

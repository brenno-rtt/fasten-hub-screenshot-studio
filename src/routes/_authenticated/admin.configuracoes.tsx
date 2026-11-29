import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { check, useAction } from "@/components/hub/actions";
import { PageHeader } from "@/components/hub/ui";
import { lessonTypesQuery } from "@/lib/hub-data";

export const Route = createFileRoute("/_authenticated/admin/configuracoes")({
  head: () => ({
    meta: [
      { title: "Configurações — FastEN Hub · Professora" },
      { name: "description", content: "Gerencie os tipos de aula." },
      { property: "og:title", content: "Configurações — FastEN Hub · Professora" },
      { property: "og:description", content: "Gerencie os tipos de aula." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Settings,
});

function Settings() {
  const { data: types } = useSuspenseQuery(lessonTypesQuery());
  const [name, setName] = useState("");
  const keys = [["lesson_types"]];
  const add = useAction(async () => {
    if (!name.trim()) throw new Error("Informe o nome.");
    check(await supabase.from("lesson_types").insert({ name: name.trim(), position: (types[types.length - 1]?.position ?? 0) + 1 }));
    setName("");
  }, keys, "Tipo adicionado");
  const rename = useAction(async (a: { id: string; name: string }) => check(await supabase.from("lesson_types").update({ name: a.name }).eq("id", a.id)), keys);
  const del = useAction(async (id: string) => check(await supabase.from("lesson_types").delete().eq("id", id)), keys, "Tipo removido");
  return (
    <div className="max-w-xl">
      <PageHeader eyebrow="Configurações" title="Tipos de aula" />
      <ul className="card-soft mb-4 divide-y">
        {types.map((t) => (
          <li key={t.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 p-3">
            <Input defaultValue={t.name} className="border-transparent shadow-none" onBlur={(e) => e.target.value.trim() && e.target.value !== t.name && rename.mutate({ id: t.id, name: e.target.value.trim() })} aria-label="Nome do tipo" />
            <Button size="icon" variant="ghost" aria-label="Excluir" onClick={() => confirm(`Excluir "${t.name}"?`) && del.mutate(t.id)}><Trash2 className="size-4" /></Button>
          </li>
        ))}
      </ul>
      <form onSubmit={(e) => { e.preventDefault(); add.mutate(undefined); }} className="flex gap-2">
        <Input placeholder="Novo tipo de aula" value={name} onChange={(e) => setName(e.target.value)} />
        <Button type="submit"><Plus className="size-4" /> Adicionar</Button>
      </form>
    </div>
  );
}

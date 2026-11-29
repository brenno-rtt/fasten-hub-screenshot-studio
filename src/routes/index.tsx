import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/hub/Logo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Entrar — FastEN Hub" },
      { name: "description", content: "Acesse seu hub de inglês: aulas, homework, palavras e pagamentos." },
      { property: "og:title", content: "Entrar — FastEN Hub" },
      { property: "og:description", content: "Acesse seu hub de inglês: aulas, homework, palavras e pagamentos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => {
      if (data.user) void navigate({ to: "/inicio", replace: true });
    });
  }, [navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) {
        toast.error("E-mail ou senha incorretos.");
        return;
      }
      void navigate({ to: "/inicio", replace: true });
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setBusy(false);
      if (error) {
        toast.error("Não foi possível enviar o e-mail agora.");
        return;
      }
      toast.success("Se o e-mail estiver cadastrado, você receberá um link para criar uma nova senha.");
      setMode("login");
    }
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden border-r bg-card lg:flex lg:flex-col lg:justify-between lg:p-14">
        <Logo />
        <div className="max-w-md">
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-terracotta">Your English, your journey</p>
          <h1 className="text-5xl leading-[1.05]">
            Cada aula, cada palavra, <em className="text-primary">um passo à frente.</em>
          </h1>
          <p className="mt-6 text-muted-foreground">
            Acompanhe suas aulas, homework, palavras novas e materiais em um só lugar.
          </p>
        </div>
        <div aria-hidden className="pointer-events-none absolute -right-24 top-1/2 size-[420px] -translate-y-1/2 opacity-[0.06]">
          <div className="absolute left-1/2 top-0 h-full w-16 -translate-x-1/2 bg-primary" />
          <div className="absolute left-0 top-1/2 h-16 w-full -translate-y-1/2 bg-primary" />
        </div>
        <p className="text-xs text-muted-foreground">© FastEN · Aulas particulares de inglês</p>
      </section>
      <section className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <Logo className="mb-10 lg:hidden" />
          <h2 className="text-3xl">{mode === "login" ? "Bem-vindo de volta" : "Esqueci minha senha"}</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {mode === "login" ? "Entre com o e-mail e a senha do seu convite." : "Enviaremos um link para você criar uma nova senha."}
          </p>
          <form onSubmit={submit} className="mt-8 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            {mode === "login" && (
              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>
                <Input id="password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
            )}
            <Button type="submit" className="w-full" disabled={busy}>
              {mode === "login" ? "Entrar" : "Enviar link"}
            </Button>
          </form>
          <button
            type="button"
            className="mt-4 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            onClick={() => setMode(mode === "login" ? "forgot" : "login")}
          >
            {mode === "login" ? "Esqueci minha senha" : "Voltar para o login"}
          </button>
        </div>
      </section>
    </main>
  );
}

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

/** Wraps a write: shows a toast on success/failure and refreshes the given query keys. */
export function useAction<A>(fn: (a: A) => Promise<unknown>, keys: unknown[][], success?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      keys.forEach((k) => qc.invalidateQueries({ queryKey: k }));
      if (success) toast.success(success);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Algo deu errado."),
  });
}

export function check<D>(r: { error: { message: string } | null; data?: D }) {
  if (r.error) throw new Error("Não foi possível salvar. Tente novamente.");
  return r.data as D;
}

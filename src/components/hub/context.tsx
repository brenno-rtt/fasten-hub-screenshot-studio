import { createContext, useContext } from "react";

export type HubCtx = { studentId: string; editable: boolean };
const Ctx = createContext<HubCtx | null>(null);
export const HubProvider = Ctx.Provider;
export function useHub(): HubCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error("useHub outside HubProvider");
  return v;
}

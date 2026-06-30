import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
interface SelectionApi {
  selected: Set<string>;
  toggle: (id: string) => void;
  selectAll: (ids: string[]) => void;
  clear: () => void;
}
const SelectionContext = createContext<SelectionApi | null>(null);
export function SelectionProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const toggle = useCallback((id: string) => setSelected((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; }), []);
  const selectAll = useCallback((ids: string[]) => setSelected(new Set(ids)), []);
  const clear = useCallback(() => setSelected(new Set()), []);
  return <SelectionContext.Provider value={{ selected, toggle, selectAll, clear }}>{children}</SelectionContext.Provider>;
}
export function useSelectionApi(): SelectionApi {
  const ctx = useContext(SelectionContext);
  if (!ctx) throw new Error('useSelectionApi must be used within a SelectionProvider');
  return ctx;
}
export function useIsSelected(id: string): boolean {
  return useContext(SelectionContext)!.selected.has(id);
}

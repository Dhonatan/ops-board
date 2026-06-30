import { useUndoableEdit, useHistoryCounts } from '../history/useUndo';
export function UndoBar() {
  const { undo, redo } = useUndoableEdit();
  const { canUndo, canRedo, past, future } = useHistoryCounts();
  return (
    <div className="undobar">
      <button onClick={undo} disabled={!canUndo}>↶ undo</button>
      <button onClick={redo} disabled={!canRedo}>↷ redo</button>
      <span className="undo-counts">{past} undoable · {future} redoable</span>
    </div>
  );
}

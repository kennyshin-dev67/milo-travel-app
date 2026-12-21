import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  initialState,
  PreviewState,
  readPreview,
  writePreview,
} from "./preview";
const PreviewContext = createContext<{
  state: PreviewState;
  update: (fn: (current: PreviewState) => PreviewState) => void;
}>({ state: initialState, update: () => {} });
export function PreviewProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState(initialState);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    readPreview()
      .then(setState)
      .finally(() => setReady(true));
  }, []);
  const update = useCallback(
    (fn: (current: PreviewState) => PreviewState) =>
      setState((current) => {
        const next = fn(current);
        void writePreview(next);
        return next;
      }),
    [],
  );
  return (
    <PreviewContext.Provider value={{ state, update }}>
      {ready ? children : null}
    </PreviewContext.Provider>
  );
}
export const usePreview = () => useContext(PreviewContext);

import { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import { readPreview, PreviewState } from "@/lib/preview";
export default function Index() {
  const [state, setState] = useState<PreviewState | null>(null);
  useEffect(() => {
    void readPreview().then(setState);
  }, []);
  if (!state) return null;
  return (
    <Redirect href={state.seenWelcome ? "/(tabs)/discover" : "/welcome"} />
  );
}

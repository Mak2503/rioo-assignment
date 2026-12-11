import { useLocation } from "react-router-dom";

export function postPath(id: string) {
  return `/tracker/${encodeURIComponent(id)}`;
}

export function usePostReturn(month?: string) {
  const { state } = useLocation();
  const from: unknown = state?.from;

  if (typeof from === "string") {
    if (from.split("?", 1)[0] === "/dashboard") return { to: from, label: "Overview" };
    if (from.split("?", 1)[0] === "/tracker") return { to: from, label: "Content tracker" };
  }

  return { to: month ? `/tracker?month=${month}` : "/tracker", label: "Content tracker" };
}

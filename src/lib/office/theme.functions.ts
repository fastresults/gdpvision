// @domain office
// @tables none
// @ui src/routes/_authenticated/console.$code.office.index.tsx; src/routes/_authenticated/console.$code.office.$ministry.tsx

import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";

export type OfficeTheme = "light" | "dark";

export const OFFICE_THEME_COOKIE = "office_theme";

export function parseOfficeThemeCookie(cookieHeader: string | undefined): OfficeTheme {
  if (!cookieHeader) return "light";
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const [rawKey, rawVal] = part.trim().split("=");
    if (rawKey === OFFICE_THEME_COOKIE && rawVal === "dark") {
      return "dark";
    }
  }
  return "light";
}

export const getOfficeTheme = createServerFn({ method: "GET" }).handler(async (): Promise<OfficeTheme> => {
  const cookieHeader = getRequestHeader("cookie");
  return parseOfficeThemeCookie(cookieHeader);
});

export const officeThemeQuery = () =>
  queryOptions({
    queryKey: ["office-theme"],
    queryFn: () => getOfficeTheme(),
    staleTime: 0,
  });
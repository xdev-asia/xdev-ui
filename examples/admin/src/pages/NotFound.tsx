import type { JSX } from "react";
import { Button, StatusPage } from "@xdev-asia/ui";
import { useI18n } from "../i18n";
import { hrefFor } from "../router";

export function NotFoundPage(): JSX.Element {
  const { t, locale } = useI18n();
  return <StatusPage kind="404" locale={locale} actions={<Button variant="primary" href={hrefFor.dashboard()}>{t("app.goDashboard")}</Button>} />;
}

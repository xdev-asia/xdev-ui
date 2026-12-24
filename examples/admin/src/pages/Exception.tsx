import type { JSX } from "react";
import { Button, StatusPage } from "@xdev-asia/ui";
import { useI18n } from "../i18n";
import { hrefFor, type ExceptionCode } from "../router";
import { NotFoundPage } from "./NotFound";

/** Whole-page status views. 401 leads to the sign-in page, 403 and 404 lead home, the others can be tried again. */
export function ExceptionPage({ code, onRetry }: { code: ExceptionCode | "unknown"; onRetry?: () => void }): JSX.Element {
  const { t, locale } = useI18n();
  // As react-antd-admin: a menu entry whose component does not exist shows the 404 page.
  if (code === "404" || code === "unknown") return <NotFoundPage />;
  const retry = (
    <Button variant="primary" onClick={onRetry ?? (() => window.location.reload())}>
      {t("app.retry")}
    </Button>
  );
  const home = (variant: "primary" | "secondary"): JSX.Element => (
    <Button variant={variant} href={hrefFor.dashboard()}>
      {t("app.goDashboard")}
    </Button>
  );
  const actions =
    code === "401" ? (
      <Button variant="primary" href={hrefFor.signIn()}>{t("app.signIn")}</Button>
    ) : code === "403" ? (
      home("primary")
    ) : code === "500" || code === "504" ? (
      <>
        {retry}
        {home("secondary")}
      </>
    ) : (
      retry
    );
  return <StatusPage kind={code} locale={locale} actions={actions} />;
}

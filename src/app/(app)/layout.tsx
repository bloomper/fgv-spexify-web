import * as React from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AppSidebar } from "@/components/app-sidebar.client";
import { SiteHeader } from "@/components/site-header.client";
import { getApplications } from "@/utils/applications.server";
import { SidebarInset, SidebarProvider } from "@bloomper/fgv-web-ui/ui/sidebar";
import { Button } from "@bloomper/fgv-web-ui/ui/button";
import { Logo } from "@bloomper/fgv-web-ui/shell/logo";
import { LogoHome } from "@bloomper/fgv-web-ui/shell/logo-home";
import { LogoText } from "@bloomper/fgv-web-ui/shell/logo-text";
import { ModeToggle } from "@bloomper/fgv-web-ui/shell/toggles";
import { LanguageToggle } from "@bloomper/fgv-web-ui/shell/toggles";
import { PlayerProvider } from "@/components/player/player-provider.client";
import { BottomDock } from "@/components/bottom-dock.client";
import { PlayerShortcuts } from "@/components/player/shortcuts.client";
import { DialogsProvider } from "@bloomper/fgv-web-ui/shell/dialogs";
import { requireUser } from "@/utils/auth.server";
import { hasAccess, loginHref, RETURN_TO_HEADER, silentLoginHref, SSO_CHECKED_COOKIE } from "@/utils/auth";

export const instant = false;

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { session, roles } = await requireUser();
  const t = await getTranslations();

  if (!session) {
    // The page that was opened, e.g. one another FGV application links to, so that logging in comes back to it
    const returnTo = (await headers()).get(RETURN_TO_HEADER);

    // Someone logged in to another FGV application gets in without pressing the login button
    if (!(await cookies()).has(SSO_CHECKED_COOKIE)) {
      redirect(silentLoginHref(returnTo));
    }

    return (
      <div className="bg-background flex min-h-dvh flex-col">
        <header className="px-4 py-2">
          <div className="flex w-full flex-nowrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center justify-start gap-3">
              <a
                href="https://www.fgv.nu"
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-nowrap items-center gap-3"
              >
                <div className="flex aspect-square size-10 items-center justify-center rounded-lg">
                  <Logo />
                </div>
                <div className="min-w-0 overflow-hidden">
                  <LogoText className="text-foreground h-10 w-auto" />
                </div>
              </a>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <LanguageToggle />
              <ModeToggle />
            </div>
          </div>
        </header>

        <main className="flex flex-1 items-center">
          <div className="mx-auto w-full max-w-5xl px-4 py-10">
            <div className="space-y-4 text-center">
              <div className="mx-auto flex justify-center">
                <div className="text-foreground h-20 w-20 sm:h-24 sm:w-24">
                  <LogoHome />
                </div>
              </div>

              <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">{t("Home.title")}</h1>

              <p className="text-muted-foreground mx-auto mt-3 max-w-prose text-sm">{t("Home.mustBeLoggedIn")}</p>

              <div className="pt-2">
                <Button
                  nativeButton={false}
                  render={<a href={loginHref(returnTo)} />}
                >
                  {t("Common.login")}
                </Button>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!hasAccess(roles)) {
    redirect("/no-access");
  }

  const accountUrl = `${(process.env.KEYCLOAK_ISSUER ?? "").replace(/\/$/, "")}/account`;
  const applications = await getApplications();

  return (
    <div className="[--header-height:calc(--spacing(14))]">
      <PlayerProvider>
        <DialogsProvider>
          <SidebarProvider className="flex flex-col">
            <SiteHeader applications={applications} />
            <div className="flex flex-1">
              <AppSidebar
                roles={roles}
                accountUrl={accountUrl}
              />
              <SidebarInset className="min-w-0 pb-[calc(var(--player-height,0px)+1rem)]">{children}</SidebarInset>
            </div>
          </SidebarProvider>
          <BottomDock />
          <PlayerShortcuts />
        </DialogsProvider>
      </PlayerProvider>
    </div>
  );
}

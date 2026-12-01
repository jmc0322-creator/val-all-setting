import Link from "next/link";

import { mainNav, siteConfig } from "@/lib/site";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            {siteConfig.tagline}
          </p>
        </div>

        <div className="space-y-3">
          <p className="label-tactical">진단 도구</p>
          <ul className="space-y-2 text-sm">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item.description}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <p className="label-tactical">안내</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>진단 이력은 이 브라우저에만 저장됩니다.</li>
            <li>일부 장비 링크는 제휴 링크일 수 있습니다.</li>
          </ul>
        </div>
      </div>

      <div className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} {siteConfig.name}. All rights reserved.</p>
          <p>
            VALORANT는 Riot Games, Inc.의 상표입니다. 본 서비스는 Riot Games와 무관한 팬
            프로젝트입니다.
          </p>
        </div>
      </div>
    </footer>
  );
}

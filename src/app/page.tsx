import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { mainNav, siteConfig } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

// Step 1 shell. The full dashboard (TOP 5 Q&A preview etc.) lands in step 4.
const quickActions = mainNav.slice(0, 3);

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden border-b">
        <div aria-hidden className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <p className="label-tactical mb-4">
            <span className="text-primary">SYS</span>
            <span className="mx-2 text-border">{"//"}</span>
            VALORANT EDITION
          </p>
          <h1 className="max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
            세팅부터 프레임, 에임까지.
            <br />
            <span className="text-muted-foreground">막히는 지점을 진단하고 바로 고친다.</span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {siteConfig.description}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/pc-doctor">
                빠른 진단 시작
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/onboarding">입문 세팅부터</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <p className="label-tactical mb-5">핵심 진단</p>
        <div className="grid gap-4 md:grid-cols-3">
          {quickActions.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="group outline-none">
                <Card className="h-full transition-colors group-hover:border-muted-foreground/40 group-focus-visible:ring-2 group-focus-visible:ring-ring">
                  <CardHeader>
                    <div className="mb-4 flex items-center justify-between">
                      <span className="grid size-9 place-items-center rounded-md border bg-surface-raised">
                        <Icon className="size-4 text-foreground" />
                      </span>
                      <span className="font-mono text-xs text-muted-foreground">{item.code}</span>
                    </div>
                    <CardTitle className="text-base">{item.description}</CardTitle>
                    <CardDescription>{item.title}</CardDescription>
                  </CardHeader>
                  <CardContent className="mt-auto">
                    <span className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors group-hover:text-foreground">
                      시작하기
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}

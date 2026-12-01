import Link from "next/link";
import { ArrowRight, ArrowUpRight, ThumbsUp } from "lucide-react";

import { getPopularSeeds } from "@/data/communitySeeds";
import { mainNav, siteConfig } from "@/lib/site";
import { QNA_CATEGORY_LABELS } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeading } from "@/components/common/section-heading";
import { RecentHistory } from "@/components/home/recent-history";

const quickActions = [
  { ...mainNav[0], cta: "세팅 생성하기", meta: "약 5분 · 3문항" },
  { ...mainNav[1], cta: "PC 진단 시작", meta: "약 2분 · 3단계" },
  { ...mainNav[2], cta: "약점 진단받기", meta: "약 1분 · 6문항" },
];

const stats = [
  { value: "36", label: "CPU·GPU 모델" },
  { value: "21", label: "추천 장비" },
  { value: "5", label: "에임 약점 처방" },
  { value: "17+", label: "해결된 Q&A" },
];

export default function Home() {
  const popular = getPopularSeeds(5);

  return (
    <>
      <section className="relative overflow-hidden border-b">
        <div
          aria-hidden
          className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]"
        />
        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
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
          <dl className="mt-12 grid max-w-2xl grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="bg-background/90 px-4 py-3">
                <dt className="text-xs text-muted-foreground">{s.label}</dt>
                <dd className="font-mono text-xl font-semibold">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <SectionHeading label="핵심 진단" title="무엇을 해결하고 싶으세요?" />
        <div className="grid gap-4 md:grid-cols-3">
          {quickActions.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="group rounded-xl outline-none">
                <Card className="h-full transition-colors group-hover:border-muted-foreground/40 group-focus-visible:ring-2 group-focus-visible:ring-ring">
                  <CardHeader>
                    <div className="mb-4 flex items-center justify-between">
                      <span className="grid size-9 place-items-center rounded-md border bg-surface-raised">
                        <Icon className="size-4 text-foreground" />
                      </span>
                      <span className="font-mono text-xs text-muted-foreground">{item.code}</span>
                    </div>
                    <CardTitle className="text-base">{item.description}</CardTitle>
                    <CardDescription>{item.meta}</CardDescription>
                  </CardHeader>
                  <CardContent className="mt-auto">
                    <span className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                      {item.cta}
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      <RecentHistory />

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <SectionHeading
          label="Q&A 아카이브"
          title="최근 해결된 인기 문제 TOP 5"
          action={
            <Button asChild variant="ghost" size="sm">
              <Link href="/community">
                전체 보기
                <ArrowUpRight />
              </Link>
            </Button>
          }
        />
        <ol className="divide-y overflow-hidden rounded-xl border bg-card">
          {popular.map((post, i) => (
            <li key={post.id}>
              <Link
                href={`/community?post=${post.id}`}
                className="flex items-center gap-4 px-4 py-4 transition-colors hover:bg-surface-raised sm:px-5"
              >
                <span className="w-5 font-mono text-sm text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                <span className="min-w-0 flex-1">
                  <span className="mb-1 flex flex-wrap items-center gap-2">
                    <Badge variant="outline">{QNA_CATEGORY_LABELS[post.category]}</Badge>
                    <Badge variant="success">해결됨</Badge>
                  </span>
                  <span className="block truncate text-sm font-medium sm:text-[15px]">{post.title}</span>
                </span>
                <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
                  <ThumbsUp className="size-3.5" />
                  {post.helpful}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

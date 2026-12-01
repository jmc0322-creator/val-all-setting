import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "입문 세팅 5분 완성" };

export default function Page() {
  return (
    <>
      <PageHeader
        code="01"
        eyebrow="ONBOARDING"
        title="입문 세팅 5분 완성"
        description="모니터 주사율·DPI·경험에 맞춘 그래픽 설정, 감도, 조준선 코드를 한 번에 생성합니다."
      />
      <ComingSoon step="4단계" />
    </>
  );
}

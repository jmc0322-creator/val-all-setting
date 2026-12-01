import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "PC 프레임·병목 진단 & 장비 추천" };

export default function Page() {
  return (
    <>
      <PageHeader
        code="02"
        eyebrow="PC DOCTOR"
        title="PC 프레임·병목 진단 & 장비 추천"
        description="사양과 증상을 입력하면 병목 부품을 판별하고 예산별 업그레이드와 기어를 추천합니다."
      />
      <ComingSoon step="4단계" />
    </>
  );
}

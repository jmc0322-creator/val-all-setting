import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "에임·교전 약점 클리닉" };

export default function Page() {
  return (
    <>
      <PageHeader
        code="03"
        eyebrow="AIM CLINIC"
        title="에임·교전 약점 클리닉"
        description="자가 진단 설문으로 약점을 찾고 하루 5~15분 맞춤 교정 루틴을 처방합니다."
      />
      <ComingSoon step="4단계" />
    </>
  );
}

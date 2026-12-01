import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { PcWizard } from "@/components/pc-doctor/pc-wizard";

export const metadata: Metadata = {
  title: "PC 프레임·병목 진단 & 장비 추천",
  description: "CPU·GPU·램·모니터를 입력하면 발로란트 예상 프레임과 병목 부품을 판별하고, 최적화와 예산별 업그레이드를 추천합니다.",
};

export default function PcDoctorPage() {
  return (
    <>
      <PageHeader
        code="02"
        eyebrow="PC DOCTOR"
        title="PC 프레임·병목 진단 & 장비 추천"
        description="사양과 증상을 입력하면 발로란트 예상 프레임과 병목 부품을 판별하고, 바로 적용할 최적화와 예산별 업그레이드를 추천합니다."
      />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <PcWizard />
      </div>
    </>
  );
}

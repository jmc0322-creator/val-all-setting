import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { AimSurvey } from "@/components/aim-clinic/aim-survey";

export const metadata: Metadata = {
  title: "에임·교전 약점 클리닉",
  description: "6문항 자가 진단으로 에임 약점을 찾고, 하루 5~15분 맞춤 교정 루틴과 감도 조정 가이드를 처방합니다.",
};

export default function AimClinicPage() {
  return (
    <>
      <PageHeader
        code="03"
        eyebrow="AIM CLINIC"
        title="에임·교전 약점 클리닉"
        description="6문항 자가 진단으로 가장 자주 지는 이유를 찾고, 하루 5~15분짜리 맞춤 교정 루틴과 감도 조정 수치를 처방합니다."
      />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <AimSurvey />
      </div>
    </>
  );
}

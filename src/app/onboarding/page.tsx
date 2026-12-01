import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { SectionHeading } from "@/components/common/section-heading";
import { BeginnerChecklist } from "@/components/onboarding/beginner-checklist";
import { SettingGenerator } from "@/components/onboarding/setting-generator";

export const metadata: Metadata = {
  title: "입문 세팅 5분 완성",
  description: "모니터 주사율·마우스 DPI·게임 경험에 맞춘 발로란트 그래픽 설정, 추천 감도, 조준선 코드를 생성합니다.",
};

export default function OnboardingPage() {
  return (
    <>
      <PageHeader
        code="01"
        eyebrow="ONBOARDING"
        title="입문 세팅 5분 완성"
        description="모니터 주사율·DPI·경험에 맞춘 그래픽 설정, 감도, 조준선 코드를 한 번에 생성하고, 게임 시작 전 필수 체크리스트로 마무리하세요."
      />
      <div className="mx-auto max-w-6xl space-y-16 px-4 py-10 sm:px-6 sm:py-12">
        <SettingGenerator />
        <section>
          <SectionHeading
            label="체크리스트"
            title="입문자 핵심 체크리스트"
            description="체크 상태는 이 브라우저에 자동 저장됩니다."
          />
          <BeginnerChecklist />
        </section>
      </div>
    </>
  );
}

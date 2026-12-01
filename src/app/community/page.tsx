import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "문제 해결 Q&A 아카이브" };

export default function Page() {
  return (
    <>
      <PageHeader
        code="04"
        eyebrow="Q&A ARCHIVE"
        title="문제 해결 Q&A 아카이브"
        description="프레임, 장비, 감도, 입문 관련 자주 묻는 문제와 해결법을 모았습니다."
      />
      <ComingSoon step="4단계" />
    </>
  );
}

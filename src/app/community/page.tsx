import { Suspense } from "react";
import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { QnaArchive } from "@/components/community/qna-archive";

export const metadata: Metadata = {
  title: "문제 해결 Q&A 아카이브",
  description: "프레임 최적화, 마우스·장비, 에임·감도, 입문 가이드까지 발로란트 게이머가 자주 묻는 문제와 해결법.",
};

export default function CommunityPage() {
  return (
    <>
      <PageHeader
        code="04"
        eyebrow="Q&A ARCHIVE"
        title="문제 해결 Q&A 아카이브"
        description="프레임, 장비, 감도, 입문 관련 자주 묻는 문제와 해결법을 모았습니다. 찾는 내용이 없으면 직접 질문을 남겨 보세요."
      />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
        <Suspense fallback={<p className="text-sm text-muted-foreground">불러오는 중…</p>}>
          <QnaArchive />
        </Suspense>
      </div>
    </>
  );
}

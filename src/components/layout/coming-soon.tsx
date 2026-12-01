import Link from "next/link";
import { Construction } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Temporary body for routes that are scaffolded but not built yet. */
export function ComingSoon({ step }: { step: string }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="flex flex-col items-start gap-4 rounded-xl border border-dashed bg-card/50 p-8">
        <Construction className="size-5 text-warning" />
        <div>
          <p className="font-medium">이 페이지는 준비 중입니다.</p>
          <p className="mt-1 text-sm text-muted-foreground">{step}에서 구현될 예정입니다.</p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/">홈으로</Link>
        </Button>
      </div>
    </div>
  );
}

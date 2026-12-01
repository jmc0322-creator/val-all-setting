"use client";

import { Bookmark, Eye, ThumbsUp, Trash2 } from "lucide-react";

import { QNA_CATEGORY_LABELS, type QnaPost } from "@/types";
import { cn } from "@/lib/utils";
import { AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/** Renders answer text: lines starting with "1." or "-" become list items. */
function AnswerBody({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-2 text-sm leading-relaxed">
      {lines.map((line, i) => {
        const ordered = line.match(/^(\d+)\.\s+(.*)$/);
        const bullet = line.match(/^-\s+(.*)$/);
        if (ordered)
          return (
            <p key={i} className="flex gap-2.5 pl-1">
              <span className="font-mono text-xs leading-6 text-primary">{ordered[1]}</span>
              <span>{ordered[2]}</span>
            </p>
          );
        if (bullet)
          return (
            <p key={i} className="flex gap-2.5 pl-1">
              <span className="mt-2.5 size-1 shrink-0 rounded-full bg-muted-foreground" />
              <span>{bullet[1]}</span>
            </p>
          );
        return <p key={i}>{line}</p>;
      })}
    </div>
  );
}

type Props = {
  post: QnaPost;
  voted: boolean;
  bookmarked: boolean;
  onToggleHelpful: () => void;
  onToggleBookmark: () => void;
  onDelete?: () => void;
};

export function QnaItem({ post, voted, bookmarked, onToggleHelpful, onToggleBookmark, onDelete }: Props) {
  return (
    <AccordionItem value={post.id} id={post.id} className="scroll-mt-24 border-b px-4 sm:px-5">
      <AccordionTrigger className="py-4 hover:no-underline">
        <span className="min-w-0 flex-1">
          <span className="mb-1.5 flex flex-wrap items-center gap-1.5">
            <Badge variant="outline">{QNA_CATEGORY_LABELS[post.category]}</Badge>
            {post.solved ? <Badge variant="success">해결됨</Badge> : <Badge variant="warning">답변 대기</Badge>}
            {post.isUserPost && <Badge variant="secondary">내 질문</Badge>}
          </span>
          <span className="block text-[15px] font-medium leading-snug">{post.title}</span>
          <span className="mt-1.5 flex items-center gap-3 text-xs font-normal text-muted-foreground">
            <span className="flex items-center gap-1">
              <ThumbsUp className="size-3" /> {post.helpful}
            </span>
            {post.views > 0 && (
              <span className="flex items-center gap-1">
                <Eye className="size-3" /> {post.views.toLocaleString("ko-KR")}
              </span>
            )}
            <span>{post.createdAt}</span>
          </span>
        </span>
      </AccordionTrigger>
      <AccordionContent className="space-y-5 pb-5">
        <div className="rounded-lg bg-background p-4">
          <p className="label-tactical mb-2">질문</p>
          <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">{post.question}</p>
        </div>
        {post.answer ? (
          <div className="rounded-lg border-l-2 border-success/60 bg-success/[0.04] p-4">
            <p className="label-tactical mb-2 text-success">해결 답변</p>
            <AnswerBody text={post.answer} />
          </div>
        ) : (
          <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
            아직 답변이 없습니다. 비슷한 문제는 PC 닥터·에임 클리닉 진단으로 먼저 확인해 보세요.
          </p>
        )}
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {post.tags.map((t) => (
              <span key={t} className="rounded-md bg-surface-raised px-2 py-0.5 text-xs text-muted-foreground">
                #{t}
              </span>
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Button variant={voted ? "secondary" : "outline"} size="sm" onClick={onToggleHelpful} aria-pressed={voted}>
            <ThumbsUp className={cn(voted && "fill-success text-success")} />
            도움됨 {post.helpful}
          </Button>
          <Button variant="ghost" size="sm" onClick={onToggleBookmark} aria-pressed={bookmarked}>
            <Bookmark className={cn(bookmarked && "fill-primary text-primary")} />
            {bookmarked ? "북마크됨" : "북마크"}
          </Button>
          {onDelete && (
            <Button variant="ghost" size="sm" onClick={onDelete} className="ml-auto text-muted-foreground">
              <Trash2 />
              삭제
            </Button>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

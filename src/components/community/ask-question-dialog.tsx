"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { PenSquare } from "lucide-react";

import { qnaPostSchema } from "@/lib/schemas/community";
import { communityService } from "@/services/community";
import { QNA_CATEGORY_LABELS, type QnaCategory, type QnaPost } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ChoiceGroup } from "@/components/common/choice-group";
import { FormField } from "@/components/common/form-field";

type FormInput = { category?: QnaCategory; title: string; question: string; tagsText: string };
type FormOutput = { category: QnaCategory; title: string; question: string; tags: string[] };

/** "프레임, #3060" → ["프레임", "3060"] */
const toTags = (text: string) =>
  text
    .split(/[,#]/)
    .map((t) => t.trim())
    .filter(Boolean);

export function AskQuestionDialog({ onCreated }: { onCreated: (post: QnaPost) => void }) {
  const [open, setOpen] = useState(false);
  const { control, register, handleSubmit, formState, reset, setError } = useForm<FormInput>({
    defaultValues: { title: "", question: "", tagsText: "" },
  });
  const errors = formState.errors;

  const onSubmit = handleSubmit(async ({ tagsText, ...rest }) => {
    const parsed = qnaPostSchema.safeParse({ ...rest, tags: toTags(tagsText) });
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] === "tags" ? "tagsText" : (issue.path[0] as keyof FormInput);
        setError(key, { message: issue.message });
      }
      return;
    }
    const post = await communityService.create(parsed.data as FormOutput);
    onCreated(post);
    reset();
    setOpen(false);
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <PenSquare />
          질문 등록
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>질문 등록</DialogTitle>
          <DialogDescription>등록한 질문은 이 브라우저에 저장되어 바로 목록에 표시됩니다.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <FormField label="카테고리" error={errors.category?.message}>
            <Controller
              control={control}
              name="category"
              rules={{ required: "카테고리를 선택해 주세요." }}
              render={({ field }) => (
                <ChoiceGroup
                  aria-label="카테고리"
                  columns="grid-cols-2"
                  value={field.value}
                  onChange={field.onChange}
                  invalid={!!errors.category}
                  options={(Object.keys(QNA_CATEGORY_LABELS) as QnaCategory[]).map((c) => ({
                    value: c,
                    label: QNA_CATEGORY_LABELS[c],
                  }))}
                />
              )}
            />
          </FormField>
          <FormField label="제목" htmlFor="q-title" error={errors.title?.message}>
            <Input id="q-title" placeholder="예: 교전 때만 프레임이 떨어져요" aria-invalid={!!errors.title} {...register("title")} />
          </FormField>
          <FormField label="내용" htmlFor="q-body" error={errors.question?.message} hint="사양·증상을 구체적으로">
            <Textarea
              id="q-body"
              rows={5}
              placeholder="CPU/GPU, 모니터 주사율, 언제 문제가 생기는지 적어 주시면 좋아요."
              aria-invalid={!!errors.question}
              {...register("question")}
            />
          </FormField>
          <FormField label="태그" htmlFor="q-tags" optional hint="쉼표로 구분, 최대 5개" error={errors.tagsText?.message}>
            <Input id="q-tags" placeholder="예: 프레임, 3060" {...register("tagsText")} />
          </FormField>
          <DialogFooter>
            <Button type="submit" disabled={formState.isSubmitting}>
              등록하기
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}


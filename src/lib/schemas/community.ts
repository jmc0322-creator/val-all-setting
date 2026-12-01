import * as z from "zod/mini";

export const qnaPostSchema = z.object({
  category: z.enum(["frame", "gear", "aim", "beginner"], { error: "카테고리를 선택해 주세요." }),
  title: z
    .string()
    .check(z.trim(), z.minLength(5, "제목은 5자 이상 입력해 주세요."), z.maxLength(80, "제목은 80자 이내로 입력해 주세요.")),
  question: z
    .string()
    .check(
      z.trim(),
      z.minLength(10, "내용은 10자 이상 입력해 주세요."),
      z.maxLength(2000, "내용은 2000자 이내로 입력해 주세요.")
    ),
  tags: z._default(
    z.array(z.string().check(z.trim(), z.minLength(1), z.maxLength(20))).check(z.maxLength(5, "태그는 5개까지 입력할 수 있습니다.")),
    []
  ),
});

export type QnaPostFormValues = z.input<typeof qnaPostSchema>;

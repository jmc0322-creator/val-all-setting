import type { LucideIcon } from "lucide-react";
import { Compass, Cpu, Crosshair, MessagesSquare } from "lucide-react";

export const siteConfig = {
  name: "GAMER.OS",
  tagline: "세팅·PC·에임, 한곳에서 진단하고 해결하는 게이머 통합 플랫폼",
  description:
    "발로란트 입문 세팅, PC 프레임·병목 진단과 장비 추천, 에임 약점 클리닉까지. 경쟁형 FPS 게이머를 위한 통합 진단·솔루션 플랫폼.",
} as const;

export type NavItem = {
  title: string;
  href: string;
  /** Short code shown in tactical labels, e.g. "01" */
  code: string;
  description: string;
  icon: LucideIcon;
};

export const mainNav: NavItem[] = [
  {
    title: "입문 세팅",
    href: "/onboarding",
    code: "01",
    description: "입문 세팅 5분 완성",
    icon: Compass,
  },
  {
    title: "PC 닥터",
    href: "/pc-doctor",
    code: "02",
    description: "PC 프레임·병목 진단 & 장비 추천",
    icon: Cpu,
  },
  {
    title: "에임 클리닉",
    href: "/aim-clinic",
    code: "03",
    description: "에임·교전 약점 클리닉",
    icon: Crosshair,
  },
  {
    title: "Q&A 아카이브",
    href: "/community",
    code: "04",
    description: "문제 해결 Q&A 아카이브",
    icon: MessagesSquare,
  },
];

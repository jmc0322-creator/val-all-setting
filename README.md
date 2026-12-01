# GAMER.OS (가칭)

경쟁형 FPS 게이머(1차 타깃: 발로란트)를 위한 통합 진단·솔루션 플랫폼 MVP.

## 기술 스택
- Next.js 15 (App Router) + TypeScript
- Tailwind CSS v4 + shadcn/ui (new-york, radix) + lucide-react

## 실행
```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

## 구조
- `src/app/` — 페이지 (`/`, `/onboarding`, `/pc-doctor`, `/aim-clinic`, `/community`, `/styleguide`)
- `src/components/ui/` — shadcn/ui 기본 컴포넌트
- `src/components/layout/` — Navbar, Footer, PageHeader 등 공통 레이아웃
- `src/lib/site.ts` — 사이트 메타·내비게이션 설정
- `src/app/globals.css` — 다크 디자인 토큰 (배경 `#0B0D10`, 카드 `#13161B`, 보더 `#232730`, 포인트 `#FF4655`, 상태 색상)

디자인 토큰과 컴포넌트 미리보기는 `/styleguide`에서 확인할 수 있습니다.

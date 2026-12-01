# 블로그 배포 가이드 (한국어)

## 🚀 GitHub Pages로 배포하기 (현재 방식)

- 주소: https://kimmandoo.github.io (저장소 이름이 `kimmandoo.github.io`여야 루트 주소로 열립니다)
- `main`에 푸시하면 `.github/workflows/deploy.yml`이 `npm run build`를 실행하고 `out/`을 Pages에 배포합니다.
- 최초 1회: 저장소 **Settings → Pages → Source**를 **GitHub Actions**로 설정하세요.
- `next.config.ts`의 `output: "export"`, `trailingSlash: true`로 모든 페이지를 `<경로>/index.html`로 만듭니다. 공유 이미지(`/og/...png`), 사이트맵, RSS도 빌드할 때 생성됩니다.
- 서버가 없으므로 SSR·ISR·HTTP 헤더·HTTP 리디렉션은 쓰지 않습니다. 목록 검색과 필터는 브라우저에서 처리하고, 예전 `/posts/ps/*` 주소는 meta refresh로 `/coding-test/ps/*`로 이동합니다.
- 글이나 설정을 바꾸면 푸시해서 다시 배포해야 반영됩니다.
- 로컬에서 배포 결과 확인: `npm run build && npm start`

## ✍️ 새 글 작성하기

### 1. `posts/` 폴더에 마크다운 파일 생성

예시: `posts/my-post.md`

```markdown
---
title: "제목"
date: "2025-01-20"
excerpt: "간단한 설명"
---

# 내용

여기에 본문을 작성하세요...
```

### 2. GitHub에 푸시

```bash
git add posts/my-post.md
git commit -m "새 글 추가"
git push
```

### 3. 자동 배포!

- `main`에 푸시하면 GitHub Actions의 **Deploy to GitHub Pages** 워크플로가 실행됩니다. `deploy` 단계가 완료되면 배포된 주소에서 새 글을 확인할 수 있습니다.

## 📝 마크다운 Front Matter 필드

- `title`: 글 제목 (필수)
- `date`: 작성 날짜 (필수) - 형식: `"YYYY-MM-DD"` 또는 `"YYYY-MM-DD HH:mm"`
- `excerpt`: 홈페이지에 표시될 요약 (선택)

## 🎨 디자인 특징

- ✅ 미니멀하고 모던한 화이트-블랙 톤
- ✅ 반응형 디자인 (모바일 최적화)
- ✅ 다크 모드 자동 지원
- ✅ 빠른 로딩 속도

## 🔧 로컬 개발 환경

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 브라우저에서 http://localhost:3000 열기
```

## 💡 주요 파일 구조

```
blog/
├── posts/              # 마크다운 글 저장 (여기에 .md 파일 추가)
├── app/
│   ├── page.tsx       # 홈페이지
│   └── posts/[slug]/  # 개별 글 페이지
├── lib/
│   └── posts.ts       # 마크다운 처리 유틸리티
└── public/            # 이미지 등 정적 파일
```

## 🌐 커스텀 도메인 연결 (선택사항)

1. 저장소 **Settings → Pages → Custom domain**에 도메인을 입력합니다.
2. [GitHub Pages 도메인 설정 안내](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site)에 따라 DNS를 설정합니다.

## ❓ 문제 해결

### 빌드 실패 시
```bash
npm run build  # 로컬에서 빌드 테스트
```

### 일반 접속에서만 예전 블로그가 보일 때
- 예전 Chirpy 테마의 서비스 워커는 캐시된 HTML을 먼저 반환할 수 있습니다. `public/sw.js`는 브라우저가 기존 `/sw.js`의 업데이트를 확인할 때 등록을 해제하고, 해당 워커가 제어하던 홈 탭을 새로 엽니다. 신규 방문자에게는 워커를 등록하지 않습니다.
- 오래 방문하지 않은 브라우저도 복구할 수 있도록 배포물에서 `/sw.js`를 삭제하지 마세요. 배포 후에도 문제가 계속되면 개발자 도구 **Application → Service Workers**에서 해당 사이트의 **Source**와 **Scope**를 확인하세요. 다른 프로젝트의 등록이나 도메인 전체 데이터를 지울 필요는 없습니다.

### 글이 안 보일 때
- 파일이 `posts/` 폴더에 있는지 확인
- 파일 확장자가 `.md`인지 확인
- front matter에 `title`과 `date`가 있는지 확인

## 📚 더 알아보기

- [전체 영문 가이드](./DEPLOYMENT.md)
- [GitHub Pages 문서](https://docs.github.com/en/pages)
- [Next.js 문서](https://nextjs.org/docs)

---

**질문이 있으시면 GitHub Issues에 올려주세요!**

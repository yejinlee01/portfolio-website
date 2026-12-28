# Yejin Lee — Portfolio

https://yejinlee01.github.io/portfolio-website/

Next.js로 만든 정적 사이트입니다. `main`에 올리면 GitHub Pages에 자동으로 배포됩니다.

## 내용 고치기

글, 이력, 프로젝트는 모두 `content/portfolio.json`에 있습니다. 프로젝트는 적힌 순서대로 보입니다.

이미지는 같은 파일 이름으로 두 곳에 넣습니다.

- `public/copy-work/`: 큰 이미지 (긴 변 3200px, webp)
- `public/map-thumbs/`: 메인 지도와 작품 목록용 (긴 변 1200px, webp)
- `public/map-thumbs-small/`: 메인 지도용 작은 사진 (긴 변 600px, webp)

`width`와 `height`에는 큰 이미지의 크기를 적습니다. 메인 지도의 사진 틀이 이 비율을 따릅니다.

메인 화면에는 `settings.landingImages`에 적은 이미지만 보입니다. 이미지의 `id`를 적고, 자리는 `app/landing-map.tsx`의 `POSITIONS`에서 같은 순서로 정합니다.

## 실행

```
pnpm install
pnpm dev      # http://localhost:3000
pnpm check    # 내용과 타입 점검
pnpm build    # out/ 에 정적 파일 생성
```

ChatGPT Sites에서 쓰던 이전 버전은 `chatgpt-sites-version` 브랜치에 있습니다.

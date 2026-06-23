# YAM Mobile

YAM 모바일은 YouTube Music 화면을 배경에 두고, 그 위에 Jam 오버레이를 얹는 Expo 프론트입니다.

## 실행

```bash
npm install
npm run start
```

## 웹 프리뷰

- 데스크톱 브라우저에서 보기: `http://localhost:19006/`
- 배경은 YouTube Music, 오버레이는 방/참가자/큐/재생 제어 패널
- 웹에서는 `iframe`, 네이티브에서는 `WebView`를 사용

## 범위

- 백엔드 연동 없음
- 로컬 데모 상태로 Jam 오버레이 동작 제공
- 실제 YouTube Music 위에서 제어하는 형태를 목표로 구성

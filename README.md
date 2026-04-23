# 네이버 검색 순위 체커

키워드로 네이버 검색했을 때, 내 사이트가 **블로그 / 웹문서 / 카페** 영역에서 몇 페이지 몇 위에 있는지 알려주는 웹 도구입니다.

## 기능

- 키워드 + URL 입력만으로 순위 확인
- 블로그, 웹문서, 카페 3개 영역 동시 체크
- 각 영역당 최대 100위까지 검색
- 전체 순위 / 페이지 번호 / 페이지 내 위치 표시

---

## 🚀 Vercel 배포 방법 (5분 소요)

### 1단계: GitHub에 코드 올리기

이 프로젝트 폴더를 GitHub 레포지토리에 업로드하세요.

```bash
cd naver-rank-checker
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/본인아이디/naver-rank-checker.git
git push -u origin main
```

> GitHub 사용이 처음이라면: github.com에서 새 레포지토리 생성 → "naver-rank-checker"로 이름 지정 → 생성된 레포 주소 복사 → 위 명령어에 붙여넣기

### 2단계: Vercel 계정 만들기 & 연결

1. https://vercel.com 접속
2. **"Sign Up"** 클릭 → **"Continue with GitHub"** 선택 (GitHub 계정으로 로그인)
3. 로그인 후 대시보드에서 **"Add New..." → "Project"** 클릭
4. 방금 만든 `naver-rank-checker` 레포지토리 옆 **"Import"** 버튼 클릭

### 3단계: 환경변수 설정 (중요!)

프로젝트 Import 화면에서 **"Environment Variables"** 섹션을 펼치고 다음 두 개를 추가합니다:

| Name | Value |
|------|-------|
| `NAVER_CLIENT_ID` | 네이버 개발자센터에서 받은 Client ID |
| `NAVER_CLIENT_SECRET` | 네이버 개발자센터에서 받은 Client Secret |

> ⚠️ 이 값들은 절대 코드에 직접 쓰지 마세요. 환경변수로 관리해야 안전합니다.

### 4단계: 배포

**"Deploy"** 버튼 클릭 → 1~2분 후 배포 완료!

`https://naver-rank-checker-본인아이디.vercel.app` 같은 URL이 생성되고, 어디서든 접속해서 사용할 수 있습니다.

---

## 🔑 네이버 개발자 API 키 발급

아직 발급받지 않았다면:

1. https://developers.naver.com 접속 → 네이버 아이디로 로그인
2. **Application → 애플리케이션 등록** 클릭
3. 애플리케이션 정보 입력:
   - **이름**: 아무거나 (예: "순위체커")
   - **사용 API**: **검색** 선택
   - **환경**: **WEB 설정** 선택
   - **웹 서비스 URL**: Vercel 배포 후 받은 URL (또는 일단 `http://localhost`)
4. 등록 완료 → **Client ID**와 **Client Secret** 복사 → Vercel 환경변수에 등록

**무료 사용량**: 하루 25,000회 호출까지 무료

---

## 📁 프로젝트 구조

```
naver-rank-checker/
├── api/
│   └── check.js          # 네이버 API 호출 (Serverless Function)
├── public/
│   └── index.html        # 프론트엔드 UI
├── package.json
├── vercel.json           # Vercel 설정
└── README.md
```

---

## 💡 로컬에서 테스트하기 (선택)

로컬에서 먼저 돌려보고 싶다면:

```bash
npm install -g vercel
cd naver-rank-checker
vercel dev
```

`.env.local` 파일을 만들어서:
```
NAVER_CLIENT_ID=발급받은_아이디
NAVER_CLIENT_SECRET=발급받은_시크릿
```

`http://localhost:3000` 접속해서 테스트 가능합니다.

---

## ⚠️ 유의사항

- 네이버 **검색 API** 기준 순위이며, 실제 웹브라우저 검색 결과와 다소 차이가 있을 수 있습니다 (특히 광고·파워링크·인플루언서 섹션은 제외됨)
- 하루 25,000회 호출 제한 (3개 영역 모두 검색 시 1회당 최대 3호출)
- URL은 도메인 기반으로 매칭합니다 (예: `myblog.com` 입력 시 `myblog.com/post/123`도 매칭됨)

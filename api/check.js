// Vercel Serverless Function
// 네이버 검색 API를 호출해서 특정 URL의 순위를 찾습니다

export default async function handler(req, res) {
  // CORS 헤더 설정
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { keyword, targetUrl, categories } = req.body;

  if (!keyword || !targetUrl) {
    return res.status(400).json({ error: '키워드와 URL을 모두 입력해주세요.' });
  }

  const clientId = process.env.NAVER_CLIENT_ID;
  const clientSecret = process.env.NAVER_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return res.status(500).json({ 
      error: '서버에 네이버 API 키가 설정되지 않았습니다. Vercel 환경변수를 확인해주세요.' 
    });
  }

  // 검색할 카테고리들 (blog, webkr, cafearticle)
  const searchCategories = categories || ['blog', 'webkr', 'cafearticle'];
  const categoryNames = {
    blog: '블로그',
    webkr: '웹문서',
    cafearticle: '카페'
  };

  // URL 정규화 (http/https, www, 끝 슬래시 제거)
  const normalizeUrl = (url) => {
    return url
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .replace(/\/$/, '');
  };

  const normalizedTarget = normalizeUrl(targetUrl);
  const results = [];

  for (const category of searchCategories) {
    const categoryResult = {
      category,
      categoryName: categoryNames[category] || category,
      found: false,
      rank: null,
      page: null,
      rankInPage: null,
      title: null,
      link: null,
      totalChecked: 0
    };

    try {
      // 최대 1000위까지 확인 (네이버 API는 start 최대 1000, display 최대 100)
      // 10페이지 = 100위까지 확인 (기본값)
      const maxResults = 100;
      const displayPerCall = 100;
      let foundIndex = -1;
      let allItems = [];

      for (let start = 1; start <= maxResults; start += displayPerCall) {
        const apiUrl = `https://openapi.naver.com/v1/search/${category}.json?query=${encodeURIComponent(keyword)}&display=${displayPerCall}&start=${start}`;
        
        const response = await fetch(apiUrl, {
          headers: {
            'X-Naver-Client-Id': clientId,
            'X-Naver-Client-Secret': clientSecret
          }
        });

        if (!response.ok) {
          const errorText = await response.text();
          categoryResult.error = `API 오류 (${response.status}): ${errorText}`;
          break;
        }

        const data = await response.json();
        
        if (!data.items || data.items.length === 0) break;
        
        allItems = allItems.concat(data.items);

        // 해당 페이지에서 URL 매칭 확인
        for (let i = 0; i < data.items.length; i++) {
          const itemLink = normalizeUrl(data.items[i].link || '');
          const originalLink = normalizeUrl(data.items[i].originallink || '');
          
          if (itemLink.includes(normalizedTarget) || 
              normalizedTarget.includes(itemLink) ||
              originalLink.includes(normalizedTarget) ||
              normalizedTarget.includes(originalLink)) {
            foundIndex = start - 1 + i;
            break;
          }
        }

        if (foundIndex !== -1) break;
        if (data.items.length < displayPerCall) break;
      }

      categoryResult.totalChecked = allItems.length;

      if (foundIndex !== -1) {
        const rank = foundIndex + 1;
        categoryResult.found = true;
        categoryResult.rank = rank;
        categoryResult.page = Math.ceil(rank / 10);
        categoryResult.rankInPage = ((rank - 1) % 10) + 1;
        categoryResult.title = allItems[foundIndex].title.replace(/<[^>]*>/g, '');
        categoryResult.link = allItems[foundIndex].link;
      }

    } catch (err) {
      categoryResult.error = err.message;
    }

    results.push(categoryResult);
  }

  return res.status(200).json({
    keyword,
    targetUrl,
    results,
    timestamp: new Date().toISOString()
  });
}

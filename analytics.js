/* 쿠팡 파트너스 링크 클릭 추적 (GA4 + GoatCounter)
 * - 모든 a[href^="https://link.coupang.com/"] 클릭을 감지해
 *   GA4에는 'coupang_click' 이벤트를, GoatCounter에는 '/click/<slug>' 이벤트를 보냅니다.
 * - 새 탭(target="_blank")으로 열리거나 페이지를 떠나기 직전에도 전송이 끊기지 않도록
 *   GA4는 beacon 전송을 사용합니다.
 */
(function () {
  'use strict';

  function slugify(value) {
    return String(value || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9가-힣]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60);
  }

  function linkSlug(el) {
    var href = el.getAttribute('href') || '';
    try {
      var url = new URL(href, window.location.href);
      var parts = url.pathname.split('/').filter(Boolean);
      var code = parts.length ? parts[parts.length - 1] : '';
      if (/^[A-Za-z0-9_-]{3,40}$/.test(code)) return code.toLowerCase();
    } catch (e) { /* fall through to text-based slug */ }
    var fromText = slugify((el.textContent || '').trim().slice(0, 40));
    return fromText || 'coupang-link';
  }

  function trackCoupangClick(el) {
    var href = el.href || el.getAttribute('href') || '';
    var linkText = ((el.textContent || '').trim()).slice(0, 80);

    if (typeof window.gtag === 'function') {
      window.gtag('event', 'coupang_click', {
        link_url: href,
        link_text: linkText,
        page_path: window.location.pathname,
        transport_type: 'beacon'
      });
    }

    if (window.goatcounter && typeof window.goatcounter.count === 'function') {
      window.goatcounter.count({
        path: '/click/' + linkSlug(el),
        title: linkText,
        event: true
      });
    }
  }

  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || typeof target.closest !== 'function') return;
    var el = target.closest('a[href^="https://link.coupang.com/"]');
    if (!el) return;
    trackCoupangClick(el);
  }, true);
})();

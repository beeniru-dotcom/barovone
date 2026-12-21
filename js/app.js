/**
 * BAROVONE (바로보네) Standalone Application
 * Uses fetch() to load ./json/*.json and displays real images from ./img/*.png
 */
(function () {
  const state = {
    banners: null,
    books: null,
    community: null,
    allBooks: [],
    heroIndex: 0,
    heroPlaying: true,
    heroTimer: null,
    todayIndex: 0,
    newBooksOffset: 0,
    activeCategory: null,
    activeArchiveTag: 'ALL',
    cart: [],
    likedQuotes: {},
  };

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function won(n) {
    return Number(n || 0).toLocaleString('ko-KR') + '원';
  }
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    setTimeout(() => { el.hidden = true; }, 2400);
  }
  async function fetchJson(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(url + ' 로드 실패');
    return res.json();
  }

  async function init() {
    try {
      const [banners, books, community] = await Promise.all([
        fetchJson('./json/banners.json'),
        fetchJson('./json/books.json'),
        fetchJson('./json/community.json'),
      ]);
      state.banners = banners;
      state.books = books;
      state.community = community;
      state.allBooks = [...books.todayBooks, ...books.bestsellers, ...books.newBooks];
      renderAll();
      bindEvents();
    } catch (err) {
      const el = document.getElementById('top-promos-grid');
      if (el) el.innerHTML = '<div class="loading-skeleton">로컬 웹 서버(Live Server / npx serve)에서 실행해 주세요. (' + esc(err.message) + ')</div>';
    }
  }

  function renderAll() {
    document.getElementById('top-promos-grid').innerHTML = state.banners.topPromos.map(p =>
      '<button type="button" class="promo-item"><div class="promo-item__thumb"><img src="' + esc(p.image) + '" alt="' + esc(p.title) + '"/></div><div class="promo-item__text"><div class="promo-item__title">' + esc(p.title) + '</div><div class="promo-item__sub">' + esc(p.subtitle) + '</div></div></button>'
    ).join('');
    renderHero();
    renderToday();
    renderBestsellers();
    renderNewBooks();
    renderLocal();
    renderCurations();
    renderQuotes();
    renderArchiveTags();
    renderArchiveGrid();
    renderCardStories();
    renderNotices();
  }

  function renderHero() {
    const s = state.banners.heroSlides[state.heroIndex];
    document.getElementById('hero-stage').innerHTML =
      '<div class="hero-slide" style="background:' + s.bg + ';color:' + s.textColor + ';"><div class="hero-slide__copy"><h1 class="hero-slide__title"><span style="font-weight:500;">' + esc(s.headlineLine1) + '</span><br/>' + esc(s.headlineLine2) + '</h1><p class="hero-slide__sub" style="color:' + s.subColor + ';">' + esc(s.subtitle) + '</p></div><div class="hero-slide__art"><img src="' + esc(s.image) + '" alt="' + esc(s.headlineLine2) + '"/></div></div>';
    document.getElementById('hero-counter').textContent = s.displayIndex;
  }

  function renderToday() {
    const list = state.books.todayBooks;
    const cur = list[state.todayIndex];
    const others = list.filter((_, i) => i !== state.todayIndex);
    document.getElementById('today-featured').innerHTML =
      '<div class="today-featured__cover"><img src="' + esc(cur.image) + '" alt="' + esc(cur.title) + '"/></div><div><h3 class="today-featured__title">' + esc(cur.title) + '</h3><p class="today-featured__meta">' + esc(cur.author) + ' / ' + esc(cur.publisher) + '</p><p class="today-featured__price">' + won(cur.price) + ' <span>[' + cur.discount + '% 할인]</span></p><p class="today-featured__tagline">' + esc(cur.tagline) + '</p><p class="today-featured__desc">' + esc(cur.description) + '</p></div>';
    const thumbs = document.getElementById('today-thumbs');
    thumbs.innerHTML = others.map(b => {
      const idx = list.findIndex(x => x.id === b.id);
      return '<button type="button" class="today-thumb-btn" data-ti="' + idx + '"><div class="today-thumb-btn__cover"><img src="' + esc(b.image) + '" alt="' + esc(b.title) + '"/></div><span class="today-thumb-btn__title">' + esc(b.title) + '</span></button>';
    }).join('');
    thumbs.querySelectorAll('[data-ti]').forEach(btn => btn.addEventListener('click', () => { state.todayIndex = +btn.dataset.ti; renderToday(); }));
  }

  function bookCard(b, showRank) {
    return '<article class="book-card" data-bid="' + esc(b.id) + '"><div class="book-card__cover-wrap"><img src="' + esc(b.image) + '" alt="' + esc(b.title) + '"/></div><div class="book-card__body">' +
      (showRank ? '<div class="book-rank-row"><span class="book-rank ' + (b.rank > 5 ? 'book-rank--tier2' : '') + '">' + b.rank + '</span></div>' : '') +
      (b.badge ? '<span class="book-tag ' + (b.badge === '예약' ? 'book-tag--preorder' : '') + '">' + esc(b.badge) + '</span>' : '') +
      '<h3 class="book-card__title">' + esc(b.title) + '</h3><p class="book-card__author">' + esc(b.author) + ' / ' + esc(b.publisher) + '</p><p class="book-card__price">' + won(b.price) + ' <span>[' + b.discount + '% 할인]</span></p></div></article>';
  }

  function renderBestsellers() {
    document.getElementById('bestseller-grid').innerHTML = state.books.bestsellers.map(b => bookCard(b, true)).join('');
  }
  function renderNewBooks() {
    document.getElementById('new-books-grid').innerHTML = state.books.newBooks.map(b => bookCard(b, false)).join('');
  }
  function renderLocal() {
    const d = state.banners.bookstoreSpotlight;
    const f = d.featured;
    document.getElementById('local-bookstore-content').innerHTML =
      '<div class="local-left"><div class="local-left__kicker">바로보네</div><h2 class="local-left__title">동네서점을 만나는<br/>새로운 방법</h2><div class="local-stat-card"><div><div class="local-stat-card__num">' + d.totalCount + '</div><div class="local-stat-card__label">' + esc(d.countLabel) + '</div></div></div></div><div class="local-visual-frame"><img src="' + esc(f.image) + '" alt="' + esc(f.nameLine1) + '"/></div><div class="local-right"><h3 class="local-right__name">' + esc(f.nameLine1) + '</h3><p class="local-right__loc">' + esc(f.location) + '</p><div class="local-right__actions"><button type="button" class="btn-pill btn-pill--white">별별 책방 여행 &rarr;</button><button type="button" class="btn-pill btn-pill--blue">우리동네 서점찾기 &rarr;</button></div></div>';
  }
  function renderCurations() {
    document.getElementById('curation-grid').innerHTML = state.community.curations.map(c =>
      '<article class="curation-card" style="background:' + c.bg + ';"><div><h3 class="curation-card__title">' + esc(c.title) + '</h3><p class="curation-card__sub">' + esc(c.subtitle) + '</p></div><div class="curation-books"><div class="curation-books__main"><img src="' + esc(c.books[0].image) + '" alt="' + esc(c.books[0].title) + '"/></div><div class="curation-books__right"><div class="curation-books__pair"><div class="curation-mini-book"><img src="' + esc(c.books[1].image) + '" alt="' + esc(c.books[1].title) + '"/></div><div class="curation-mini-book"><img src="' + esc(c.books[2].image) + '" alt="' + esc(c.books[2].title) + '"/></div></div><button type="button" class="curation-card__btn">북 큐레이션 전체 보기 &rarr;</button></div></div></article>'
    ).join('');
  }
  function renderQuotes() {
    const track = document.getElementById('seojae-track');
    track.innerHTML = state.community.seojaeQuotes.map(q => {
      const liked = !!state.likedQuotes[q.id];
      return '<article class="quote-card"><div class="quote-card__header" style="background:' + q.headerBg + ';"><span class="quote-card__tag">' + esc(q.tag || '명문장') + '</span><h3 class="quote-card__book">' + esc(q.bookTitle) + '</h3><p class="quote-card__author">' + esc(q.authorPub) + '</p><div class="quote-card__mini-cover"><img src="' + esc(q.image) + '" alt="' + esc(q.bookTitle) + '"/></div></div><div class="quote-card__body" style="background:' + q.bodyBg + ';"><div class="quote-card__user"><span class="quote-avatar" style="background:' + q.avatarColor + ';">' + esc(q.reader.slice(0, 1)) + '</span><span>' + esc(q.reader) + '</span></div><div class="quote-mark">&ldquo;</div><p class="quote-card__text">' + esc(q.quote) + '</p><div class="quote-card__page">' + esc(q.page) + '</div></div><div class="quote-card__footer" style="background:' + (q.footerBg || q.bodyBg) + ';"><button type="button" class="like-btn ' + (liked ? 'is-liked' : '') + '" data-ql="' + esc(q.id) + '">' + (liked ? '♥ ' : '♡ ') + (q.likes + (liked ? 1 : 0)) + '</button></div></article>';
    }).join('');
    track.querySelectorAll('[data-ql]').forEach(btn => btn.addEventListener('click', () => { state.likedQuotes[btn.dataset.ql] = !state.likedQuotes[btn.dataset.ql]; renderQuotes(); }));
  }
  function renderArchiveTags() {
    const el = document.getElementById('archive-tags');
    el.innerHTML = state.community.archiveTags.map(t => '<button type="button" class="tag-filter-btn ' + (state.activeArchiveTag === t ? 'is-active' : '') + '" data-at="' + esc(t) + '">' + esc(t) + '</button>').join('') +
      '<button type="button" class="tag-filter-btn ' + (state.activeArchiveTag === 'ALL' ? 'is-active' : '') + '" data-at="ALL">전체보기 &rsaquo;</button>';
    el.querySelectorAll('[data-at]').forEach(btn => btn.addEventListener('click', () => { state.activeArchiveTag = btn.dataset.at; renderArchiveTags(); renderArchiveGrid(); }));
  }
  function renderArchiveGrid() {
    const items = state.activeArchiveTag === 'ALL' ? state.community.archiveItems : state.community.archiveItems.filter(a => a.tag === state.activeArchiveTag);
    document.getElementById('archive-grid').innerHTML = items.map(i => '<button type="button" class="archive-card"><div class="archive-card__thumb"><img src="' + esc(i.image) + '" alt="' + esc(i.title) + '"/></div><div class="archive-card__info"><h3 class="archive-card__title">' + esc(i.title) + '</h3><span class="archive-card__tag">' + esc(i.tag) + '</span></div></button>').join('');
  }
  function renderCardStories() {
    document.getElementById('cardstory-grid').innerHTML = state.community.cardStories.map(s => '<button type="button" class="cardstory-tile"><img src="' + esc(s.image) + '" alt="' + esc(s.title) + '"/></button>').join('');
  }
  function renderNotices() {
    document.getElementById('notice-list').innerHTML = state.community.notices.map(n => '<button type="button" class="notice-item-btn">' + esc(n.title) + '</button>').join('');
  }
  function bindEvents() {
    document.getElementById('hero-prev')?.addEventListener('click', () => { state.heroIndex = (state.heroIndex - 1 + state.banners.heroSlides.length) % state.banners.heroSlides.length; renderHero(); });
    document.getElementById('hero-next')?.addEventListener('click', () => { state.heroIndex = (state.heroIndex + 1) % state.banners.heroSlides.length; renderHero(); });
    document.getElementById('today-prev')?.addEventListener('click', () => { state.todayIndex = (state.todayIndex - 1 + state.books.todayBooks.length) % state.books.todayBooks.length; renderToday(); });
    document.getElementById('today-next')?.addEventListener('click', () => { state.todayIndex = (state.todayIndex + 1) % state.books.todayBooks.length; renderToday(); });
    document.getElementById('scroll-top-btn')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.getElementById('drawer-close-btn')?.addEventListener('click', () => { document.getElementById('drawer-backdrop').hidden = true; });
    document.getElementById('modal-close-btn')?.addEventListener('click', () => { document.getElementById('modal-backdrop').hidden = true; });
    document.getElementById('cart-open-btn')?.addEventListener('click', () => showToast('장바구니: ' + state.cart.length + '권'));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

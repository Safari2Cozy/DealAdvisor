/* ============================================================
   SNAG — UI Rendering
   ui.js
   ============================================================ */

const UI = {

  /* ── TOAST ─────────────────────────────────────────────── */
  _toastTimer: null,

  showToast(msg) {
    clearTimeout(this._toastTimer);
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    this._toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  },

  /* ── NOTIFICATION BADGE ─────────────────────────────────── */
  updateNotifBadge() {
    const count = State.notifications.filter(n => n.unread).length;
    const badge = document.getElementById('notifBadge');
    if (!badge) return;
    badge.textContent    = count;
    badge.style.display  = count ? 'flex' : 'none';
  },

  /* ── NOTIFICATIONS LIST ─────────────────────────────────── */
  renderNotifications() {
    const list = document.getElementById('notifList');
    if (!list) return;
    list.innerHTML = State.notifications.map((n, i) => `
      <div class="notif-item${n.unread ? ' unread' : ''}" onclick="markRead(${i})">
        <div class="notif-ico" style="background:${n.bg}">${n.icon}</div>
        <div class="notif-content">
          <div class="notif-ntitle">${n.title}</div>
          <div class="notif-nsub">${n.sub}</div>
          <div class="notif-time">${n.time}</div>
        </div>
        ${n.unread ? '<div style="width:8px;height:8px;border-radius:50%;background:var(--red);flex-shrink:0;margin-top:4px"></div>' : ''}
      </div>`).join('');
  },

  /* ── CATEGORY PILLS ─────────────────────────────────────── */
  renderCategories() {
    const wrap = document.getElementById('catWrap');
    if (!wrap) return;
    wrap.innerHTML = CATEGORIES.map(c => `
      <button class="cat-pill ${c === State.activeCategory ? 'on' : 'off'}" onclick="setCategory('${c}')">
        ${CAT_ICONS[c]} ${c}
      </button>`).join('');
  },

  /* ── FEATURED CARD ──────────────────────────────────────── */
  renderFeatured() {
    const wrap = document.getElementById('featuredWrap');
    if (!wrap) return;
    const pool = State.activeCategory === 'All'
      ? DEALS
      : DEALS.filter(d => d.cat === State.activeCategory);

    if (!pool.length) { wrap.innerHTML = ''; return; }

    const deal  = pool.reduce((best, d) => d.pct > best.pct ? d : best);
    const saved = State.savedDeals.has(deal.id);

    wrap.innerHTML = `
      <div class="featured-card" onclick="Detail.open(${deal.id})">
        <div class="feat-img" style="background:${deal.bg}">
          <span class="feat-emoji">${deal.emoji}</span>
          <div class="feat-grad" style="background:linear-gradient(to bottom,transparent 20%,rgba(13,13,13,.9))"></div>
          <div class="feat-badge">${deal.pct}% OFF</div>
          <div class="feat-expiry">⏰ Ends in ${deal.expiry}</div>
        </div>
        <div class="feat-body">
          <div class="feat-biz">${deal.biz} · 📍${deal.dist}km</div>
          <div class="feat-name">${deal.name}</div>
          <div class="feat-foot">
            <div class="feat-prices">
              <span class="feat-was">R${deal.orig.toLocaleString()}</span>
              <span class="feat-now">R${deal.final.toLocaleString()}</span>
            </div>
            <button class="feat-cta" onclick="event.stopPropagation(); openRedeemModal(${deal.id})">
              Snag It →
            </button>
          </div>
        </div>
      </div>`;
  },

  /* ── DEAL ROW CARD (reused across screens) ──────────────── */
  dealCardHTML(deal, showSaveBtn = true) {
    const saved = State.savedDeals.has(deal.id);
    return `
      <div class="deal-row${saved ? ' saved-item' : ''}" id="card-${deal.id}" onclick="Detail.open(${deal.id})">
        <div class="deal-thumb" style="background:${deal.bg}">${deal.emoji}</div>
        <div class="deal-info">
          <div class="deal-cat-tag">${deal.cat}</div>
          <div class="deal-name">${deal.name}</div>
          <div class="deal-biz">${deal.biz}</div>
          <div class="deal-meta-row">
            <span class="deal-dist">📍 ${deal.dist}km</span>
            <span class="deal-expiry-tag">⏰ ${deal.expiry}</span>
          </div>
        </div>
        <div class="deal-right">
          <div class="deal-pct">${deal.pct}% OFF</div>
          <div class="deal-price-block">
            <div class="deal-was">R${deal.orig.toLocaleString()}</div>
            <div class="deal-now">R${deal.final.toLocaleString()}</div>
          </div>
        </div>
        ${showSaveBtn ? `
          <button class="save-btn"
            onclick="event.stopPropagation(); toggleSave(${deal.id})"
            title="${saved ? 'Remove from saved' : 'Save deal'}"
          >${saved ? '⭐' : '☆'}</button>` : ''}
      </div>`;
  },

  /* ── HOME DEALS LIST ────────────────────────────────────── */
  renderDealsList() {
    const el = document.getElementById('dealsList');
    if (!el) return;

    let pool = State.activeCategory === 'All'
      ? DEALS
      : DEALS.filter(d => d.cat === State.activeCategory);

    // Exclude the featured deal
    const featured = pool.reduce((best, d) => d.pct > best.pct ? d : best, pool[0]);
    pool = pool.filter(d => d !== featured);

    el.innerHTML = pool.map(d => this.dealCardHTML(d)).join('');
  },

  /* ── SEARCH RESULTS ─────────────────────────────────────── */
  renderSearchResults() {
    const q = State.searchQuery.toLowerCase();
    const results = DEALS.filter(d =>
      d.name.toLowerCase().includes(q) ||
      d.biz.toLowerCase().includes(q)  ||
      d.cat.toLowerCase().includes(q)
    );

    document.getElementById('searchResultsLabel').textContent =
      `${results.length} result${results.length !== 1 ? 's' : ''} for "${State.searchQuery}"`;

    const container = document.getElementById('searchResults');
    container.innerHTML = results.length
      ? results.map(d => this.dealCardHTML(d)).join('')
      : `<div class="no-results">
           <div class="no-results-icon">🔍</div>
           <div class="no-results-text">No deals found</div>
           <div class="no-results-sub">Try a different term or browse by category</div>
         </div>`;
  },

  /* ── NEARBY LIST ────────────────────────────────────────── */
  renderNearby() {
    this.renderNearbyList();
  },

  renderNearbyList() {
    const sortFns = {
      nearest:  (a, b) => a.dist - b.dist,
      saving:   (a, b) => b.pct  - a.pct,
      expiring: (a, b) => parseFloat(a.expiry) - parseFloat(b.expiry),
      popular:  (a, b) => b.pct  - a.pct,
    };

    const sorted = [...DEALS].sort(sortFns[State.activeSort] || sortFns.nearest);
    const el     = document.getElementById('nearbyList');
    if (el) el.innerHTML = sorted.map(d => this.dealCardHTML(d)).join('');

    const counter = document.getElementById('nearbyCount');
    if (counter) counter.textContent = `${sorted.length} deals within 5 km`;
  },

  /* ── SAVED SCREEN ───────────────────────────────────────── */
  renderSaved() {
    const saved            = DEALS.filter(d => State.savedDeals.has(d.id));
    const potentialSavings = saved.reduce((s, d) => s + (d.orig - d.final), 0);

    const elCount    = document.getElementById('statSaved');
    const elSavings  = document.getElementById('statSaved2');
    const elRedeemed = document.getElementById('statRedeemed');
    const elSub      = document.getElementById('savedSubtitle');
    const elContent  = document.getElementById('savedContent');

    if (elCount)    elCount.textContent    = saved.length;
    if (elSavings)  elSavings.textContent  = `R${potentialSavings.toLocaleString()}`;
    if (elRedeemed) elRedeemed.textContent = State.redeemedDeals.size;
    if (elSub)      elSub.textContent      = saved.length
      ? `${saved.length} deal${saved.length !== 1 ? 's' : ''} saved`
      : 'Your bookmarked offers';

    if (!elContent) return;

    if (!saved.length) {
      elContent.innerHTML = `
        <div class="empty-saved">
          <div class="empty-icon">⭐</div>
          <div class="empty-title">No saved deals yet</div>
          <div class="empty-sub">Tap the ☆ on any deal to save it for later</div>
          <button class="explore-btn" onclick="navigateTo('screen-explore')">Explore Deals →</button>
        </div>`;
      return;
    }

    elContent.innerHTML = `<div class="deals-list">${saved.map(d => this.dealCardHTML(d)).join('')}</div>`;
  },

  /* ── PROFILE COUNTS ─────────────────────────────────────── */
  updateProfileCounts() {
    const el = document.getElementById('savedCountLabel');
    if (el) el.textContent = `${State.savedDeals.size} deal${State.savedDeals.size !== 1 ? 's' : ''} saved`;
  },

};

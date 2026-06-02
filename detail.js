/* ============================================================
   SNAG — Deal Detail Screen
   detail.js
   ============================================================ */

const Detail = {

  open(id, scroll = true) {
    const deal = DEALS.find(x => x.id === id);
    if (!deal) return;

    State.currentDealId = id;
    const saved    = State.savedDeals.has(id);
    const redeemed = State.redeemedDeals.has(id);
    const savings  = deal.orig - deal.final;

    // Update header title
    document.getElementById('detailTitleTop').textContent = deal.biz;

    // Build review HTML
    const reviewsHTML = deal.reviews.map(r => `
      <div class="review-item">
        <div class="review-avatar" style="background:#F5F2ED;font-size:18px">${r.avatar}</div>
        <div>
          <div class="review-meta">${r.name} ${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</div>
          <div class="review-text">${r.text}</div>
        </div>
      </div>`).join('');

    document.getElementById('detailContent').innerHTML = `
      <!-- Hero -->
      <div class="detail-hero" style="background:${deal.bg}">
        <span class="detail-hero-emoji">${deal.emoji}</span>
        <div class="detail-hero-grad"
          style="background:linear-gradient(to bottom,transparent 30%,rgba(13,13,13,.8))">
        </div>
        <div class="detail-hero-badge">${deal.pct}% OFF</div>
        <button class="detail-hero-save"
          onclick="toggleSave(${deal.id})"
          title="${saved ? 'Remove from saved' : 'Save deal'}"
        >${saved ? '⭐' : '☆'}</button>
      </div>

      <!-- Body -->
      <div class="detail-body">

        <!-- Business row -->
        <div class="detail-biz-row">
          <div class="detail-biz-icon" style="background:${deal.bg}">${deal.emoji}</div>
          <div>
            <div class="detail-biz-name">${deal.biz}</div>
            <div class="detail-biz-sub">📍 ${deal.dist}km · ${deal.address}</div>
          </div>
        </div>

        <!-- Deal name -->
        <div class="detail-deal-name">${deal.name}</div>

        <!-- Pricing -->
        <div class="detail-pricing">
          <div class="detail-pricing-left">
            <div class="detail-savings-label">You Pay</div>
            <div class="detail-original">Was R${deal.orig.toLocaleString()}</div>
            <div class="detail-final">R${deal.final.toLocaleString()}</div>
          </div>
          <div class="detail-save-amount">
            Save R${savings.toLocaleString()}<br>
            <span style="font-size:11px;opacity:.8">(${deal.pct}% off)</span>
          </div>
        </div>

        <!-- Info grid -->
        <div class="detail-info-grid">
          <div class="detail-info-card">
            <div class="detail-info-label">Expires In</div>
            <div class="detail-info-val">⏰ ${deal.expiry}</div>
          </div>
          <div class="detail-info-card">
            <div class="detail-info-label">Distance</div>
            <div class="detail-info-val">📍 ${deal.dist}km away</div>
          </div>
          <div class="detail-info-card">
            <div class="detail-info-label">Category</div>
            <div class="detail-info-val">${deal.cat}</div>
          </div>
          <div class="detail-info-card">
            <div class="detail-info-label">Hours</div>
            <div class="detail-info-val" style="font-size:11px">${deal.hours}</div>
          </div>
        </div>

        <!-- Description -->
        <div class="detail-desc-card">
          <div class="detail-desc-title">About this deal</div>
          <div class="detail-desc-text">${deal.desc}</div>
        </div>

        <!-- Redemption -->
        <div class="detail-redeem-card">
          <div class="detail-redeem-label">Redemption Code</div>
          <div class="detail-code">${deal.code}</div>
          <button
            class="detail-redeem-btn${redeemed ? ' redeemed' : ''}"
            id="redeemBtn-${deal.id}"
            onclick="openRedeemModal(${deal.id})"
            ${redeemed ? 'disabled' : ''}
          >${redeemed ? '✓ Redeemed' : 'Snag This Deal →'}</button>
          <div class="detail-countdown">
            ${redeemed
              ? '✅ <span>You\'ve redeemed this deal!</span>'
              : `⏰ Offer expires in <span>${deal.expiry}</span>`}
          </div>
        </div>

        <!-- Reviews -->
        <div class="detail-reviews">
          <div class="review-title">
            Reviews
            <span class="stars">★★★★★</span>
          </div>
          ${reviewsHTML}
        </div>

      </div>`;

    navigateTo('screen-detail');
    if (scroll) document.getElementById('detailScrollArea').scrollTop = 0;
  },

};

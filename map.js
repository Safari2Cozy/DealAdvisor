/* ============================================================
   SNAG — Map Widget
   map.js
   ============================================================ */

const Map = {

  build() {
    const canvas = document.getElementById('mapCanvas');
    if (!canvas) return;

    let html = '';

    // Grid lines
    for (let i = 1; i < 5; i++) {
      html += `<div class="map-grid-line" style="left:${i * 20}%;top:0;width:1px;height:100%"></div>`;
      html += `<div class="map-grid-line" style="top:${i * 20}%;left:0;width:100%;height:1px"></div>`;
    }

    // Deal pins
    DEALS.forEach(deal => {
      const colour = CAT_MAP_COLOURS[deal.cat] || '#8B5CF6';
      html += `
        <div class="map-pin"
          style="left:${deal.mapX}%;top:${deal.mapY}%"
          onclick="event.stopPropagation(); Detail.open(${deal.id})"
          title="${deal.biz} — ${deal.pct}% off"
        >
          <div class="map-pin-dot" style="background:${colour}">${deal.emoji}</div>
          <div class="map-pin-label">${deal.biz.split(' ')[0]}</div>
        </div>`;
    });

    // "You are here" pulse dot
    html += `
      <div class="map-you" style="left:50%;top:50%">
        <div class="map-you-dot"></div>
      </div>
      <div class="map-overlay-label">📍 Midrand, GP</div>`;

    canvas.innerHTML = html;
  },

};

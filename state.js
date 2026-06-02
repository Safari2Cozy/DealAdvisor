/* ============================================================
   SNAG — App State & Lifecycle
   state.js
   ============================================================ */

/* ── MUTABLE STATE ── */
const State = {
  savedDeals:     new Set(),
  redeemedDeals:  new Set(),
  notifications:  [...INITIAL_NOTIFICATIONS],   // deep clone per session
  activeCategory: 'All',
  activeSort:     'nearest',
  searchQuery:    '',
  currentDealId:  null,
  currentScreen:  'screen-explore',
  prevScreen:     'screen-explore',
};

/* ── CLOCK ── */
function updateClock() {
  const now = new Date();
  const hh  = String(now.getHours()).padStart(2, '0');
  const mm  = String(now.getMinutes()).padStart(2, '0');
  const str = `${hh}:${mm}`;
  ['clock', 'clock2', 'clock3', 'clock4'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = str;
  });
}

updateClock();
setInterval(updateClock, 30_000);

/* ── LAUNCH / EXIT ── */
function launchApp() {
  document.getElementById('landing').style.display = 'none';
  document.getElementById('app').classList.add('active');
  UI.renderCategories();
  UI.renderFeatured();
  UI.renderDealsList();
  UI.renderNearby();
  UI.renderSaved();
  UI.renderNotifications();
  Map.build();
}

function exitApp() {
  document.getElementById('app').classList.remove('active');
  document.getElementById('landing').style.display = 'grid';
}

/* ── NAVIGATION ── */
function navigateTo(screenId) {
  if (screenId === State.currentScreen) return;
  State.prevScreen    = State.currentScreen;
  State.currentScreen = screenId;

  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');

  // Bottom nav & status bar visibility
  const isDetail = screenId === 'screen-detail';
  document.getElementById('bottomNav').style.display  = isDetail ? 'none' : 'flex';
  document.getElementById('statusBar').style.display  = isDetail ? 'none' : 'flex';

  // Active nav item highlight
  ['explore', 'nearby', 'saved', 'profile'].forEach(id => {
    const btn = document.getElementById('nav-' + id);
    if (btn) btn.classList.toggle('on', screenId === 'screen-' + id);
  });

  // Refresh screens on entry
  if (screenId === 'screen-saved')   UI.renderSaved();
  if (screenId === 'screen-profile') UI.updateProfileCounts();
}

function goBack() {
  const dest = (State.prevScreen === 'screen-detail') ? 'screen-explore' : State.prevScreen;
  navigateTo(dest);
}

/* ── SAVE / UNSAVE ── */
function toggleSave(id) {
  if (State.savedDeals.has(id)) {
    State.savedDeals.delete(id);
    UI.showToast('☆ Removed from saved');
  } else {
    State.savedDeals.add(id);
    UI.showToast('⭐ Deal saved!');
  }

  // Refresh all views that show save state
  UI.renderFeatured();
  UI.renderDealsList();
  UI.renderNearbyList();
  UI.renderSaved();
  UI.updateProfileCounts();

  // Refresh open detail
  if (State.currentScreen === 'screen-detail' && State.currentDealId === id) {
    Detail.open(id, false);
  }
}

/* ── CATEGORY FILTER ── */
function setCategory(cat) {
  State.activeCategory = cat;
  UI.renderCategories();
  UI.renderFeatured();
  UI.renderDealsList();
}

/* ── SORT (NEARBY SCREEN) ── */
function setSort(sort, btn) {
  State.activeSort = sort;
  document.querySelectorAll('.sort-pill').forEach(p => {
    p.classList.remove('on');
    p.classList.add('off');
  });
  btn.classList.remove('off');
  btn.classList.add('on');
  UI.renderNearbyList();
}

/* ── SEARCH ── */
function handleSearch(val) {
  State.searchQuery = val.trim();
  const clearBtn    = document.getElementById('clearBtn');
  const main        = document.getElementById('mainContent');
  const searchArea  = document.getElementById('searchContent');

  clearBtn.classList.toggle('visible', State.searchQuery.length > 0);

  if (!State.searchQuery) {
    main.style.display       = 'block';
    searchArea.style.display = 'none';
    return;
  }

  main.style.display       = 'none';
  searchArea.style.display = 'block';
  UI.renderSearchResults();
}

function clearSearch() {
  document.getElementById('searchInput').value = '';
  handleSearch('');
}

/* ── NOTIFICATIONS ── */
function openNotifPanel() {
  document.getElementById('notifPanel').classList.add('open');
  document.getElementById('notifOverlay').classList.add('open');
  // Auto-clear unread after 2 s
  setTimeout(() => {
    State.notifications.forEach(n => { n.unread = false; });
    UI.renderNotifications();
    UI.updateNotifBadge();
  }, 2000);
}

function closeNotifPanel() {
  document.getElementById('notifPanel').classList.remove('open');
  document.getElementById('notifOverlay').classList.remove('open');
}

function markRead(i) {
  State.notifications[i].unread = false;
  UI.renderNotifications();
  UI.updateNotifBadge();
}

/* ── REDEEM MODAL ── */
function openRedeemModal(id) {
  const deal = DEALS.find(x => x.id === id);
  if (!deal || State.redeemedDeals.has(id)) return;
  State.currentDealId = id;

  document.getElementById('redeemTitle').textContent = deal.name;
  document.getElementById('redeemBiz').textContent   = `Show at ${deal.biz}`;
  document.getElementById('redeemCode').textContent  = deal.code;
  document.getElementById('redeemConfirmBtn').textContent = '✓ Mark as Redeemed';
  document.getElementById('redeemConfirmBtn').classList.remove('redeemed');
  document.getElementById('redeemModal').classList.add('open');
}

function closeRedeemModal(e) {
  // Only close when clicking the dark overlay, not the modal itself
  if (e && e.target !== document.getElementById('redeemModal')) return;
  document.getElementById('redeemModal').classList.remove('open');
}

function confirmRedeem() {
  if (!State.currentDealId) return;
  const id   = State.currentDealId;
  const deal = DEALS.find(x => x.id === id);

  State.redeemedDeals.add(id);
  document.getElementById('redeemModal').classList.remove('open');
  UI.showToast(`✅ Redeemed! You saved R${(deal.orig - deal.final).toLocaleString()} at ${deal.biz}`);

  // Refresh detail if still open
  if (State.currentScreen === 'screen-detail') Detail.open(id, false);
  UI.renderSaved();

  // Push a new notification
  State.notifications.unshift({
    icon:   '✅',
    bg:     '#F0FFF4',
    title:  'Deal redeemed!',
    sub:    `You saved R${(deal.orig - deal.final).toLocaleString()} at ${deal.biz}`,
    time:   'Just now',
    unread: true,
  });
  UI.renderNotifications();
  UI.updateNotifBadge();
}

function shareCurrentDeal() {
  const deal = DEALS.find(x => x.id === State.currentDealId);
  if (deal) UI.showToast(`📤 Sharing "${deal.name}" — link copied!`);
}

/* ── INIT ── */
UI.updateNotifBadge();

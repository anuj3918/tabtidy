importScripts('sortkey.js');

async function sortTabs(windowId) {
  const tabs = await chrome.tabs.query({ windowId });
  const pinned = tabs.filter(t => t.pinned);
  const sortable = tabs.filter(t => !t.pinned);

  // tab.url is only populated because of the "tabs" permission in manifest.json
  sortable.sort((a, b) => compareUrls(a.url, b.url));

  const start = pinned.length;
  for (let i = 0; i < sortable.length; i++) {
    await chrome.tabs.move(sortable[i].id, { index: start + i });
  }

  return sortable.length;
}

async function showBadge(tabId, text, color) {
  await chrome.action.setBadgeBackgroundColor({ color });
  await chrome.action.setBadgeText({ text, tabId });
  setTimeout(() => chrome.action.setBadgeText({ text: '', tabId }), 2000);
}

chrome.action.onClicked.addListener(async (tab) => {
  try {
    const count = await sortTabs(tab.windowId);
    await showBadge(tab.id, '✓', '#16a34a');
  } catch (err) {
    console.error('TabTidy error:', err);
    await showBadge(tab.id, '!', '#dc2626');
  }
});

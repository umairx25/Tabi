/*
background.js
Handles functions that run in the background, including listening for hotkeys,
opening the search bar, and closing it when outside click is detected.
*/

let uiWindowId = null;
var WIDTH = 420;
var HEIGHT = 210;
var CMD_HEIGHT = 100;
var left;
var right;
var height;
const MAX_RECENT_TABS = 25;
const RENAME_MENU_ID = "rename-tab-title";
const RENAMED_TITLES_STORAGE_KEY = "renamedTabTitles";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: RENAME_MENU_ID,
      title: "Rename tab…",
      contexts: ["page"],
    });
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== RENAME_MENU_ID || tab?.id === undefined) return;

  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["tab-renamer.js"],
    });
    await chrome.tabs.sendMessage(tab.id, { type: "prompt-for-tab-title" });
  } catch (error) {
    console.error("Could not open the rename dialog in this tab.", error);
  }
});

async function rememberRecentTab(tabId) {
  if (!tabId) return;
  const { recentTabIds = [] } = await chrome.storage.local.get("recentTabIds");
  const nextIds = [tabId, ...recentTabIds.filter(id => id !== tabId)].slice(0, MAX_RECENT_TABS);
  await chrome.storage.local.set({ recentTabIds: nextIds });
}

chrome.tabs.onActivated.addListener(({ tabId }) => {
  rememberRecentTab(tabId);
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  const { recentTabIds = [] } = await chrome.storage.local.get("recentTabIds");
  await chrome.storage.local.set({
    recentTabIds: recentTabIds.filter(id => id !== tabId),
  });
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command === "open-command-bar") {
    await chrome.action.openPopup();
  }
});


// Switch to browser window when message is received from popup.js
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "get-renamed-title" && typeof msg.url === "string") {
    chrome.storage.local.get(RENAMED_TITLES_STORAGE_KEY).then((result) => {
      sendResponse({ title: result[RENAMED_TITLES_STORAGE_KEY]?.[msg.url] ?? null });
    });
    return true;
  }

  if (
    msg.type === "save-renamed-title" &&
    typeof msg.url === "string" &&
    typeof msg.title === "string"
  ) {
    chrome.storage.local.get(RENAMED_TITLES_STORAGE_KEY).then((result) => {
      const titles = result[RENAMED_TITLES_STORAGE_KEY] ?? {};
      titles[msg.url] = msg.title;
      return chrome.storage.local.set({ [RENAMED_TITLES_STORAGE_KEY]: titles });
    }).then(() => sendResponse({ ok: true }));
    return true;
  }

  if (msg.type === "TABI_CAPTURE_VISIBLE") {
    (async () => {
      try {
        const windowId = sender.tab?.windowId ?? chrome.windows.WINDOW_ID_CURRENT;
        const dataUrl = await chrome.tabs.captureVisibleTab(windowId, {
          format: "png",
        });
        sendResponse({ success: true, dataUrl });
      } catch (error) {
        sendResponse({
          success: false,
          error: error?.message || "Failed to capture visible tab",
        });
      }
    })();
    return true;
  }

  if (msg.type === "SWITCH_TAB_BY_ID" && msg.tabId) {
    (async () => {
      await chrome.tabs.update(msg.tabId, { active: true });
      if (msg.windowId) {
        await chrome.windows.update(msg.windowId, { focused: true });
      }
      sendResponse({ success: true });
    })().catch(error => {
      sendResponse({
        success: false,
        error: error?.message || "Failed to switch tab",
      });
    });
    return true;
  }

  if (msg.type === "SWITCH_TAB" && msg.title) {
    (async () => {
      const targetTitle = msg.title.trim().toLowerCase();

      // Search across browser windows
      const allWindows = await chrome.windows.getAll({ populate: true, windowTypes: ["normal"] });
      const tabs = allWindows.flatMap(w => w.tabs || []);

      // Try exact, then substring match
      const norm = t => (t.title || "").toLowerCase();
      let candidates = tabs.filter(t => norm(t) === targetTitle);
      if (!candidates.length) {
        candidates = tabs.filter(t => norm(t).includes(targetTitle));
      }

      // Pick most recent tab
      candidates.sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0));
      const target = candidates[0];

      if (target) {
        await chrome.windows.update(target.windowId, { focused: true });
        await chrome.tabs.update(target.id, { active: true });
        console.log(`Switched to tab: ${target.title}`);
        sendResponse({ success: true, tab: target });
      } else {
        console.log(`No tab found for "${msg.title}"`);
        sendResponse({ success: false });
      }
    })().catch(error => {
      sendResponse({
        success: false,
        error: error?.message || "Failed to switch tab",
      });
    });
    return true;
  }
});

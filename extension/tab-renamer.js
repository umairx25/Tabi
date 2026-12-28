(() => {
  if (globalThis.__tabTitleRenamerInstalled) return;
  globalThis.__tabTitleRenamerInstalled = true;

  const getSavedTitle = () =>
    new Promise((resolve) => {
      chrome.runtime.sendMessage(
        { type: "get-renamed-title", url: location.href },
        (response) => resolve(response?.title ?? null)
      );
    });

  let renamedTitle = null;
  let applyingTitle = false;

  const applyRenamedTitle = () => {
    if (renamedTitle && document.title !== renamedTitle) {
      applyingTitle = true;
      document.title = renamedTitle;
      applyingTitle = false;
    }
  };

  getSavedTitle().then((title) => {
    renamedTitle = title;
    applyRenamedTitle();
  });

  new MutationObserver(() => {
    if (!applyingTitle) applyRenamedTitle();
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true });

  chrome.runtime.onMessage.addListener((message) => {
    if (message.type !== "prompt-for-tab-title") return;

    const enteredTitle = window.prompt("Enter a new title for this tab:", renamedTitle ?? document.title);
    if (enteredTitle === null) return;

    const title = enteredTitle.trim();
    if (!title) return;

    renamedTitle = title;
    applyRenamedTitle();
    chrome.runtime.sendMessage({
      type: "save-renamed-title",
      url: location.href,
      title
    });
  });
})();

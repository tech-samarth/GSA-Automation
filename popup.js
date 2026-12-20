document.addEventListener("DOMContentLoaded", () => {
  const ambEmailInput = document.getElementById("ambEmail");
  const ambGidInput = document.getElementById("ambGid");
  const openUploadBtn = document.getElementById("openUploadBtn");
  const startBtn = document.getElementById("startBtn");
  const stopBtn = document.getElementById("stopBtn");
  const resetBtn = document.getElementById("resetBtn");
  const statusText = document.getElementById("statusText");
  const progressFill = document.getElementById("progressFill");
  const countText = document.getElementById("countText");
  const logBox = document.getElementById("logBox");

  function renderState(data) {
    if (data.ambEmail && ambEmailInput) ambEmailInput.value = data.ambEmail;
    if (data.ambGid && ambGidInput) ambGidInput.value = data.ambGid;

    const total = (data.rows || []).length;
    const current = data.currentIndex || 0;
    const pct = total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0;

    let stateLabel = "Idle";
    if (data.running) {
      stateLabel = "Running...";
    } else if (total > 0 && current >= total) {
      stateLabel = "Completed";
    }

    if (statusText) statusText.textContent = `Status: ${stateLabel}`;
    if (progressFill) progressFill.style.width = `${pct}%`;
    if (countText) countText.textContent = `${current} / ${total} submitted`;
    if (logBox) logBox.textContent = (data.logs || []).slice(-10).join("\n");
  }

  function loadState() {
    chrome.storage.local.get(
      ["ambEmail", "ambGid", "rows", "currentIndex", "running", "logs"],
      renderState
    );
  }

  if (openUploadBtn) {
    openUploadBtn.addEventListener("click", () => {
      chrome.tabs.create({ url: chrome.runtime.getURL("upload.html") });
    });
  }

  if (ambEmailInput) {
    ambEmailInput.addEventListener("input", () => {
      chrome.storage.local.set({ ambEmail: ambEmailInput.value.trim() });
    });
  }

  if (ambGidInput) {
    ambGidInput.addEventListener("input", () => {
      chrome.storage.local.set({ ambGid: ambGidInput.value.trim() });
    });
  }

  if (startBtn) {
    startBtn.addEventListener("click", () => {
      const ambEmail = ambEmailInput ? ambEmailInput.value.trim() : "";
      const ambGid = ambGidInput ? ambGidInput.value.trim() : "";

      if (!ambEmail || !ambGid) {
        alert("Please enter both Ambassador Email ID and GID.");
        return;
      }

      chrome.storage.local.get(["rows", "currentIndex", "logs"], (data) => {
        if (!data.rows || data.rows.length === 0) {
          alert("Please upload a valid CSV file first using Choose CSV File.");
          return;
        }
        if ((data.currentIndex || 0) >= data.rows.length) {
          alert("All rows are already submitted. Click Reset to run again.");
          return;
        }

        const logs = data.logs || [];
        logs.push("Started automation...");
        chrome.storage.local.set({ ambEmail, ambGid, running: true, logs }, () => {
          loadState();
          chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            const targetUrl = "https://producttrialsurvey.geministudentambassador.com/";
            if (tabs[0] && tabs[0].url && tabs[0].url.includes("producttrialsurvey.geministudentambassador.com")) {
              chrome.tabs.reload(tabs[0].id);
            } else {
              chrome.tabs.create({ url: targetUrl });
            }
          });
        });
      });
    });
  }

  if (stopBtn) {
    stopBtn.addEventListener("click", () => {
      chrome.storage.local.get(["logs"], (data) => {
        const logs = data.logs || [];
        logs.push("Stopped by user.");
        chrome.storage.local.set({ running: false, logs }, loadState);
      });
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      chrome.storage.local.set({ currentIndex: 0, running: false, logs: ["Progress reset."] }, loadState);
    });
  }

  chrome.storage.onChanged.addListener(() => loadState());
  loadState();
});

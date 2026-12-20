const FORM_URL = "https://producttrialsurvey.geministudentambassador.com/";

// Exact element IDs & aria-labels from the Tally form
const IDS = {
  fullName: "a98289d5-1462-470f-bacf-f60d7341a114",
  gmailId: "4f015976-9649-4c14-8014-9029de2daf50",
  ambGid: "765cc540-9a52-4520-89c8-f0f29529fae3",
  ambEmail: "9789073e-49b9-4107-9257-06b97aa9d407",
  mostUsedTool: "choice_ff4de684-dffc-4a2c-a98d-9f79e5723231", // Google Gemini
  frequency: "choice_bad87305-9663-4cee-ba5d-953c861abbec",    // Multiple times a day
  confidence: "number_1b2b03d9-8854-4947-a9a1-0e2f4ea3e71b_9"  // 9
};

const MATRIX_SELECTIONS = [
  "AI Mode, Somewhat positive",
  "Gemini, Very positive",
  "Claude, Somewhat negative",
  "Copilot, Somewhat positive",
  "Meta AI, Very positive",
  "ChatGPT, Very negative",
  "Perplexity, Don't know / have not used"
];

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// React-safe input setter
function setReactInputValue(el, value) {
  if (!el) return;
  const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  nativeSetter.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

function addLog(msg) {
  chrome.storage.local.get(["logs"], (data) => {
    const logs = data.logs || [];
    logs.push(`[${new Date().toLocaleTimeString()}] ${msg}`);
    chrome.storage.local.set({ logs });
  });
}

async function runAutomation() {
  const data = await chrome.storage.local.get(["ambEmail", "ambGid", "rows", "currentIndex", "running"]);
  if (!data.running) return;

  const rows = data.rows || [];
  const idx = data.currentIndex || 0;

  // Check if we are on the Tally Thank-You page after a submit
  const formEl = document.querySelector("form");
  if (!formEl) {
    if (idx < rows.length) {
      await sleep(1500);
      window.location.href = FORM_URL;
    } else {
      chrome.storage.local.set({ running: false });
    }
    return;
  }

  if (idx >= rows.length) {
    addLog("All submissions complete.");
    chrome.storage.local.set({ running: false });
    return;
  }

  const row = rows[idx];
  addLog(`Filling ${idx + 1}/${rows.length}: ${row.name}`);

  // Wait for inputs to hydrate
  let nameInput = null;
  for (let i = 0; i < 20; i++) {
    nameInput = document.getElementById(IDS.fullName);
    if (nameInput) break;
    await sleep(250);
  }
  if (!nameInput) {
    addLog("Form inputs not found.");
    return;
  }

  // 1. Fill text & email inputs
  setReactInputValue(nameInput, row.name);
  setReactInputValue(document.getElementById(IDS.gmailId), row.email);
  setReactInputValue(document.getElementById(IDS.ambGid), data.ambGid);
  setReactInputValue(document.getElementById(IDS.ambEmail), data.ambEmail);

  await sleep(200);

  // 2. Select radio / linear scale constants
  const mostUsed = document.getElementById(IDS.mostUsedTool);
  if (mostUsed) mostUsed.click();

  const freq = document.getElementById(IDS.frequency);
  if (freq) freq.click();

  const conf = document.getElementById(IDS.confidence);
  if (conf) conf.click();

  await sleep(200);

  // 3. Select perception matrix constants
  for (const label of MATRIX_SELECTIONS) {
    const radio = document.querySelector(`input[aria-label="${label}"]`);
    if (radio) radio.click();
  }

  await sleep(400);

  // 4. Increment index BEFORE submitting so reload moves to next row
  await chrome.storage.local.set({ currentIndex: idx + 1 });
  addLog(`Submitted ${idx + 1}/${rows.length}: ${row.email}`);

  const submitBtn = document.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.click();
    // Fallback reload if Tally stays on thank-you view without navigating
    await sleep(3000);
    if (idx + 1 < rows.length) {
      window.location.href = FORM_URL;
    } else {
      addLog("Finished all rows.");
      chrome.storage.local.set({ running: false });
    }
  }
}

runAutomation();

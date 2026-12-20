# Ambassador Survey Autofill (Chrome Extension)

A Manifest V3 Chrome extension for automating submissions on
<https://producttrialsurvey.geministudentambassador.com/> using a CSV of
participants, a saved Ambassador Email ID and GID, constant survey
answers, and local progress tracking.

## Project Structure

``` text
tally-autofill/
├── manifest.json
├── popup.html
├── popup.js
├── upload.html
├── upload.js
├── content.js
└── README.md
```

## Installation (Load Unpacked)

1.  Place all extension files in a single folder (for example,
    `tally-autofill`).
2.  Open Chrome and go to `chrome://extensions`.
3.  Enable **Developer mode** (top-right toggle).
4.  Click **Load unpacked** and select the `tally-autofill` folder.
5.  Pin **Ambassador Survey Autofill** from the extensions toolbar for
    quick access.

## CSV Format

Prepare a `.csv` file with headers containing at least `name` and
`email` (the `number` column is supported in the header format):

``` csv
name,email,number
Aarav Sharma,aarav.sharma@gmail.com,9876543210
Priya Verma,priya.verma@gmail.com,9876543211
```

-   Rows missing either `name` or `email` are skipped during parsing.
-   Quoted values are trimmed automatically.

## How to Use

1.  Click the extension icon to open the popup.
2.  Enter your **Ambassador Email ID** and **Ambassador GID** (saved
    automatically in `chrome.storage.local`).
3.  Click **Choose CSV File** to open `upload.html` in a normal browser
    tab.
    -   A dedicated tab is used instead of a file picker inside the
        popup so closing/focus-switching the popup does not abort
        `FileReader`.
4.  Select your `.csv` file, wait for the confirmation message
    (`Uploaded N rows...`), and close the upload tab.
5.  Reopen the popup, verify `0 / N submitted`, and click **Start**.
6.  The extension opens or reloads the survey page, fills each row,
    selects the constant answers, submits, increments `currentIndex`,
    and logs progress.
7.  Use **Stop** to pause automation or **Reset** to set progress back
    to `0`.

## Constant Answers Configured in `content.js`

-   **Most used AI tool:** Google Gemini
-   **Frequency:** Multiple times a day
-   **Confidence scale:** `9`
-   **Perception matrix:**
    -   AI Mode: Somewhat positive
    -   Gemini: Very positive
    -   Claude: Somewhat negative
    -   Copilot: Somewhat positive
    -   Meta AI: Very positive
    -   ChatGPT: Very negative
    -   Perplexity: Don't know / have not used

To change any of these values, update `IDS` or `MATRIX_SELECTIONS` in
`content.js` and reload the extension on `chrome://extensions`.

## Troubleshooting

-   **`Uncaught TypeError: Cannot read properties of null (reading 'addEventListener')`
    in `popup.js`:** Ensure `popup.html` has
    `<button type="button" id="openUploadBtn">` (not
    `<input type="file" id="csvFile">`) and that `popup.js` runs after
    `DOMContentLoaded`.
-   **Progress stops or skips a row:** Tally forms hydrate
    asynchronously; if network latency is high, increase the `sleep()`
    delays in `content.js`.
-   **Buy Me a Pizza button:** Styled as a CSP-safe link in `popup.html`
    because Manifest V3 popups block external third-party button
    scripts.

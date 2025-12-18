type ExtractResponse = {
    slug: string,
    code: string,
    language: string
}

function extractSlug(): string {
    const parts = window.location.pathname.split("/");
    return parts[2] || "";
}

function getCode(): string {
    const w = window as any;
    if(!w.monaco || !w.monaco.editor) {
        throw new Error("Monaco Editor not found");
    }
    const models = w.monaco.editor.getModels();
  if (!models || models.length === 0) {
    throw new Error("No Monaco models found");
  }
  return models[0].getValue();
}

function getSelectedLanguage(): string {
  // LeetCode language selector button
  const langButton = document.querySelector(
    '[data-cy="lang-select"]'
  ) as HTMLElement | null;

  if (!langButton) {
    throw new Error("Language selector not found");
  }

  return langButton.innerText.trim().toLowerCase();
}

function extractResponse() : ExtractResponse {
    const slug = extractSlug();
    const code = getCode();
    const language = getSelectedLanguage();

    
  if (!slug || !code || !language) {
    throw new Error("Incomplete extraction");
  }
  return { slug, code, language };

}


chrome.runtime.onMessage.addListener((message, _, sendResponse) => {
  if (message?.type === "EXTRACT_CODE") {
    try {
      const data = extractResponse();
      sendResponse({ success: true, data });
    } catch (err: any) {
      sendResponse({
        success: false,
        error: err.message || "Extraction failed"
      });
    }
  }

  return true; // allow async response
});


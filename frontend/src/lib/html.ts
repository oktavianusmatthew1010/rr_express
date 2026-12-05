export const htmlToPlainText = (html: string) => {
  if (!html) return "";

  if (typeof window === "undefined") {
    return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }

  const container = window.document.createElement("div");
  container.innerHTML = html;
  return (container.textContent || container.innerText || "")
    .replace(/\s+/g, " ")
    .trim();
};

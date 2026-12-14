import { extractText, getDocumentProxy } from "unpdf";
import { httpError } from "../../utils/httpError.js";

export async function extractPdfPages(buffer, { maxPages }) {
  let pdf;

  try {
    pdf = await getDocumentProxy(new Uint8Array(buffer));
  } catch {
    throw httpError(400, "This PDF could not be read. It may be damaged or password protected.");
  }

  try {
    if (pdf.numPages > maxPages) {
      throw httpError(413, `This PDF has too many pages (maximum ${maxPages}).`);
    }

    const { text } = await extractText(pdf, { mergePages: false });

    return text.map((pageText, index) => ({
      page: index + 1,
      text: pageText.replace(/\s+/g, " ").trim(),
    }));
  } finally {
    await pdf.destroy?.();
  }
}
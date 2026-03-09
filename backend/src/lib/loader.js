import { Document } from "@langchain/core/documents";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");

export const loadDocument = async (fileName, buffer) => {
  const name = fileName.toLowerCase();

  if (name.endsWith(".pdf")) {
    const parsed = await pdfParse(buffer);
    return [
      new Document({
        pageContent: parsed.text,
        metadata: { source: fileName },
      }),
    ];
  }

  if (name.endsWith(".docx")) {
    const result = await mammoth.extractRawText({ buffer });
    return [
      new Document({
        pageContent: result.value,
        metadata: { source: fileName },
      }),
    ];
  }

  if (name.endsWith(".txt")) {
    const text = buffer.toString("utf-8");
    return [
      new Document({
        pageContent: text,
        metadata: { source: fileName },
      }),
    ];
  }

  throw new Error(
    "Unsupported file type. Please upload PDF, DOCX, or TXT."
  );
};

/**
 * Zero-dependency Pure-JS PDF 1.4 Generator for A4 Surat Pernyataan and its annex.
 * Generates a valid binary .pdf file directly in the browser (works 100% offline).
 */
(function (global) {
  "use strict";

  const PAGE_WIDTH = 595.28; // A4 width in pt
  const PAGE_HEIGHT = 841.89; // A4 height in pt
  const MARGIN_X = 56;
  const MARGIN_TOP = 64;
  const MARGIN_BOTTOM = 60;
  const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;

  function sanitizePdfText(str) {
    return String(str || "")
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2013\u2014]/g, "-")
      .replace(/\u2022/g, "*")
      .replace(/[^\x20-\x7E\xA0-\xFF]/g, " ");
  }

  function escapePdfString(str) {
    return sanitizePdfText(str)
      .replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(")
      .replace(/\)/g, "\\)");
  }

  // Approximate character width for Times-Roman / Times-Bold in pt
  function estimateTextWidth(text, fontSize, isBold) {
    const factor = isBold ? 0.52 : 0.47;
    return text.length * fontSize * factor;
  }

  function wrapText(text, maxWidth, fontSize, isBold) {
    const paragraphs = String(text || "").split(/\r?\n/);
    const lines = [];

    for (const para of paragraphs) {
      const trimmed = para.trim();
      if (!trimmed) {
        lines.push("");
        continue;
      }

      const words = trimmed.split(/\s+/);
      let currentLine = "";

      for (const word of words) {
        const testLine = currentLine ? `${currentLine} ${word}` : word;
        if (estimateTextWidth(testLine, fontSize, isBold) <= maxWidth) {
          currentLine = testLine;
        } else {
          if (currentLine) {
            lines.push(currentLine);
          }
          currentLine = word;
        }
      }
      if (currentLine) {
        lines.push(currentLine);
      }
    }
    return lines;
  }

  function buildSuratPdfBytes(data) {
    const pages = [];
    let ops = [];
    let y = PAGE_HEIGHT - MARGIN_TOP;

    function newPage() {
      if (ops.length > 0) {
        pages.push(ops.join("\n"));
      }
      ops = [];
      y = PAGE_HEIGHT - MARGIN_TOP;
    }

    function ensureSpace(neededHeight) {
      if (y - neededHeight < MARGIN_BOTTOM) {
        newPage();
      }
    }

    function drawText(text, x, yPos, fontRef, fontSize) {
      const escaped = escapePdfString(text);
      ops.push(`BT /${fontRef} ${fontSize} Tf 1 0 0 1 ${x.toFixed(2)} ${yPos.toFixed(2)} Tm (${escaped}) Tj ET`);
    }

    function drawCenteredText(text, yPos, fontRef, fontSize, isBold) {
      const clean = sanitizePdfText(text);
      const w = estimateTextWidth(clean, fontSize, isBold);
      const x = Math.max(MARGIN_X, (PAGE_WIDTH - w) / 2);
      drawText(clean, x, yPos, fontRef, fontSize);
    }

    function drawParagraph(text, fontSize = 11, x = MARGIN_X, width = CONTENT_WIDTH, fontRef = "F1") {
      const lines = wrapText(text, width, fontSize, fontRef === "F2");
      for (const line of lines) {
        ensureSpace(15);
        drawText(line, x, y, fontRef, fontSize);
        y -= 15;
      }
      y -= 4;
    }

    function drawIdentityRow(label, value) {
      drawText(label, MARGIN_X + 12, y, "F1", 11);
      drawText(":", MARGIN_X + 92, y, "F1", 11);
      const lines = wrapText(value, CONTENT_WIDTH - 120, 11, false);
      lines.forEach((line, index) => {
        drawText(line, MARGIN_X + 108, y - index * 15, "F1", 11);
      });
      y -= Math.max(15, lines.length * 15) + 2;
    }

    function drawCenteredInColumn(text, x, width, yPos, fontRef = "F1", fontSize = 10.5, isBold = false) {
      const clean = sanitizePdfText(text);
      const textWidth = estimateTextWidth(clean, fontSize, isBold);
      drawText(clean, x + Math.max(0, (width - textWidth) / 2), yPos, fontRef, fontSize);
    }

    function drawLine(x1, y1, x2, y2, width) {
      ops.push(`${width.toFixed(2)} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
    }

    const desa = data.desa || "-";
    const kecamatan = data.kecamatan || "-";
    const statements = [
      "Nama-nama sebagaimana tercantum dalam lampiran adalah benar berusia 18 (delapan belas) tahun sampai dengan 65 (enam puluh lima) tahun.",
      `Nama-nama sebagaimana tercantum dalam lampiran adalah benar warga Desa ${desa} Kecamatan ${kecamatan} Kabupaten Kebumen.`,
      "Nama-nama sebagaimana tercantum dalam lampiran adalah benar sebagai pekerja rentan, selanjutnya diusulkan untuk mendapatkan bantuan iuran perlindungan jaminan sosial ketenagakerjaan ke Pemerintah Kabupaten Kebumen."
    ];

    drawCenteredText("PEMERINTAH KABUPATEN KEBUMEN", y, "F2", 14, true);
    y -= 18;
    drawCenteredText(`KECAMATAN ${kecamatan.toLocaleUpperCase("id-ID")}`, y, "F2", 12, true);
    y -= 16;
    drawCenteredText(`DESA ${desa.toLocaleUpperCase("id-ID")}`, y, "F2", 12, true);
    y -= 8;
    drawLine(MARGIN_X, y, PAGE_WIDTH - MARGIN_X, y, 1.5);
    y -= 22;

    drawCenteredText("SURAT PERNYATAAN", y, "F2", 14, true);
    y -= 18;
    drawCenteredText("Nomor : ____________________", y, "F1", 10.5, false);
    y -= 26;

    drawParagraph("Yang bertanda tangan di bawah ini :", 11);
    drawIdentityRow("Nama", data.namaKepalaDesa || "-");
    drawIdentityRow("Alamat", `Desa ${desa} Kecamatan ${kecamatan}`);
    drawIdentityRow("Jabatan", `Kepala Desa ${desa} Kecamatan ${kecamatan}`);
    y -= 6;

    drawParagraph("Dengan ini menyatakan bahwa :", 11);
    statements.forEach((statement, index) => {
      drawParagraph(`${index + 1}. ${statement}`, 10.5, MARGIN_X + 10, CONTENT_WIDTH - 10);
    });
    y -= 2;
    drawParagraph("Demikian surat pernyataan ini dibuat dengan sesungguhnya, untuk dipergunakan sebagaimana mestinya.", 10.5);

    const dateLine = `${desa}, ${data.tempatTanggal ? data.tempatTanggal.split(", ").slice(-1)[0] : ""}`;
    const dateWidth = estimateTextWidth(dateLine, 10.5, false);
    y -= 10;
    drawText(dateLine, PAGE_WIDTH - MARGIN_X - dateWidth, y, "F1", 10.5);
    y -= 26;

    const signatureGap = 24;
    const signatureWidth = (CONTENT_WIDTH - signatureGap) / 2;
    const rightSignatureX = MARGIN_X + signatureWidth + signatureGap;
    drawCenteredInColumn("Mengetahui,", MARGIN_X, signatureWidth, y, "F1", 10.5);
    drawCenteredInColumn("Yang menyatakan,", rightSignatureX, signatureWidth, y, "F1", 10.5);
    y -= 15;
    drawCenteredInColumn(`Camat ${kecamatan}`, MARGIN_X, signatureWidth, y, "F1", 10.5);
    drawCenteredInColumn(`Kepala Desa ${desa}`, rightSignatureX, signatureWidth, y, "F1", 10.5);
    y -= 60;
    drawLine(MARGIN_X + 10, y, MARGIN_X + signatureWidth - 10, y, 0.6);
    drawLine(rightSignatureX + 10, y, rightSignatureX + signatureWidth - 10, y, 0.6);
    y -= 14;
    drawCenteredInColumn(data.namaCamat || "-", MARGIN_X, signatureWidth, y, "F2", 10.5, true);
    drawCenteredInColumn(data.namaKepalaDesa || "-", rightSignatureX, signatureWidth, y, "F2", 10.5, true);
    y -= 14;
    drawCenteredInColumn("NIP. ____________________", MARGIN_X, signatureWidth, y, "F1", 9);

    const columnWidths = [28, 82, 94, 132, 58, 89];
    const annexHeaders = ["No", "NIK", "Nama", "Alamat", "RT / RW", "Pekerjaan"];

    function drawAnnexRow(values, isHeader = false) {
      const fontSize = isHeader ? 8 : 8.2;
      const lineHeight = 10;
      const wrapped = values.map((value, index) =>
        wrapText(String(value ?? ""), columnWidths[index] - 8, fontSize, isHeader)
      );
      const rowHeight = Math.max(23, Math.max(...wrapped.map((lines) => lines.length)) * lineHeight + 8);

      if (!isHeader && y - rowHeight < MARGIN_BOTTOM) {
        startAnnexPage();
      }

      const top = y;
      const bottom = top - rowHeight;
      let x = MARGIN_X;
      drawLine(MARGIN_X, top, PAGE_WIDTH - MARGIN_X, top, 0.5);
      for (let col = 0; col < columnWidths.length; col++) {
        drawLine(x, top, x, bottom, 0.5);
        for (let line = 0; line < wrapped[col].length; line++) {
          drawText(wrapped[col][line], x + 4, top - 13 - line * lineHeight, isHeader ? "F2" : "F1", fontSize);
        }
        x += columnWidths[col];
      }
      drawLine(PAGE_WIDTH - MARGIN_X, top, PAGE_WIDTH - MARGIN_X, bottom, 0.5);
      drawLine(MARGIN_X, bottom, PAGE_WIDTH - MARGIN_X, bottom, 0.5);
      y = bottom;
    }

    function drawAnnexPageHeading() {
      drawCenteredText("LAMPIRAN SURAT PERNYATAAN", y, "F2", 12, true);
      y -= 16;
      drawCenteredText(`DESA ${desa.toLocaleUpperCase("id-ID")} — KECAMATAN ${kecamatan.toLocaleUpperCase("id-ID")}`, y, "F1", 9.5, false);
      y -= 22;
      drawAnnexRow(annexHeaders, true);
    }

    function startAnnexPage() {
      if (ops.length > 0) pages.push(ops.join("\n"));
      ops = [];
      y = PAGE_HEIGHT - MARGIN_TOP;
      drawAnnexPageHeading();
    }

    startAnnexPage();
    const annexEntries = Array.isArray(data.entries) ? data.entries : [];
    if (annexEntries.length === 0) {
      drawAnnexRow(["", "", "Tidak ada data untuk dilampirkan.", "", "", ""]);
    } else {
      annexEntries.forEach((entry, index) => {
        const jobs = Array.isArray(entry.pekerjaan) ? entry.pekerjaan.filter(Boolean).join(", ") : entry.pekerjaan || "-";
        drawAnnexRow([
          index + 1,
          entry.nik || "-",
          entry.nama || "-",
          entry.alamat || "-",
          `RT ${entry.rt || "-"} / RW ${entry.rw || "-"}`,
          jobs
        ]);
      });
    }

    pages.push(ops.join("\n"));

    // Assemble PDF objects
    // 1: Catalog, 2: Pages, 3: Font Times-Roman, 4: Font Times-Bold
    // Then pairs of (Page object, Content stream object)
    const objects = [];
    const pageObjIds = [];

    objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
    objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>";
    objects[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>";

    let nextId = 5;
    for (const pageStream of pages) {
      const pageId = nextId++;
      const contentId = nextId++;
      pageObjIds.push(`${pageId} 0 R`);

      const streamBytes = new TextEncoder().encode(pageStream).length;
      objects[pageId] =
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] ` +
        `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`;
      objects[contentId] = `<< /Length ${streamBytes} >>\nstream\n${pageStream}\nendstream`;
    }

    objects[2] = `<< /Type /Pages /Kids [${pageObjIds.join(" ")}] /Count ${pageObjIds.length} >>`;

    const encoder = new TextEncoder();
    const chunks = [];
    const offsets = [0];
    let currentByteOffset = 0;

    function pushStr(s) {
      const bytes = encoder.encode(s);
      chunks.push(bytes);
      currentByteOffset += bytes.length;
    }

    pushStr("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");

    const totalObjs = nextId - 1;
    for (let id = 1; id <= totalObjs; id++) {
      offsets[id] = currentByteOffset;
      pushStr(`${id} 0 obj\n${objects[id]}\nendobj\n`);
    }

    const xrefOffset = currentByteOffset;
    pushStr(`xref\n0 ${totalObjs + 1}\n`);
    pushStr("0000000000 65535 f \n");
    for (let id = 1; id <= totalObjs; id++) {
      const off = String(offsets[id]).padStart(10, "0");
      pushStr(`${off} 00000 n \n`);
    }

    pushStr(
      `trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
    );

    const totalLen = chunks.reduce((acc, c) => acc + c.length, 0);
    const result = new Uint8Array(totalLen);
    let pos = 0;
    for (const chunk of chunks) {
      result.set(chunk, pos);
      pos += chunk.length;
    }
    return result;
  }

  function downloadSuratPdf(data, filename) {
    const bytes = buildSuratPdfBytes(data);
    const blob = new Blob([bytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename || "Surat_Pernyataan.pdf";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const api = {
    buildSuratPdfBytes,
    downloadSuratPdf
  };

  global.SuratPdfGenerator = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);

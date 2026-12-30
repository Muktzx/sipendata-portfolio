(function (global) {
  "use strict";

  const DOCX_MIME_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  const TEMPLATE_URL = "surat-pernyataan-template.docx";
  const CRC_TABLE = new Uint32Array(256);

  for (let i = 0; i < CRC_TABLE.length; i++) {
    let value = i;
    for (let bit = 0; bit < 8; bit++) {
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    }
    CRC_TABLE[i] = value >>> 0;
  }

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (const byte of bytes) {
      crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function decodeUtf8(bytes) {
    return new TextDecoder("utf-8").decode(bytes);
  }

  function encodeUtf8(text) {
    return new TextEncoder().encode(text);
  }

  async function inflateRaw(bytes) {
    if (typeof require === "function") {
      const zlib = require("zlib");
      return new Uint8Array(zlib.inflateRawSync(bytes));
    }
    if (typeof DecompressionStream !== "function") {
      throw new Error("Browser ini tidak mendukung pembacaan arsip DOCX.");
    }
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  async function readZipEntries(archive) {
    const bytes = archive instanceof Uint8Array ? archive : new Uint8Array(archive);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const minimumEocdOffset = Math.max(0, bytes.length - 65557);
    let eocdOffset = -1;

    for (let offset = bytes.length - 22; offset >= minimumEocdOffset; offset--) {
      if (view.getUint32(offset, true) === 0x06054b50) {
        eocdOffset = offset;
        break;
      }
    }
    if (eocdOffset < 0) throw new Error("Template DOCX tidak memiliki arsip ZIP yang valid.");

    const entryCount = view.getUint16(eocdOffset + 10, true);
    let offset = view.getUint32(eocdOffset + 16, true);
    const entries = [];

    for (let i = 0; i < entryCount; i++) {
      if (view.getUint32(offset, true) !== 0x02014b50) {
        throw new Error("Struktur arsip template DOCX tidak valid.");
      }

      const flags = view.getUint16(offset + 8, true);
      const method = view.getUint16(offset + 10, true);
      const modifiedTime = view.getUint16(offset + 12, true);
      const modifiedDate = view.getUint16(offset + 14, true);
      const compressedSize = view.getUint32(offset + 20, true);
      const fileNameLength = view.getUint16(offset + 28, true);
      const extraLength = view.getUint16(offset + 30, true);
      const commentLength = view.getUint16(offset + 32, true);
      const localHeaderOffset = view.getUint32(offset + 42, true);
      const fileNameBytes = bytes.subarray(offset + 46, offset + 46 + fileNameLength);
      const fileName = decodeUtf8(fileNameBytes);

      if (flags & 1) throw new Error("Template DOCX terenkripsi dan tidak dapat diedit.");
      if (view.getUint32(localHeaderOffset, true) !== 0x04034b50) {
        throw new Error(`Header file ${fileName} pada template DOCX tidak valid.`);
      }

      const localNameLength = view.getUint16(localHeaderOffset + 26, true);
      const localExtraLength = view.getUint16(localHeaderOffset + 28, true);
      const dataOffset = localHeaderOffset + 30 + localNameLength + localExtraLength;
      const compressedData = bytes.subarray(dataOffset, dataOffset + compressedSize);
      let content;

      if (method === 0) content = new Uint8Array(compressedData);
      else if (method === 8) content = await inflateRaw(compressedData);
      else throw new Error(`Metode kompresi ${method} pada template DOCX tidak didukung.`);

      entries.push({
        name: fileName,
        content,
        modifiedTime,
        modifiedDate
      });
      offset += 46 + fileNameLength + extraLength + commentLength;
    }
    return entries;
  }

  function writeUint16(view, offset, value) {
    view.setUint16(offset, value, true);
  }

  function writeUint32(view, offset, value) {
    view.setUint32(offset, value, true);
  }

  function buildZip(entries) {
    const encoder = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let localOffset = 0;
    let centralSize = 0;

    for (const entry of entries) {
      const name = encoder.encode(entry.name);
      const content = entry.content instanceof Uint8Array ? entry.content : new Uint8Array(entry.content);
      if (content.length > 0xffffffff || localOffset > 0xffffffff) {
        throw new Error("Ukuran template DOCX melebihi batas format ZIP standar.");
      }
      const checksum = crc32(content);
      const localHeader = new Uint8Array(30 + name.length);
      const localView = new DataView(localHeader.buffer);
      writeUint32(localView, 0, 0x04034b50);
      writeUint16(localView, 4, 20);
      writeUint16(localView, 6, 0x0800);
      writeUint16(localView, 8, 0);
      writeUint16(localView, 10, entry.modifiedTime || 0);
      writeUint16(localView, 12, entry.modifiedDate || 0);
      writeUint32(localView, 14, checksum);
      writeUint32(localView, 18, content.length);
      writeUint32(localView, 22, content.length);
      writeUint16(localView, 26, name.length);
      writeUint16(localView, 28, 0);
      localHeader.set(name, 30);
      localParts.push(localHeader, content);

      const centralHeader = new Uint8Array(46 + name.length);
      const centralView = new DataView(centralHeader.buffer);
      writeUint32(centralView, 0, 0x02014b50);
      writeUint16(centralView, 4, 20);
      writeUint16(centralView, 6, 20);
      writeUint16(centralView, 8, 0x0800);
      writeUint16(centralView, 10, 0);
      writeUint16(centralView, 12, entry.modifiedTime || 0);
      writeUint16(centralView, 14, entry.modifiedDate || 0);
      writeUint32(centralView, 16, checksum);
      writeUint32(centralView, 20, content.length);
      writeUint32(centralView, 24, content.length);
      writeUint16(centralView, 28, name.length);
      writeUint16(centralView, 30, 0);
      writeUint16(centralView, 32, 0);
      writeUint16(centralView, 34, 0);
      writeUint16(centralView, 36, 0);
      writeUint32(centralView, 38, 0);
      writeUint32(centralView, 42, localOffset);
      centralHeader.set(name, 46);
      centralParts.push(centralHeader);
      localOffset += localHeader.length + content.length;
      centralSize += centralHeader.length;
    }

    if (entries.length > 0xffff || centralSize > 0xffffffff) {
      throw new Error("Jumlah file template DOCX melebihi batas format ZIP standar.");
    }
    const endRecord = new Uint8Array(22);
    const endView = new DataView(endRecord.buffer);
    writeUint32(endView, 0, 0x06054b50);
    writeUint16(endView, 4, 0);
    writeUint16(endView, 6, 0);
    writeUint16(endView, 8, entries.length);
    writeUint16(endView, 10, entries.length);
    writeUint32(endView, 12, centralSize);
    writeUint32(endView, 16, localOffset);
    writeUint16(endView, 20, 0);

    const parts = localParts.concat(centralParts, endRecord);
    const totalLength = parts.reduce((total, part) => total + part.length, 0);
    const result = new Uint8Array(totalLength);
    let position = 0;
    for (const part of parts) {
      result.set(part, position);
      position += part.length;
    }
    return result;
  }

  function escapeXml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  async function buildSuratDocxBytes(templateBytes, data) {
    const entries = await readZipEntries(templateBytes);
    const document = entries.find((entry) => entry.name === "word/document.xml");
    if (!document) throw new Error("Template DOCX tidak memiliki isi surat.");

    const replacements = {
      "[NAMA KECAMATAN]": data.kecamatan,
      "[NAMA DESA]": data.desa,
      "[Alamat Kantor Desa]": data.alamatKantor,
      "[Nomor Telepon]": data.telepon,
      "[Alamat Email]": data.email,
      "[Kode Pos]": data.kodePos,
      "[Nomor Surat]": data.nomor,
      "[Nama Kepala Desa]": data.namaKepalaDesa,
      "[Nama Desa]": data.desa,
      "[Nama Kecamatan]": data.kecamatan,
      "[Tempat]": data.tempat,
      "[Tanggal Bulan Tahun]": data.tanggal,
      "[Nama Camat]": data.namaCamat,
      "[NIP Camat]": data.nipCamat
    };

    let xml = decodeUtf8(document.content);
    for (const [placeholder, value] of Object.entries(replacements)) {
      xml = xml.split(placeholder).join(escapeXml(value));
    }
    document.content = encodeUtf8(xml);
    return buildZip(entries);
  }

  async function downloadSuratDocx(data, filename) {
    let response;
    try {
      response = await fetch(TEMPLATE_URL);
    } catch (error) {
      throw new Error("Template Word tidak dapat dimuat. Jalankan aplikasi melalui server lokal (node server.js).", {
        cause: error
      });
    }
    if (!response.ok) {
      throw new Error("Template Word tidak dapat dimuat. Jalankan aplikasi melalui server lokal (node server.js).");
    }
    const bytes = await buildSuratDocxBytes(await response.arrayBuffer(), data);
    const blob = new Blob([bytes], { type: DOCX_MIME_TYPE });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename || "Surat_Pernyataan.docx";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const api = { buildSuratDocxBytes, downloadSuratDocx };
  global.SuratDocxGenerator = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);

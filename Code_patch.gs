/**
 * TAMBAHAN UNTUK GOOGLE APPS SCRIPT (Code.gs)
 * Anggaran Hasil 2027 - FPMSB Wilayah Terengganu
 *
 * Masalah semasa:
 *   Pautan /exec menghantar header "X-Frame-Options: SAMEORIGIN",
 *   menyebabkan browser menyekat paparan dashboard di dalam <iframe> PWA.
 *
 * Penyelesaian:
 *   Gantikan atau kemas kini fungsi doGet(e) sedia ada dengan menambah baris
 *   .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
 *   dan meta tag viewport untuk skrin telefon.
 */

function doGet(e) {
  // Tukar 'Index' kepada nama fail HTML asal anda jika berbeza
  var output = HtmlService.createHtmlOutputFromFile('Index');

  return output
    .setTitle('Anggaran Hasil 2027 - FPMSB Wilayah Terengganu')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/*
 * Jika anda menggunakan HtmlService.createTemplateFromFile('Index').evaluate(),
 * gunakan contoh ini:
 *
 * function doGet(e) {
 *   return HtmlService.createTemplateFromFile('Index')
 *     .evaluate()
 *     .setTitle('Anggaran Hasil 2027 - FPMSB Wilayah Terengganu')
 *     .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
 *     .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
 * }
 */

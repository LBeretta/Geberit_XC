const { PDFDocument, StandardFonts, rgb } = PDFLib;

let templateConfig;
let latestUrl;

const form = document.getElementById('pdfForm');
const previewBtn = document.getElementById('previewBtn');
const resultPanel = document.getElementById('resultPanel');
const pdfPreview = document.getElementById('pdfPreview');
const downloadLink = document.getElementById('downloadLink');

async function loadConfig() {
  const res = await fetch('template.json');
  templateConfig = await res.json();
}

function hexToRgb01(hex) {
  const value = hex.replace('#', '');
  const bigint = parseInt(value, 16);
  return rgb(((bigint >> 16) & 255) / 255, ((bigint >> 8) & 255) / 255, (bigint & 255) / 255);
}

function getValue(name) {
  return String(new FormData(form).get(name) || '').trim();
}

function buildAgendaText(index) {
  const time = getValue(`orario${index}`);
  const activity = getValue(`att${index}`);
  if (time && activity) return `${time} - ${activity}`;
  return time || activity;
}

function drawAlignedText(page, text, box, font, color) {
  if (!text) return;
  const size = box.fontSize || 14;
  let printable = text;
  let textWidth = font.widthOfTextAtSize(printable, size);
  while (textWidth > box.width && printable.length > 3) {
    printable = printable.slice(0, -2).trim() + '...';
    textWidth = font.widthOfTextAtSize(printable, size);
  }

  let x = box.x;
  if (box.align === 'right') x = box.x + box.width - textWidth;
  if (box.align === 'center') x = box.x + (box.width - textWidth) / 2;

  page.drawText(printable, {
    x,
    y: box.y,
    size,
    font,
    color,
    maxWidth: box.width
  });
}

async function embedImageIfPresent(pdfDoc, page) {
  const input = document.getElementById('foto_cliente');
  const file = input.files && input.files[0];
  if (!file) return;

  const bytes = await file.arrayBuffer();
  const image = file.type === 'image/png' ? await pdfDoc.embedPng(bytes) : await pdfDoc.embedJpg(bytes);
  const box = templateConfig.fields.foto_cliente;
  page.drawImage(image, { x: box.x, y: box.y, width: box.width, height: box.height });
}

async function generatePdf() {
  if (!templateConfig) await loadConfig();
  const templateBytes = await fetch(templateConfig.template).then(r => r.arrayBuffer());
  const pdfDoc = await PDFDocument.load(templateBytes);
  const page = pdfDoc.getPages()[0];
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const white = hexToRgb01(templateConfig.styles.textColor);

  drawAlignedText(page, getValue('data1'), templateConfig.fields.data1, boldFont, white);
  drawAlignedText(page, getValue('luogo1'), templateConfig.fields.luogo1, font, white);
  for (let i = 1; i <= 5; i += 1) {
    drawAlignedText(page, buildAgendaText(i), templateConfig.drawFields[`orario${i}_att${i}`], font, white);
  }
  drawAlignedText(page, getValue('data2'), templateConfig.fields.data2, boldFont, white);
  await embedImageIfPresent(pdfDoc, page);

  return await pdfDoc.save();
}

function showPdf(bytes, downloadImmediately = false) {
  if (latestUrl) URL.revokeObjectURL(latestUrl);
  const blob = new Blob([bytes], { type: 'application/pdf' });
  latestUrl = URL.createObjectURL(blob);
  pdfPreview.src = latestUrl;
  downloadLink.href = latestUrl;
  resultPanel.hidden = false;
  resultPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  if (downloadImmediately) downloadLink.click();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  try {
    showPdf(await generatePdf(), true);
  } catch (error) {
    alert(`Errore durante la generazione del PDF: ${error.message}`);
  }
});

previewBtn.addEventListener('click', async () => {
  try {
    showPdf(await generatePdf(), false);
  } catch (error) {
    alert(`Errore durante la generazione dell'anteprima: ${error.message}`);
  }
});

document.getElementById('fillDemo').addEventListener('click', () => {
  const values = {
    data1: '18 settembre 2026', luogo1: 'Milano',
    orario1: '09:00', att1: 'Welcome coffee',
    orario2: '10:00', att2: 'Presentazione Geberit',
    orario3: '11:30', att3: 'Experience Center tour',
    orario4: '14:00', att4: 'Workshop tecnico',
    orario5: '16:30', att5: 'Q&A e chiusura',
    data2: '19 settembre 2026'
  };
  Object.entries(values).forEach(([key, value]) => {
    const input = document.getElementById(key);
    if (input) input.value = value;
  });
  document.getElementById('generator').scrollIntoView({ behavior: 'smooth' });
});

loadConfig();

import type { Plan } from '@/types';

// Builds the approved plan as a PDF the patient can keep or send. Each block is drawn
// separately and a page break only ever falls between blocks, so a line of text is never
// cut in half. Sizes are set for a phone screen as well as a printout.
const PAGE_W_MM = 210;
const PAGE_H_MM = 297;
const MARGIN_MM = 13;
const GAP_MM = 3;
const BLOCK_WIDTH_PX = 720;

interface Block { el: HTMLElement }

function block(html: string): HTMLElement {
  const el = document.createElement('div');
  el.setAttribute('dir', 'rtl');
  el.style.cssText = [
    'width:' + BLOCK_WIDTH_PX + 'px',
    'background:#ffffff',
    'color:#1f2418',
    'font-family:"Noto Naskh Arabic","Segoe UI",Tahoma,sans-serif',
    'font-size:16px',
    'line-height:1.9',
    'padding:0',
    'margin:0',
  ].join(';');
  // html2canvas misplaces the glyphs of the last line in a captured element, so every
  // block ends with an empty spacer that takes that place instead.
  el.innerHTML = html + '<div style="height:3px;font-size:15px;line-height:1;color:#ffffff">&nbsp;</div>';
  return el;
}

function buildBlocks(plan: Plan, patientName: string): Block[] {
  const blocks: Block[] = [];
  const published: string = plan.published_at ?? plan.created_at ?? new Date().toISOString();

  blocks.push({ el: block(`
    <div style="border-bottom:2px solid #2f5d3a;padding-bottom:10px;margin-bottom:4px">
      <div style="font-size:24px;font-weight:700;color:#2f5d3a">NutriCare</div>
      <div style="font-size:14px;color:#6d6a5e">تغذية علاجية ومتابعة أونلاين</div>
    </div>
  `) });

  blocks.push({ el: block(`
    <div style="margin-top:6px">
      <div style="font-size:22px;font-weight:700">${escapeHtml(plan.title)}</div>
      <div style="font-size:16px;font-weight:700;color:#2f5d3a;margin-top:2px">خطة أسبوعية — ${escapeHtml(monthYear(published))}</div>
      <div style="font-size:14px;color:#6d6a5e;margin-top:2px">خطة معتمدة للمريضة: ${escapeHtml(patientName)}</div>
      <div style="font-size:14px;color:#6d6a5e">تاريخ الاعتماد: ${escapeHtml(formatDate(published))}</div>
      ${plan.target_calories ? `<div style="display:inline-block;margin-top:10px;background:#2f5d3a;color:#fff;border-radius:12px;padding:8px 18px;font-size:20px;font-weight:700">${plan.target_calories} سعرة يوميًا</div>` : ''}
    </div>
  `) });

  for (const meal of plan.content?.meals ?? []) {
    const items = (meal.items ?? []).map((item) => `
      <div style="font-size:16px;color:#3d3a31;padding:3px 0">• ${escapeHtml(item.text)}</div>
    `).join('');
    blocks.push({ el: block(`
      <div style="border:1px solid #e7e1d4;border-radius:10px;padding:10px 12px;margin-top:8px">
        <div style="font-size:18px;font-weight:700">${escapeHtml(meal.name)}${meal.time ? `<span style="font-weight:400;color:#6d6a5e;font-size:14px"> · ${escapeHtml(meal.time)}</span>` : ''}</div>
        <div style="margin-top:4px">${items || '<div style="font-size:15px;color:#8a8577">—</div>'}</div>
      </div>
    `) });
  }

  // The week: one block per day, so each day keeps together on the page.
  const week = plan.content?.week ?? [];
  if (week.length > 0) {
    blocks.push({ el: block(`
      <div style="margin-top:12px">
        <div style="font-size:19px;font-weight:700;color:#2f5d3a">الخطة الأسبوعية</div>
        <div style="font-size:14px;color:#6d6a5e">سبعة أيام، ولكل وجبة بديل.</div>
      </div>
    `) });
    for (const day of week) {
      const rows = (day.meals ?? []).map((meal) => {
        const items = (meal.items ?? []).map((item) => escapeHtml(item.text)).join(' · ');
        const alts = (meal.alternatives ?? [])
          .map((alt) => (alt.items ?? []).map((item) => escapeHtml(item.text)).join(' · '))
          .filter(Boolean);
        return `
          <div style="margin-top:5px">
            <div style="font-size:15px;font-weight:700">${escapeHtml(meal.name)}${meal.time ? `<span style="font-weight:400;color:#6d6a5e"> · ${escapeHtml(meal.time)}</span>` : ''}</div>
            <div style="font-size:14px;color:#3d3a31">${items || '—'}</div>
            ${alts.map((alt) => `<div style="font-size:13px;color:#6d6a5e">بديل: ${alt}</div>`).join('')}
          </div>
        `;
      }).join('');
      blocks.push({ el: block(`
        <div style="border:1px solid #e7e1d4;border-radius:10px;padding:9px 12px;margin-top:6px">
          <div style="font-size:17px;font-weight:700;color:#2f5d3a">${escapeHtml(day.day)}</div>
          ${rows}
        </div>
      `) });
    }
  }

  const guidelines = plan.content?.guidelines ?? [];
  if (guidelines.length > 0) {
    blocks.push({ el: block(`
      <div style="margin-top:10px">
        <div style="font-size:17px;font-weight:700;margin-bottom:4px">إرشادات</div>
        ${guidelines.map((line) => `<div style="font-size:15px;color:#3d3a31">• ${escapeHtml(line)}</div>`).join('')}
      </div>
    `) });
  }

  const avoid = plan.content?.avoid ?? [];
  if (avoid.length > 0) {
    blocks.push({ el: block(`
      <div style="margin-top:10px">
        <div style="font-size:17px;font-weight:700;margin-bottom:4px">تجنّبي</div>
        ${avoid.map((line) => `<div style="font-size:15px;color:#3d3a31">• ${escapeHtml(line)}</div>`).join('')}
      </div>
    `) });
  }

  if (plan.notes) {
    blocks.push({ el: block(`
      <div style="margin-top:10px;border-right:3px solid #cddccd;padding-right:10px">
        <div style="font-size:17px;font-weight:700;margin-bottom:2px">ملاحظات الأخصائية</div>
        <div style="font-size:15px;color:#3d3a31;white-space:pre-line">${escapeHtml(plan.notes)}</div>
      </div>
    `) });
  }

  // The disclaimer rides inside the last content block: a standalone one-line block
  // renders with broken Arabic glyph placement in the canvas capture.
  const last = blocks[blocks.length - 1];
  last.el.insertAdjacentHTML('beforeend', `
    <div style="margin-top:14px;border-top:1px solid #e7e1d4;padding-top:10px">
      <div style="font-size:15px;font-weight:700;color:#3d3a31">تنبيه</div>
      <div style="font-size:15px;color:#8a8577">• المحتوى للاسترشاد فقط ولا يغني عن الطبيب المعالج.</div>
      <div style="font-size:15px;color:#8a8577">• المتابعة كلها أونلاين.</div>
    </div>
  `);
  last.el.insertAdjacentHTML('beforeend', '<div style="height:3px;font-size:15px;line-height:1;color:#ffffff">&nbsp;</div>');

  return blocks;
}

function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function monthYear(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('ar-EG', { month: 'long', year: 'numeric' }).format(date);
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
}

export async function downloadPlanPdf(plan: Plan, patientName: string): Promise<void> {
  const [{ jsPDF }, { default: html2canvas }] = await Promise.all([
    import('jspdf'),
    import('html2canvas'),
  ]);
  const blocks = buildBlocks(plan, patientName);
  const holder = document.createElement('div');
  holder.style.cssText = 'position:fixed;top:0;left:-10000px;background:#fff;padding:0;margin:0;z-index:-1';
  document.body.appendChild(holder);

  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  const usableW = PAGE_W_MM - MARGIN_MM * 2;
  let cursor = MARGIN_MM;
  let first = true;

  try {
    for (const item of blocks) {
      holder.appendChild(item.el);
      const canvas = await html2canvas(item.el, { scale: 2, backgroundColor: '#ffffff', logging: false, imageTimeout: 15000 });
      const heightMm = (canvas.height * usableW) / canvas.width;
      if (!first && cursor + heightMm > PAGE_H_MM - MARGIN_MM) {
        pdf.addPage();
        cursor = MARGIN_MM;
      }
      pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', MARGIN_MM, cursor, usableW, heightMm);
      cursor += heightMm + GAP_MM;
      first = false;
    }
    const stamp = new Date().toISOString().slice(0, 10);
    pdf.save(`خطة-غذائية-${stamp}.pdf`);
  } finally {
    holder.remove();
  }
}

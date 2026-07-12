const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export function renderEmailTemplate({
  title = 'GC Bazar',
  heading = 'Hello',
  intro = '',
  body = '',
  footer = 'This is an automated message from GC Bazar.',
} = {}) {
  const safeTitle = escapeHtml(title);
  const safeHeading = escapeHtml(heading);
  const safeIntro = escapeHtml(intro);
  const safeBody = escapeHtml(body);
  const safeFooter = escapeHtml(footer);

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
  </head>
  <body style="margin:0;padding:24px;background:#f8fafc;font-family:Arial,sans-serif;color:#0f172a;">
    <div style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px;box-shadow:0 8px 24px rgba(15,23,42,0.08);">
      <h2 style="margin:0 0 12px;font-size:24px;color:#0f766e;">${safeHeading}</h2>
      <p style="margin:0 0 12px;line-height:1.6;color:#334155;">${safeIntro}</p>
      <div style="margin:16px 0;padding:16px 20px;background:#f8fafc;border-left:4px solid #0f766e;border-radius:8px;line-height:1.6;color:#334155;">${safeBody}</div>
      <p style="margin:20px 0 0;line-height:1.6;color:#64748b;font-size:14px;">${safeFooter}</p>
    </div>
  </body>
</html>`;
}

export default renderEmailTemplate;

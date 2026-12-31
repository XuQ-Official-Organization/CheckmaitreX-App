const SECRET_PROP = 'SHARE_SECRET';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const expected = PropertiesService.getScriptProperties().getProperty(SECRET_PROP);
    if (!expected || data.token !== expected) {
      return json({ ok: false, error: 'forbidden' });
    }

    if (!data.to || !data.subject || !data.html) {
      return json({ ok: false, error: 'missing_fields' });
    }

    MailApp.sendEmail({
      to: data.to,
      subject: data.subject,
      htmlBody: data.html,
      body: data.text || plainText(data.html),
      name: 'CheckmaîtréX App',
      replyTo: 'cmx.id@gmail.com',
    });

    return json({ ok: true });
  } catch (error) {
    return json({ ok: false, error: String(error) });
  }
}

function json(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function plainText(html) {
  return String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}
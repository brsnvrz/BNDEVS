import nodemailer from 'nodemailer';

let transporter = null;

export function isSmtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS
  );
}

function getTransporter() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT || 465);
    const secure =
      process.env.SMTP_SECURE !== undefined
        ? String(process.env.SMTP_SECURE).toLowerCase() === 'true'
        : port === 465;

    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure,
      auth: {
        user: String(process.env.SMTP_USER || '').trim(),
        pass: String(process.env.SMTP_PASS || '').replace(/\s+/g, ''),
      },
    });
  }
  return transporter;
}

export async function sendVerificationCodeEmail(toEmail, code) {
  if (!isSmtpConfigured()) {
    console.log('====================================================');
    console.log(`[BNDEVS E-POSTA DOĞRULAMA KODU]`);
    console.log(`Alıcı : ${toEmail}`);
    console.log(`Kod   : ${code}`);
    console.log('(Gerçek e-posta gönderimi için .env dosyasına SMTP ayarlarını ekleyin)');
    console.log('====================================================');
    return { delivered: false, devMode: true };
  }

  const from = process.env.SMTP_FROM || `"BNDEVS" <${process.env.SMTP_USER}>`;
  const transport = getTransporter();

  await transport.sendMail({
    from,
    to: toEmail,
    subject: `BNDEVS Doğrulama Kodunuz: ${code}`,
    text: `BNDEVS hesap doğrulama kodunuz: ${code}\n\nBu kod 10 dakika boyunca geçerlidir. Bu işlemi siz yapmadıysanız bu e-postayı dikkate almayın.`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;background:#020617;color:#f1f5f9;padding:32px;border-radius:16px;max-width:480px;margin:auto;border:1px solid #1e293b;">
        <h2 style="margin:0 0 8px;color:#ffffff;font-size:20px;">BN<span style="color:#22d3ee;">DEVS</span> Hesap Doğrulama</h2>
        <p style="margin:0 0 20px;color:#94a3b8;font-size:14px;line-height:1.6;">
          Kayıt işleminizi tamamlamak için aşağıdaki 6 haneli doğrulama kodunu kullanın:
        </p>
        <div style="background:#0f172a;border:1px solid #334155;border-radius:12px;padding:18px;text-align:center;letter-spacing:8px;font-size:28px;font-weight:700;color:#22d3ee;font-family:monospace;">
          ${code}
        </div>
        <p style="margin:20px 0 0;color:#64748b;font-size:12px;">
          Bu kod 10 dakika boyunca geçerlidir. İşlemi siz başlatmadıysanız bu e-postayı görmezden gelebilirsiniz.
        </p>
      </div>
    `,
  });

  return { delivered: true, devMode: false };
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function sendSupportAccessCodeEmail(
  toEmail,
  code,
  { reason = '', adminEmail = '', durationMinutes = 15 } = {}
) {
  if (!isSmtpConfigured()) {
    console.log('====================================================');
    console.log(`[BNDEVS DESTEK ERİŞİMİ ONAY KODU]`);
    console.log(`Hedef Hesap : ${toEmail}`);
    console.log(`Yönetici    : ${adminEmail || 'BNDEVS Yönetici'}`);
    if (reason) console.log(`Sebep       : ${reason}`);
    console.log(`Onay Kodu   : ${code}`);
    console.log(`Süre        : ${durationMinutes} dakika (tek seferlik)`);
    console.log('(Gerçek e-posta gönderimi için .env dosyasına SMTP ayarlarını ekleyin)');
    console.log('====================================================');
    return { delivered: false, devMode: true };
  }

  const from = process.env.SMTP_FROM || `"BNDEVS" <${process.env.SMTP_USER}>`;
  const transport = getTransporter();
  const safeReason = escapeHtml(reason);
  const safeAdmin = escapeHtml(adminEmail || 'BNDEVS Destek Ekibi');

  const textLines = [
    `BNDEVS Destek Erişimi Onay Kodunuz: ${code}`,
    '',
    `Bir BNDEVS yöneticisi (${adminEmail || 'BNDEVS Destek Ekibi'}) hesabınız için ${durationMinutes} dakikalık tek seferlik destek erişimi talep etti.`,
    reason ? `Talep sebebi: ${reason}` : null,
    '',
    'Bu işlem şifrenizi yöneticiyle paylaşmaz.',
    'Erişimi onaylıyorsanız bu 6 haneli tek seferlik kodu yönetici ile paylaşın.',
    'Bu talebi siz istemediyseniz veya onaylamıyorsanız bu e-postayı görmezden gelin; kod 10 dakika içinde geçersiz olacaktır.',
  ].filter((line) => line !== null);

  await transport.sendMail({
    from,
    to: toEmail,
    subject: `BNDEVS Destek Erişimi Onay Kodu: ${code}`,
    text: textLines.join('\n'),
    html: `
      <div style="font-family:Inter,Arial,sans-serif;background:#020617;color:#f1f5f9;padding:32px;border-radius:16px;max-width:520px;margin:auto;border:1px solid #1e293b;">
        <h2 style="margin:0 0 8px;color:#ffffff;font-size:20px;">BN<span style="color:#22d3ee;">DEVS</span> Destek Erişimi Onayı</h2>
        <p style="margin:0 0 14px;color:#cbd5e1;font-size:14px;line-height:1.6;">
          Bir yönetici (<strong style="color:#ffffff;">${safeAdmin}</strong>) hesabınız için <strong style="color:#22d3ee;">${durationMinutes} dakikalık tek seferlik</strong> destek erişimi talep etti.
        </p>
        ${
          safeReason
            ? `<div style="margin:0 0 18px;padding:12px 14px;background:#0f172a;border-left:3px solid #7e54f1;border-radius:8px;color:#cbd5e1;font-size:13px;">
                <strong style="color:#e2e8f0;">Talep Sebebi:</strong> ${safeReason}
              </div>`
            : ''
        }
        <p style="margin:0 0 12px;color:#94a3b8;font-size:13px;">
          Erişimi onaylıyorsanız aşağıdaki tek seferlik 6 haneli kodu yönetici ile paylaşın:
        </p>
        <div style="background:#0f172a;border:1px solid #334155;border-radius:12px;padding:18px;text-align:center;letter-spacing:8px;font-size:28px;font-weight:700;color:#22d3ee;font-family:monospace;">
          ${code}
        </div>
        <p style="margin:18px 0 0;color:#94a3b8;font-size:12px;line-height:1.6;">
          <strong style="color:#34d399;">Güvenlik ve KVKK Notu:</strong> Bu işlem şifrenizi kesinlikle yöneticiyle paylaşmaz. Kod yalnızca 1 kez kullanılabilir ve 10 dakika geçerlidir.
        </p>
        <p style="margin:10px 0 0;color:#64748b;font-size:12px;line-height:1.5;">
          Bu talebi onaylamıyorsanız kodu kimseyle paylaşmayın ve bu e-postayı görmezden gelin.
        </p>
      </div>
    `,
  });

  return { delivered: true, devMode: false };
}

export async function sendPasswordViewCodeEmail(
  toEmail,
  code,
  { reason = '', adminEmail = '' } = {}
) {
  if (!isSmtpConfigured()) {
    console.log('====================================================');
    console.log(`[BNDEVS TEK SEFERLİK ŞİFRE GÖRÜNTÜLEME ONAY KODU]`);
    console.log(`Hedef Hesap : ${toEmail}`);
    console.log(`Yönetici    : ${adminEmail || 'BNDEVS Yönetici'}`);
    if (reason) console.log(`Sebep       : ${reason}`);
    console.log(`Onay Kodu   : ${code}`);
    console.log('(Gerçek e-posta gönderimi için .env dosyasına SMTP ayarlarını ekleyin)');
    console.log('====================================================');
    return { delivered: false, devMode: true };
  }

  const from = process.env.SMTP_FROM || `"BNDEVS" <${process.env.SMTP_USER}>`;
  const transport = getTransporter();
  const safeReason = escapeHtml(reason);
  const safeAdmin = escapeHtml(adminEmail || 'BNDEVS Yönetici');

  const textLines = [
    `BNDEVS Tek Seferlik Şifre Görüntüleme Onay Kodunuz: ${code}`,
    '',
    `Bir BNDEVS yöneticisi (${adminEmail || 'BNDEVS Yönetici'}) hesabınızın şifresini tek seferlik görüntülemek için onay talep etti.`,
    reason ? `Talep sebebi: ${reason}` : null,
    '',
    'Bu talebi onaylıyorsanız aşağıdaki 6 haneli tek seferlik kodu yönetici ile paylaşın.',
    'Onaylamıyorsanız kodu kimseyle paylaşmayın ve bu e-postayı görmezden gelin; kod 10 dakika içinde geçersiz olacaktır.',
  ].filter((line) => line !== null);

  await transport.sendMail({
    from,
    to: toEmail,
    subject: `BNDEVS Şifre Görüntüleme Onay Kodu: ${code}`,
    text: textLines.join('\n'),
    html: `
      <div style="font-family:Inter,Arial,sans-serif;background:#020617;color:#f1f5f9;padding:32px;border-radius:16px;max-width:520px;margin:auto;border:1px solid #1e293b;">
        <h2 style="margin:0 0 8px;color:#ffffff;font-size:20px;">BN<span style="color:#a78bfa;">DEVS</span> Şifre Görüntüleme Onayı</h2>
        <p style="margin:0 0 14px;color:#cbd5e1;font-size:14px;line-height:1.6;">
          Bir yönetici (<strong style="color:#ffffff;">${safeAdmin}</strong>) hesabınızın şifresini <strong style="color:#a78bfa;">tek seferlik</strong> olarak görüntülemek için onay talep etti.
        </p>
        ${
          safeReason
            ? `<div style="margin:0 0 18px;padding:12px 14px;background:#0f172a;border-left:3px solid #a78bfa;border-radius:8px;color:#cbd5e1;font-size:13px;">
                <strong style="color:#e2e8f0;">Talep Sebebi:</strong> ${safeReason}
              </div>`
            : ''
        }
        <p style="margin:0 0 12px;color:#94a3b8;font-size:13px;">
          Şifrenizin yalnızca 1 kez görüntülenmesine izin veriyorsanız aşağıdaki 6 haneli kodu yönetici ile paylaşın:
        </p>
        <div style="background:#0f172a;border:1px solid #334155;border-radius:12px;padding:18px;text-align:center;letter-spacing:8px;font-size:28px;font-weight:700;color:#a78bfa;font-family:monospace;">
          ${code}
        </div>
        <p style="margin:18px 0 0;color:#94a3b8;font-size:12px;line-height:1.6;">
          Bu kod yalnızca <strong>1 kez</strong> kullanılabilir ve 10 dakika geçerlidir.
        </p>
        <p style="margin:10px 0 0;color:#64748b;font-size:12px;line-height:1.5;">
          Bu talebi onaylamıyorsanız kodu kimseyle paylaşmayın ve bu e-postayı görmezden gelin.
        </p>
      </div>
    `,
  });

  return { delivered: true, devMode: false };
}

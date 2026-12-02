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

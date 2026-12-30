export const OTP_MINUTES = 5;
export type Email = { subject: string; text: string; html: string };

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const serif = "Georgia,'Times New Roman',serif";
const sans = "Arial,Helvetica,sans-serif";
const heading = `margin:0;font:normal 32px/1.25 ${serif};color:#42262b`;
const wine = "#7a2038";

// Keep all essential content as live text, even with remote images and stylesheets disabled.
function letter(appUrl: string, preview: string, body: string, footer: string) {
  const bloom = (side: "left" | "right") => `
    <td width="28%" align="${side}" valign="bottom">
      <img src="${escapeHtml(new URL("/mail/bloom-" + side + ".png", appUrl).href)}" alt="" width="152" style="display:block;width:100%;max-width:152px;height:auto;border:0">
    </td>`;
  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Everus</title>
  <style>
    @media only screen and (max-width:480px) {
      .outer {padding:16px 10px!important}
      .content {padding:28px 18px!important}
      .brand {font-size:34px!important;padding:19px 0 16px!important}
      .code {font-size:32px!important;letter-spacing:5px!important}
      .join {display:block;font-size:21px;line-height:1.15}
      h1 {font-size:28px!important}
    }
  </style>
</head>
<body style="margin:0;padding:0;background:#f7efe8">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${escapeHtml(preview)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f7efe8">
    <tr><td class="outer" align="center" style="padding:36px 14px">
      <!--[if mso]><table role="presentation" width="544" align="center"><tr><td><![endif]-->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#fffcf8" style="max-width:544px;border:1px solid #ead9ca;border-radius:18px;overflow:hidden">
        <tr><td bgcolor="${wine}" style="border-bottom:3px solid #d7ad77">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr>
              ${bloom("left")}
              <td class="brand" width="44%" align="center" style="padding:23px 0 20px;font:normal 46px/1.1 ${serif};letter-spacing:-1.5px;color:#fff8ea">
                Everus
                <div aria-hidden="true" style="font:14px/23px ${serif};letter-spacing:2px;color:#f3cf9a">── ♡ ──</div>
              </td>
              ${bloom("right")}
            </tr>
          </table>
        </td></tr>
        <tr><td class="content" align="center" style="padding:36px 38px 32px;font:16px/1.6 ${sans};color:#594a47">
          ${body}
        </td></tr>
        <tr><td align="center" bgcolor="#fcf5ee" style="border-top:1px solid #eedfd2;padding:19px 24px;font:14px/1.6 ${sans};color:#6c5954">
          ${footer}
        </td></tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td></tr>
  </table>
</body>
</html>`;
}

export function loginEmail(appUrl: string, otp: string): Email {
  const expiry = `Mã có hiệu lực trong ${OTP_MINUTES} phút.`;
  const warning = "Đừng chia sẻ mã này với bất kỳ ai.";
  const footer = "Nếu bạn không yêu cầu đăng nhập, hãy bỏ qua email này.";
  return {
    subject: "Mã đăng nhập Everus",
    text: `Mã đăng nhập Everus của bạn là ${otp}. ${expiry}\n${warning}\n\n${footer}`,
    html: letter(
      appUrl,
      `${expiry} ${warning}`,
      `<h1 style="${heading}">Mã đăng nhập</h1>
       <p style="margin:10px 0 22px">Nhập mã sau để vào Everus.</p>
       <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:342px">
         <tr><td class="code" align="center" bgcolor="#fdf2ee" style="border:1px solid #e5c3b5;border-radius:12px;padding:16px 0 16px 8px;font:bold 42px/1.25 ${sans};letter-spacing:8px;color:${wine}">${escapeHtml(otp)}</td></tr>
       </table>
       <p style="margin:20px 0 2px">Mã có hiệu lực trong <strong style="color:${wine}">${OTP_MINUTES} phút</strong>.</p>
       <p style="margin:0;font-size:15px">${warning}</p>`,
      footer,
    ),
  };
}

type Anniversary = {
  first: string;
  second: string;
  wedding: string;
  years: number;
  invitationUrl?: string;
  unsubscribeUrl: string;
};

export function anniversaryEmail(appUrl: string, data: Anniversary): Email {
  const names = `${data.first} & ${data.second}`;
  const date = data.wedding.split("-").reverse().join(".");
  const title = `Kỷ niệm ${data.years} năm ngày cưới`;
  const wish =
    "Chúc hai bạn luôn tìm thấy niềm vui trong những điều nhỏ bé mỗi ngày, từ một bữa cơm chung đến cái nắm tay trên đường về nhà.";
  const action = "Xem lại thiệp cưới";
  const stop = "Ngừng nhận thư kỷ niệm";
  return {
    subject: `Chúc mừng ${data.years} năm ngày cưới!`,
    text: [
      names,
      `${title} (${date})`,
      wish,
      "Thương mến, Everus",
      data.invitationUrl && `${action}\n${data.invitationUrl}`,
      `${stop}\n${data.unsubscribeUrl}`,
    ]
      .filter(Boolean)
      .join("\n\n"),
    html: letter(
      appUrl,
      `${names} ơi, hôm nay là ngày đặc biệt của hai bạn!`,
      `<p style="margin:0 0 12px;font:bold 13px/1.5 ${sans};letter-spacing:3px;color:#92623e">${date}</p>
       <h1 style="${heading};font-style:italic;color:${wine};overflow-wrap:anywhere;word-break:break-word">${escapeHtml(data.first)} <span class="join" style="color:#92623e">&amp;</span> ${escapeHtml(data.second)}</h1>
       <p style="margin:8px 0 20px;font:22px/1.4 ${serif};color:#42262b">${title}</p>
       <p style="margin:0">${wish}</p>
       <p style="margin:14px 0 0;font:italic 19px/1.5 ${serif};color:${wine}">Thương mến, Everus</p>
       ${
         data.invitationUrl
           ? `<table role="presentation" cellpadding="0" cellspacing="0" align="center">
         <tr><td style="padding-top:24px">
           <a href="${escapeHtml(data.invitationUrl)}" style="display:inline-block;background:${wine};border:14px solid ${wine};border-width:14px 26px;border-radius:32px;font:bold 15px/20px ${sans};color:#fffaf4;text-decoration:none">${action}</a>
         </td></tr>
       </table>`
           : ""
       }`,
      `<a href="${escapeHtml(data.unsubscribeUrl)}" style="color:#6c5954;text-decoration:underline">${stop}</a>`,
    ),
  };
}

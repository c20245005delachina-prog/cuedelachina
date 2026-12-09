import { Resend } from "resend";
import { RESEND_API_KEY, CONTACT_TO_EMAIL } from "astro:env/server";

export const prerender = false;

function escapeHtml(value) {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

export async function POST({ request, redirect }) {
    const formData = await request.formData();

    if(formData.get("website")){
        return redirect("/thanks", 303);
    }


    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (
        !name ||
        !emailLooksValid ||
        !message ||
        name.length > 100 ||
        message.length > 2000
    ) {
        return redirect("/error", 303);
    }

    if (!RESEND_API_KEY || !CONTACT_TO_EMAIL) {
        console.error("Missing RESEND_API_KEY or CONTACT_TO_EMAIL");
        return redirect("/error", 303);
    }
    
    const resend = new Resend(RESEND_API_KEY);
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replaceAll("\n", "<br>");

    const { error } = await resend.emails.send({
        from: "Website Contact <onboarding@resend.dev>",
        to: CONTACT_TO_EMAIL,
        replyTo: email,
        subject: `New portfolio inquiry from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\nMessage: ${message}`,
        html: `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>New portfolio inquiry</title>
  </head>
  <body style="margin:0;padding:24px;background-color:#f9f5ff;font-family:Arial,Helvetica,sans-serif;color:#3b0764;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:640px;margin:0 auto;border-collapse:collapse;">
      <tr>
        <td style="overflow:hidden;border-radius:16px;background:#ffffff;border:1px solid #e9d5ff;">
          <div style="height:8px;background:linear-gradient(90deg,#a855f7,#ec4899,#f9a8d4);"></div>
          <div style="padding:32px;">
            <p style="margin:0 0 8px;font-size:13px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#ec4899;">New message</p>
            <h1 style="margin:0 0 24px;font-size:28px;line-height:1.25;color:#581c87;">Portfolio Contact</h1>

            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px;border-collapse:separate;border-spacing:0 10px;">
              <tr>
                <td width="72" style="padding:12px 12px;vertical-align:top;border-radius:10px 0 0 10px;background:#faf5ff;font-size:13px;font-weight:700;color:#7e22ce;">Name</td>
                <td style="padding:12px 16px;border-radius:0 10px 10px 0;background:#faf5ff;font-size:15px;color:#3b0764;">${safeName}</td>
              </tr>
              <tr>
                <td width="72" style="padding:12px 12px;vertical-align:top;border-radius:10px 0 0 10px;background:#fdf2f8;font-size:13px;font-weight:700;color:#be185d;">Email</td>
                <td style="padding:12px 16px;border-radius:0 10px 10px 0;background:#fdf2f8;font-size:15px;color:#3b0764;">
                  <a href="mailto:${safeEmail}" style="color:#be185d;text-decoration:none;">${safeEmail}</a>
                </td>
              </tr>
            </table>

            <p style="margin:0 0 10px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#7e22ce;">Message</p>
            <div style="padding:18px 20px;border-left:4px solid #ec4899;border-radius:8px;background:#faf5ff;font-size:15px;line-height:1.7;color:#3b0764;white-space:normal;">
              ${safeMessage}
            </div>

            <a href="mailto:${safeEmail}?subject=Re:%20Your%20portfolio%20inquiry" style="display:inline-block;margin-top:24px;padding:12px 18px;border-radius:999px;background:#ec4899;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;">Reply to ${safeName}</a>
          </div>

          <div style="padding:16px 32px;border-top:1px solid #f3e8ff;background:#fcfaff;font-size:12px;color:#7e22ce;">
            Sent from your portfolio contact form
          </div>
        </td>
      </tr>
    </table>
  </body>
</html>`,
    });

    if (error) {
        console.error(error);
        return redirect("/error", 303);
    }

    return redirect("/thanks", 303);
}
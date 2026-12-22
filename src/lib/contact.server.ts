import { createServerFn } from "@tanstack/react-start";
import { Resend } from "resend";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(200),
  company: z.string().trim().min(1).max(200),
  sector: z.string().max(200),
  kind: z.string().max(200),
  message: z.string().trim().min(1).max(10000),
});

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export const sendContactEmail = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => contactSchema.parse(data))
  .handler(
    async ({
      data,
    }: {
      data: {
        name: string;
        email: string;
        company: string;
        sector: string;
        kind: string;
        message: string;
      };
    }) => {
      const apiKey = process.env.RESEND_API_KEY;
      if (!apiKey) {
        throw new Error("RESEND_API_KEY no configurada en el entorno del servidor");
      }

      const resend = new Resend(apiKey);
      const toEmail = process.env.CONTACT_TO_EMAIL;
      if (!toEmail) {
        throw new Error("CONTACT_TO_EMAIL no configurada en el entorno del servidor");
      }

      const safeName = escapeHtml(data.name.trim());
      const safeEmail = escapeHtml(data.email.trim());
      const safeCompany = escapeHtml(data.company.trim());
      const safeSector = escapeHtml(data.sector.trim());
      const safeKind = escapeHtml(data.kind.trim());
      const safeMessage = escapeHtml(data.message.trim()).replace(/\n/g, "<br />");

      try {
        const { error } = await resend.emails.send({
          from: "iTec Labs <onboarding@resend.dev>",
          to: [toEmail],
          replyTo: data.email.trim(),
          subject: `Nueva consulta iTec Labs: ${data.kind}, ${data.company}`,
          html: `
          <h2>Nueva consulta desde iTec Labs</h2>
          <p><strong>Nombre:</strong> ${safeName}</p>
          <p><strong>Email:</strong> ${safeEmail}</p>
          <p><strong>Empresa / Organización:</strong> ${safeCompany}</p>
          <p><strong>Sector:</strong> ${safeSector}</p>
          <p><strong>Servicio de interés:</strong> ${safeKind}</p>
          <hr />
          <p><strong>Mensaje:</strong></p>
          <p>${safeMessage}</p>
        `,
        });
        // Resend reports API failures in the result instead of throwing
        if (error) throw error;
        return { success: true };
      } catch (error) {
        console.error("Error sending email:", error);
        throw new Error("No se pudo enviar la consulta");
      }
    },
  );

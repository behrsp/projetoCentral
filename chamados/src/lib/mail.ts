import nodemailer from "nodemailer";

interface SendTicketFinalizedEmailArgs {
  toEmail: string;
  toName: string;
  ticketId: string;
  ticketTitle: string;
  solution: string;
  analystName: string;
  sectorName: string;
}

export async function sendTicketFinalizedEmail({
  toEmail,
  toName,
  ticketId,
  ticketTitle,
  solution,
  analystName,
  sectorName,
}: SendTicketFinalizedEmailArgs) {
  // Configuração do transportador SMTP
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || "587", 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || `"Central de Chamados" <no-reply@suporte.com>`;

  // Se as variáveis de ambiente não estiverem configuradas, logamos no console e não falhamos o fluxo principal
  if (!host || !user || !pass) {
    console.warn(
      "Alerta: Credenciais de e-mail (SMTP) não configuradas. O e-mail não pôde ser enviado para:",
      toEmail
    );
    console.log("Solução que seria enviada:", solution);
    return { success: false, error: "SMTP credentials not configured" };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465, // true para porta 465, false para outras portas (como 587)
    auth: {
      user,
      pass,
    },
  });

  const appUrl = process.env.APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3001";
  const ticketUrl = `${appUrl}/tickets/${ticketId}`;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Chamado Finalizado</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            background-color: #0f172a;
            color: #e2e8f0;
            margin: 0;
            padding: 0;
            -webkit-font-smoothing: antialiased;
          }
          .container {
            max-width: 600px;
            margin: 40px auto;
            background-color: #1e293b;
            border: 1px solid #334155;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3);
          }
          .header {
            background: linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%);
            padding: 32px 24px;
            text-align: center;
          }
          .header h1 {
            color: #ffffff;
            font-size: 24px;
            font-weight: 800;
            margin: 0;
            letter-spacing: -0.025em;
          }
          .header p {
            color: #bfdbfe;
            font-size: 14px;
            margin: 8px 0 0 0;
          }
          .content {
            padding: 32px 24px;
          }
          .greeting {
            font-size: 16px;
            line-height: 1.5;
            color: #f1f5f9;
            margin-top: 0;
            margin-bottom: 20px;
          }
          .ticket-card {
            background-color: #0f172a;
            border: 1px solid #1e293b;
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 24px;
          }
          .ticket-title-label {
            font-size: 10px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            color: #64748b;
            margin-bottom: 4px;
          }
          .ticket-title-val {
            font-size: 16px;
            font-weight: 700;
            color: #ffffff;
            margin: 0 0 16px 0;
          }
          .ticket-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
          }
          .grid-item {
            display: inline-block;
            width: 48%;
            vertical-align: top;
            margin-bottom: 12px;
          }
          .grid-label {
            font-size: 10px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            color: #64748b;
            margin-bottom: 4px;
          }
          .grid-val {
            font-size: 13px;
            font-weight: 600;
            color: #cbd5e1;
            margin: 0;
          }
          .solution-section {
            background-color: rgba(16, 185, 129, 0.05);
            border: 1px solid rgba(16, 185, 129, 0.2);
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 28px;
          }
          .solution-header {
            display: flex;
            align-items: center;
            font-size: 14px;
            font-weight: 750;
            color: #34d399;
            margin-top: 0;
            margin-bottom: 10px;
          }
          .solution-text {
            font-size: 14px;
            line-height: 1.6;
            color: #e2e8f0;
            margin: 0;
            white-space: pre-wrap;
          }
          .btn-container {
            text-align: center;
            margin-bottom: 24px;
          }
          .btn {
            display: inline-block;
            background-color: #4f46e5;
            color: #ffffff !important;
            font-weight: 600;
            font-size: 14px;
            text-decoration: none;
            padding: 12px 24px;
            border-radius: 8px;
            transition: background-color 0.2s;
          }
          .footer {
            padding: 24px;
            border-top: 1px solid #334155;
            text-align: center;
            font-size: 11px;
            color: #64748b;
          }
          .footer p {
            margin: 4px 0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Chamado Finalizado</h1>
            <p>Seu ticket de suporte foi encerrado e resolvido</p>
          </div>
          
          <div class="content">
            <p class="greeting">Olá, <strong>${toName}</strong>,</p>
            <p class="greeting">Temos boas notícias! O seu chamado de suporte foi resolvido pelo nosso time técnico. Abaixo você confere os detalhes e a solução aplicada:</p>
            
            <div class="ticket-card">
              <div class="ticket-title-label">Chamado</div>
              <p class="ticket-title-val">#${ticketId.substring(0, 8).toUpperCase()} - ${ticketTitle}</p>
              
              <div style="margin-top: 10px;">
                <div class="grid-item">
                  <div class="grid-label">Setor</div>
                  <p class="grid-val">${sectorName}</p>
                </div>
                <div class="grid-item">
                  <div class="grid-label">Analista Responsável</div>
                  <p class="grid-val">${analystName}</p>
                </div>
              </div>
            </div>
            
            <div class="solution-section">
              <h3 class="solution-header">
                ✔️ Solução Aplicada
              </h3>
              <p class="solution-text">${solution}</p>
            </div>
            
            <div class="btn-container">
              <a href="${ticketUrl}" class="btn" target="_blank">Acessar no Portal</a>
            </div>
          </div>
          
          <div class="footer">
            <p>Este é um e-mail automático enviado pela Central de Chamados.</p>
            <p>Favor não responder a este e-mail.</p>
          </div>
        </div>
      </body>
    </html>
  `;

  try {
    const info = await transporter.sendMail({
      from,
      to: toEmail,
      subject: `[Chamado Finalizado] #${ticketId.substring(0, 8).toUpperCase()} - ${ticketTitle}`,
      html: htmlContent,
      text: `Olá ${toName},\n\nSeu chamado "${ticketTitle}" foi finalizado por ${analystName}.\n\nSolução aplicada:\n${solution}\n\nAcesse o chamado pelo link: ${ticketUrl}`,
    });

    console.log("E-mail de finalização enviado com sucesso:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error: any) {
    console.error("Erro ao enviar e-mail de finalização:", error);
    return { success: false, error: error.message };
  }
}

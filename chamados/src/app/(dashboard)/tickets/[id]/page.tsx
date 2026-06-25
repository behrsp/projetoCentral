import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getTicketDetails } from "@/app/actions/messages";
import TicketDetailsClient from "./TicketDetailsClient";

export default async function TicketPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  // Next.js params são Promises em algumas versões do App Router
  // Para compatibilidade, extraímos a ID com segurança.
  const resolvedParams = await params;
  const ticketId = resolvedParams.id;

  try {
    const ticket = await getTicketDetails(ticketId);

    const currentUser = {
      id: session.user.id,
      name: session.user.name || "Sem Nome",
      role: session.user.role,
    };

    // Serializar dados de data (Dates nativas já passam de boa de Server para Client no Next.js, 
    // mas convertemos de forma garantida)
    const serializedTicket = {
      ...ticket,
      createdAt: ticket.createdAt,
      updatedAt: ticket.updatedAt,
      messages: ticket.messages.map((m) => ({
        ...m,
        createdAt: m.createdAt,
      })),
      attachments: ticket.attachments.map((a) => ({
        ...a,
        createdAt: a.createdAt,
      })),
    };

    return <TicketDetailsClient initialTicket={serializedTicket} currentUser={currentUser} />;
  } catch (error: any) {
    // Redireciona para o kanban caso de erro (ex: sem permissão)
    redirect("/kanban");
  }
}

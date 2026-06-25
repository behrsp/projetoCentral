import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getProjectDetails } from "@/app/actions/project_messages";
import ProjectDetailsClient from "./ProjectDetailsClient";

export default async function ProjectPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const resolvedParams = await params;
  const projectId = resolvedParams.id;

  try {
    const project = await getProjectDetails(projectId);

    const currentUser = {
      id: session.user.id,
      name: session.user.name || "Sem Nome",
      role: session.user.role,
    };

    const serializedProject = {
      ...project,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
      messages: project.messages.map((m) => ({
        ...m,
        createdAt: m.createdAt,
      })),
      attachments: project.attachments.map((a) => ({
        ...a,
        createdAt: a.createdAt,
      })),
    };

    return <ProjectDetailsClient initialProject={serializedProject} currentUser={currentUser} />;
  } catch (error: any) {
    redirect("/projects_kanban");
  }
}

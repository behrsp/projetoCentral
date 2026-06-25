export interface ProtheusTable {
  id: string;
  name: string;
  alias: string;
  description: string | null;
  module: string | null;
  fields: unknown;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface ProtheusParameter {
  id: string;
  name: string;
  description: string | null;
  type: string | null;
  defaultValue: string | null;
  content: string | null;
  module: string | null;
  createdAt: Date | null;
}

export interface ProtheusSource {
  id: string;
  title: string;
  description: string | null;
  type: string | null;
  createdAt: Date | null;
}

export interface ProtheusProject {
  id: string;
  name: string;
  description: string | null;
  sourceUsed: string | null;
  status: "Active" | "Paused" | "Finished" | null;
  client: string | null;
  createdAt: Date | null;
}

export interface ProtheusSolution {
  id: string;
  title: string;
  description: string | null;
  solution: string | null;
  imageBase64: string | null;
  createdAt: Date | null;
}

export interface ProtheusTutorial {
  id: string;
  title: string;
  description: string | null;
  module: string;
  pdfUrl: string | null;
  createdAt: Date | null;
  updatedAt: Date | null;
}

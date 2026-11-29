export type Project = {
  id: string;
  title: string;
  category: string;
  description: string;
  tech: string[];
  features: string[];
  demoUrl: string | null;
  githubUrl: string | null;
  kind: "demo" | "mine";
};

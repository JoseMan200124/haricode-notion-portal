export type ProjectLink = {
  databaseId: string;
  databaseTitle: string; // "Proyecto - Transportes Luvan"
  clientName: string;    // "Transportes Luvan"
  slug: string;          // "transportes-luvan"
  routeKey: string;      // "transportes-luvan-a3f91c0b2d"
};

export type TaskItem = {
  id: string;
  title: string;
  tags: string[];
  description: string;
  estado: string;
  lastEditedTime?: string;
};

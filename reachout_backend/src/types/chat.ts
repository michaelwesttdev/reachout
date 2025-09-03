export type ChatRoom = {
  id: string;
  members: { id: string; name: string; role: string }[];
  lastMessage?: { id: string; text: string; createdAt: string };
};
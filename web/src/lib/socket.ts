"use client";

import { io, Socket } from "socket.io-client";

export function createAuthSocket(token: string): Socket {
  return io(process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") || "http://localhost:3001", {
    auth: { token },
    transports: ["websocket", "polling"],
  });
}

// server.js
const WebSocket = require("ws");

const wss = new WebSocket.Server({ port: 8080 });
const sessions = {}; // store offers by sessionId

wss.on("connection", (ws) => {
  ws.on("message", (msg) => {
    try {
      const data = JSON.parse(msg);
      const { type, sessionId, payload } = data;

      switch (type) {
        case "create": // Peer A creates session
          sessions[sessionId] = { offer: payload, peerA: ws };
          console.log(`Session ${sessionId} created by Peer A`);
          break;

        case "join": // Peer B joins
          {
            const session = sessions[sessionId];
            if (session && session.peerA) {
              ws.send(JSON.stringify({ type: "offer", payload: session.offer }));
              session.peerB = ws;
              console.log(`Peer B joined session ${sessionId}`);
            } else {
              ws.send(JSON.stringify({ type: "error", message: "Session not found" }));
            }
          }
          break;

        case "answer": // Peer B sends answer back to Peer A
          {
            const session = sessions[sessionId];
            if (session && session.peerA) {
              session.peerA.send(JSON.stringify({ type: "answer", payload }));
              console.log(`Answer relayed to Peer A in session ${sessionId}`);
            } else {
              console.error("Session not found or Peer A disconnected");
            }
          }
          break;

        case "ice": // relay ICE candidates
          {
            const session = sessions[sessionId];
            if (!session) return;
            if (ws === session.peerA && session.peerB) {
              session.peerB.send(JSON.stringify({ type: "ice", payload }));
            }
            if (ws === session.peerB && session.peerA) {
              session.peerA.send(JSON.stringify({ type: "ice", payload }));
            }
          }
          break;
      }
    } catch (err) {
      console.error("Invalid message", err);
    }
  });

  ws.on("close", () => {
    // Optional: clean sessions when Peer A or B disconnects
  });
});

console.log("Signaling server running at ws://localhost:8080");

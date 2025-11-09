import { useState, useEffect, useRef } from "react";
import Peer from "simple-peer";
import "./styles.css";
import FileDrop from "./FileDrop";

const ws = new WebSocket("ws://localhost:8080");

function App() {
  const [sessionId, setSessionId] = useState("");
  const [connected, setConnected] = useState(false);
  const peerRef = useRef<Peer.Instance | null>(null);
  const pendingSignals = useRef<any[]>([]);

  useEffect(() => {
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      const peer = peerRef.current;

      switch (data.type) {
        case "offer":
        case "answer":
        case "ice":
          if (peer) peer.signal(data.payload);
          else pendingSignals.current.push(data);
          break;
      }
    };
  }, []);

  const applyPendingSignals = (p: Peer.Instance) => {
    pendingSignals.current.forEach((s) => p.signal(s.payload));
    pendingSignals.current = [];
  };

  const handleCreate = () => {
    const id = Math.floor(100000 + Math.random() * 900000).toString();
    setSessionId(id);

    const p = new Peer({ initiator: true, trickle: true });

    p.on("signal", (signalData) => {
      ws.send(JSON.stringify({ type: "create", sessionId: id, payload: signalData }));
    });

    p.on("connect", () => setConnected(true));
    p.on("data", handleReceiveData);

    peerRef.current = p;
    applyPendingSignals(p);
  };

  const handleJoin = () => {
    if (!sessionId) return alert("Enter a session ID");

    const p = new Peer({ initiator: false, trickle: true });

    p.on("signal", (signalData) => {
      ws.send(JSON.stringify({ type: "answer", sessionId, payload: signalData }));
    });

    p.on("connect", () => setConnected(true));
    p.on("data", handleReceiveData);

    peerRef.current = p;
    applyPendingSignals(p);

    // Ask server for Peer A's offer
    ws.send(JSON.stringify({ type: "join", sessionId }));
  };

  const handleReceiveData = (data: any) => {
    try {
      const parsed = JSON.parse(data.toString());
      if (parsed.name && parsed.data) {
        const link = document.createElement("a");
        link.href = parsed.data;
        link.download = parsed.name;
        link.click();
      }
    } catch {
      console.log("Received message:", data.toString());
    }
  };

  const handleFileSend = (file: File) => {
    if (!peerRef.current) return;
    const reader = new FileReader();
    reader.onload = () => peerRef.current!.send(JSON.stringify({ name: file.name, data: reader.result }));
    reader.readAsDataURL(file);
  };

  return (
    <div className="app-container">
      <h1>🔥 P2P Share</h1>
      {!connected ? (
        <div>
          <button onClick={handleCreate}>Create Connection</button>
          <input
            placeholder="Enter Session ID"
            value={sessionId}
            onChange={(e) => setSessionId(e.target.value)}
            style={{ margin: "0 10px" }}
          />
          <button onClick={handleJoin}>Join Connection</button>
          {sessionId && <p>Session ID: {sessionId}</p>}
        </div>
      ) : (
        <div>
          <h2>✅ Connected</h2>
          <FileDrop onFileDrop={handleFileSend} />
        </div>
      )}
    </div>
  );
}

export default App;

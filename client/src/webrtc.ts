import Peer from "simple-peer";

export const createPeerConnection = (
  initiator: boolean,
  onSignal: (data: any) => void
) => {
  const peer = new Peer({ initiator, trickle: false });

  peer.on("signal", onSignal);

  peer.on("connect", () => {
    console.log("Connected ✅");
  });

  peer.on("data", (data) => {
    try {
      const parsed = JSON.parse(data.toString());
      if (parsed.name && parsed.data) {
        const link = document.createElement("a");
        link.href = parsed.data;
        link.download = parsed.name;
        link.click();
      }
    } catch {
      console.log("Message:", data.toString());
    }
  });

  return peer;
};

export const connectPeers = (
  peer: Peer.Instance,
  remoteSignal: string,
  setConnected: (value: boolean) => void
) => {
  peer.signal(JSON.parse(remoteSignal));
  peer.on("connect", () => setConnected(true));
};

import { audioBus, audioContext } from "../zzfx";

export const captureVideo = () => {
  const audioDest = audioContext.createMediaStreamDestination();
  audioBus.connect(audioDest);
  const audioStream = audioDest.stream;
  const videoStream = (c as any).captureStream(60);
  const stream = new MediaStream([
    ...videoStream.getTracks(),
    // ...audioStream.getTracks(),
  ]);
  const recorder = new MediaRecorder(stream, {
    mimeType: `video/mp4; codecs="avc1.4d002a"`,
    videoBitsPerSecond: 8_000_000,
  });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e: BlobEvent) => {
    if (e.data.size > 0) {
      chunks.push(e.data);
    }
  };
  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: "video/mp4" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "recorded.mp4";
    a.click();

    // Cleanup
    URL.revokeObjectURL(url);
    chunks.length = 0;
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      recorder.stop();
    }
  });
  recorder.start();
};

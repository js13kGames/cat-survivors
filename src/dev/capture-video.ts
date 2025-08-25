import { audioBus, audioContext } from "../zzfx";

const testCodecs = () => {
  function getAllSupportedMimeTypes(...mediaTypes) {
    if (!mediaTypes.length) mediaTypes.push("video", "audio");
    const CONTAINERS = [
      "webm",
      "ogg",
      "mp3",
      "mp4",
      "x-matroska",
      "3gpp",
      "3gpp2",
      "3gp2",
      "quicktime",
      "mpeg",
      "aac",
      "flac",
      "x-flac",
      "wave",
      "wav",
      "x-wav",
      "x-pn-wav",
      "not-supported",
    ];
    const CODECS = [
      "vp9",
      "vp9.0",
      "vp8",
      "vp8.0",
      "avc1",
      "av1",
      "h265",
      "h.265",
      "h264",
      "h.264",
      "opus",
      "vorbis",
      "pcm",
      "aac",
      "mpeg",
      "mp4a",
      "rtx",
      "red",
      "ulpfec",
      "g722",
      "pcmu",
      "pcma",
      "cn",
      "telephone-event",
      "not-supported",
    ];

    return [
      ...new Set(
        CONTAINERS.flatMap((ext) =>
          mediaTypes.flatMap((mediaType) => [`${mediaType}/${ext}`])
        )
      ),
      ...new Set(
        CONTAINERS.flatMap((ext) =>
          CODECS.flatMap((codec) =>
            mediaTypes.flatMap((mediaType) => [
              // NOTE: 'codecs:' will always be true (false positive)
              `${mediaType}/${ext};codecs=${codec}`,
            ])
          )
        )
      ),
      ...new Set(
        CONTAINERS.flatMap((ext) =>
          CODECS.flatMap((codec1) =>
            CODECS.flatMap((codec2) =>
              mediaTypes.flatMap((mediaType) => [
                `${mediaType}/${ext};codecs="${codec1}, ${codec2}"`,
              ])
            )
          )
        )
      ),
    ].filter((variation) => MediaRecorder.isTypeSupported(variation));
  }

  // To get all mime types, use: getAllSupportedMimeTypes()

  console.log("Video mime types:");
  console.log(getAllSupportedMimeTypes("video"));

  console.log("Audio mime types:");
  console.log(getAllSupportedMimeTypes("audio"));
};

export const captureVideo = () => {
  testCodecs();
  const audioDest = audioContext.createMediaStreamDestination();
  audioBus.connect(audioDest);
  const audioStream = audioDest.stream;
  const videoStream = (c as any).captureStream(60);
  const stream = new MediaStream([
    ...videoStream.getTracks(),
    ...audioStream.getTracks(),
  ]);
  const recorder = new MediaRecorder(stream, {
    // mimeType: `video/webm"`,
    mimeType: `video/mp4;codecs=\"avc3, vp9\"`,
    videoBitsPerSecond: 10_000_000,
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
    // chunks.length = 0;
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      recorder.stop();
    }
  });
  recorder.start();
};

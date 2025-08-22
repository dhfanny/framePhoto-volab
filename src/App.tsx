import { useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Webcam from "react-webcam";
import FrameLandscape from "./assets/Frame-Landscape.png";
import FramePortrait from "./assets/Frame-Portrait.png";

type Orientation = "landscape" | "portrait";

export default function App() {
  const navigate = useNavigate();
  const [step, setStep] = useState<"choose" | "camera" | "preview">("choose");
  const [orientation, setOrientation] = useState<Orientation>("landscape");
  const [photo, setPhoto] = useState<string | null>(null);
  const [timer, setTimer] = useState<number | null>(null);

  const webcamRef = useRef<Webcam>(null);

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    setPhoto(imageSrc || null);
    setStep("preview");
    setTimer(null);
  }, []);

  const startTimer = () => {
    let count = 3;
    setTimer(count);

    const interval = setInterval(() => {
      count -= 1;
      setTimer(count);
      if (count <= 0) {
        clearInterval(interval);
        capture();
      }
    }, 1000);
  };

  const resetPhoto = () => {
    setPhoto(null);
    setStep("camera");
  };

  const resetAll = () => {
    setPhoto(null);
    setStep("choose");
    navigate("/");
  };

  // Download photo with frame
  const downloadPhoto = async () => {
    if (!photo) return;

    const canvas = document.createElement("canvas");
    const img = new Image();
    const frame = new Image();

    img.src = photo;
    frame.src = orientation === "landscape" ? FrameLandscape : FramePortrait;

    await new Promise((resolve) => { img.onload = resolve; });
    await new Promise((resolve) => { frame.onload = resolve; });

    canvas.width = img.width;
    canvas.height = img.height;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    ctx.drawImage(frame, 0, 0, canvas.width, canvas.height);

    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `photobooth-${Date.now()}.png`;
    link.click();
  };

  const chooseOrientation = (orient: Orientation) => {
    setOrientation(orient);
    setStep("camera");
    navigate(orient === "landscape" ? "/landscape" : "/portrait");
  };

  return (
  <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-b from-indigo-100 via-purple-100 to-pink-100 font-sans">
    {step === "choose" && (
      <div className="flex flex-col items-center gap-10 w-full max-w-3xl mx-auto p-6">
        <h1 className="text-5xl md:text-6xl font-extrabold text-indigo-700 animate-pulse text-center">
          📸 VolabBooth
        </h1>
        <h2 className="text-2xl md:text-3xl font-semibold text-purple-700 text-center">
          Choose Photo Format
        </h2>

        <div className="flex flex-col md:flex-row gap-8 items-center justify-center">
          <div className="flex flex-col items-center">
            <div className="w-48 h-32 md:w-56 md:h-36 flex items-center justify-center border-4 border-purple-700">
              <img
                src={FrameLandscape}
                alt="Landscape Preview"
                className="object-cover w-full h-full"
              />
            </div>
            <span className="mt-2 text-sm md:text-base text-gray-700 font-medium">
              Landscape
            </span>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-32 h-48 md:w-36 md:h-56 flex items-center justify-center border-4 border-purple-700">
              <img
                src={FramePortrait}
                alt="Portrait Preview"
                className="object-cover w-full h-full"
              />
            </div>
            <span className="mt-2 text-sm md:text-base text-gray-700 font-medium">
              Portrait
            </span>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-6 md:gap-10 mt-6">
          <button
            className="px-10 py-4 bg-purple-400 text-white rounded-2xl hover:bg-purple-500 transition transform hover:scale-105"
            onClick={() => chooseOrientation("landscape")}
          >
            Landscape
          </button>

          <button
            className="px-10 py-4 bg-pink-400 text-white rounded-2xl hover:bg-pink-500 transition transform hover:scale-105"
            onClick={() => chooseOrientation("portrait")}
          >
            Portrait
          </button>
        </div>
      </div>
    )}
    {step === "camera" && (
      <div className="flex flex-col items-center gap-6">
        <h2 className="text-2xl font-bold text-indigo-700">Ready to Snap!</h2>
        <div className="relative overflow-hidden shadow-lg">
          <Webcam
            audio={false}
            ref={webcamRef}
            screenshotFormat="image/png"
            mirrored={true}
            // className="rounded-xl"
            videoConstraints={{
              facingMode: "user",
              width: orientation === "landscape" ? 640 : 315,
              height: 480,
            }}
          />
          <img
            src={orientation === "landscape" ? FrameLandscape : FramePortrait}
            alt="Frame"
            className="absolute top-0 left-0 w-full h-full pointer-events-none"
          />
          {timer && (
            <div className="absolute inset-0 flex items-center justify-center text-6xl font-bold text-white">
              {timer}
            </div>
          )}
        </div>
        <div className="flex gap-4 mt-4">
          <button
            className="px-5 py-2 bg-indigo-500 text-white rounded-lg shadow hover:bg-indigo-600 transition"
            onClick={startTimer}
          >
            Snap Now
          </button>
          <button
            className="px-5 py-2 bg-gray-300 text-gray-700 rounded-lg shadow hover:bg-gray-400 transition"
            onClick={resetAll}
          >
            Back
          </button>
        </div>
      </div>
    )}

    {step === "preview" && photo && (
      <div className="flex flex-col items-center gap-4">
        <h2 className="text-2xl font-bold text-indigo-700">Preview Photo</h2>
        <div className="relative">
          <img src={photo} alt="Photo" className="rounded-xl" />
          <img
            src={orientation === "landscape" ? FrameLandscape : FramePortrait}
            alt="Frame"
            className="absolute top-0 left-0 w-full h-full pointer-events-none"
          />
        </div>
        <div className="flex gap-4 mt-4">
          <button
            className="px-5 py-2 bg-purple-300 text-white rounded-lg shadow hover:bg-purple-400 transition"
            onClick={resetPhoto}
          >
            Try Again
          </button>
          <button
            className="px-5 py-2 bg-pink-500 text-white rounded-lg shadow hover:bg-pink-600 transition"
            onClick={downloadPhoto}
          >
            Save Photo
          </button>
          <button
            className="px-5 py-2 bg-gray-300 text-gray-700 rounded-lg shadow hover:bg-gray-400 transition"
            onClick={resetAll}
          >
            Back
          </button>
        </div>
      </div>
    )}
    </div>
  );
}

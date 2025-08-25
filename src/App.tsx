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
  const [photos, setPhotos] = useState<string[]>([]);
  const [timer, setTimer] = useState<number | null>(null);
  const [landscapeTimer, setLandscapeTimer] = useState<number | null>(null);

  const webcamRef = useRef<Webcam>(null);

  const capturePortrait = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    setPhoto(imageSrc || null);
    setStep("preview");
    setTimer(null);
  }, []);

  const captureLandscape = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (!imageSrc) return;

    if (photos.length < 2) {
      const updated = [...photos, imageSrc];
      setPhotos(updated);

      if (updated.length === 2) {
        setStep("preview");
      }
    }
    setLandscapeTimer(null);
  }, [photos]);

  const startPortraitTimer = () => {
    let count = 3;
    setTimer(count);

    const interval = setInterval(() => {
      count -= 1;
      setTimer(count);
      if (count <= 0) {
        clearInterval(interval);
        capturePortrait();
      }
    }, 1000);
  };

  const startLandscapeTimer = () => {
    let count = 3;
    setLandscapeTimer(count);

    const interval = setInterval(() => {
      count -= 1;
      setLandscapeTimer(count);
      if (count <= 0) {
        clearInterval(interval);
        captureLandscape();
      }
    }, 1000);
  };

  const resetPhoto = () => {
    setPhoto(null);
    setStep("camera");
  };

  const resetAll = () => {
    setPhoto(null);
    setPhotos([]);
    setStep("choose");
    navigate("/");
  };

  const chooseOrientation = (orient: Orientation) => {
    setOrientation(orient);
    setStep("camera");
    navigate(orient === "landscape" ? "/landscape" : "/portrait");
  };

  const drawImageCover = (
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    x: number,
    y: number,
    width: number,
    height: number
  ) => {
    const imgRatio = img.width / img.height;
    const boxRatio = width / height;

    let drawWidth = width;
    let drawHeight = height;
    let offsetX = x;
    let offsetY = y;

    if (imgRatio > boxRatio) {
      drawHeight = height;
      drawWidth = height * imgRatio;
      offsetX = x - (drawWidth - width) / 2;
    } else {
      drawWidth = width;
      drawHeight = width / imgRatio;
      offsetY = y - (drawHeight - height) / 2;
    }

    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
  };

  const downloadPhotos = () => {
    if (orientation === "landscape" && photos.length === 2) {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      canvas.width = 640;
      canvas.height = 480;

      const img1 = new Image();
      const img2 = new Image();
      const frame = new Image();

      let loaded = 0;
      const checkLoaded = () => {
        loaded++;
        if (loaded === 3) {
          drawImageCover(ctx, img1, 0, 0, 320, 480);
          drawImageCover(ctx, img2, 320, 0, 320, 480);
          ctx.drawImage(frame, 0, 0, 640, 480);

          const merged = canvas.toDataURL("image/png");
          const link = document.createElement("a");
          link.href = merged;
          link.download = "landscape_frame.png";
          link.click();
        }
      };

      img1.onload = checkLoaded;
      img2.onload = checkLoaded;
      frame.onload = checkLoaded;

      img1.src = photos[0];
      img2.src = photos[1];
      frame.src = FrameLandscape;
    } else if (orientation === "portrait" && photo) {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      canvas.width = 315;
      canvas.height = 480;

      const img = new Image();
      const frame = new Image();

      let loaded = 0;
      const checkLoaded = () => {
        loaded++;
        if (loaded === 2) {
          drawImageCover(ctx, img, 0, 0, 315, 480);
          ctx.drawImage(frame, 0, 0, 315, 480);

          const merged = canvas.toDataURL("image/png");
          const link = document.createElement("a");
          link.href = merged;
          link.download = "portrait_frame.png";
          link.click();
        }
      };

      img.onload = checkLoaded;
      frame.onload = checkLoaded;

      img.src = photo;
      frame.src = FramePortrait;
    }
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
              <div className="w-48 h-32 md:w-56 md:h-36 flex items-center justify-center border-2 border-pink-400 rounded-lg">
                <img
                  src={FrameLandscape}
                  alt="Landscape Preview"
                  className="object-cover w-full h-full rounded-lg"
                />
              </div>
              <span className="mt-2 text-sm md:text-base text-gray-700 font-medium">
                Landscape
              </span>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-24 h-36 md:w-28 md:h-44 flex items-center justify-center border-2 border-pink-400 rounded-lg">
                <img
                  src={FramePortrait}
                  alt="Portrait Preview"
                  className="object-cover w-full h-full rounded-lg"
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

      {step === "camera" && orientation === "landscape" && (
        <div className="flex flex-col items-center gap-6">
          <h2 className="text-2xl font-bold text-indigo-700">
            Snap Your Landscape Photo
          </h2>

          <div className="relative w-[640px] h-[480px] overflow-hidden shadow-lg border-2 border-pink-400 rounded-lg">
            <div className="flex w-full h-full">
              {photos[0] ? (
                <img
                  src={photos[0]}
                  alt="Take1"
                  className="w-1/2 h-full object-cover rounded-lg"
                />
              ) : (
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/png"
                  mirrored={true}
                  videoConstraints={{
                    facingMode: "user",
                    width: 320,
                    height: 480,
                  }}
                  className="w-1/2 h-full object-cover rounded-lg"
                />
              )}

              {!photos[0] ? (
                <div className="w-1/2 h-full flex items-center justify-center text-gray-400">
                  Waiting...
                </div>
              ) : photos[1] ? (
                <img
                  src={photos[1]}
                  alt="Take2"
                  className="w-1/2 h-full object-cover rounded-lg"
                />
              ) : (
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/png"
                  mirrored={true}
                  videoConstraints={{
                    facingMode: "user",
                    width: 320,
                    height: 480,
                  }}
                  className="w-1/2 h-full object-cover rounded-lg"
                />
              )}
            </div>

            <img
              src={FrameLandscape}
              alt="Frame"
              className="absolute top-0 left-0 w-full h-full pointer-events-none rounded-lg"
            />

            {landscapeTimer !== null && (
              <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-50 text-white text-4xl px-6 py-2 rounded-xl">
                {landscapeTimer}
              </div>
            )}
          </div>

          <div className="flex gap-4 mt-4">
            {photos.length < 2 && (
              <button
                className="px-5 py-2 bg-indigo-500 text-white rounded-lg shadow hover:bg-indigo-600 transition"
                onClick={startLandscapeTimer}
              >
                {photos.length === 0 ? "Snap Now" : "Snap Now"}
              </button>
            )}

            {photos.length === 1 && (
              <button
                className="px-5 py-2 bg-purple-400 text-white rounded-lg shadow hover:bg-purple-500 transition"
                onClick={() => setPhotos([])}
              >
                Retake
              </button>
            )}

            {photos.length === 2 && (
              <button
                className="px-5 py-2 bg-purple-400 text-white rounded-lg shadow hover:bg-purple-500 transition"
                onClick={() => {
                  setPhotos([photos[0]]);
                  setStep("camera");
                }}
              >
                Retake
              </button>
            )}

            {photos.length === 0 && (
              <button
                className="px-5 py-2 bg-gray-300 text-gray-700 rounded-lg shadow hover:bg-gray-400 transition"
                onClick={resetAll}
              >
                Back
              </button>
            )}
          </div>
        </div>
      )}

      {step === "camera" && orientation === "portrait" && (
        <div className="flex flex-col items-center gap-6">
          <h2 className="text-2xl font-bold text-indigo-700">
            Snap Your Portrait Photo
          </h2>

          <div className="relative w-[315px] h-[480px] overflow-hidden shadow-lg border-2 border-pink-400 rounded-lg">
            {photo ? (
              <img
                src={photo}
                alt="Portrait"
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/png"
                mirrored={true}
                videoConstraints={{
                  facingMode: "user",
                  width: 315,
                  height: 480,
                }}
                className="w-full h-full object-cover rounded-lg"
              />
            )}

            <img
              src={FramePortrait}
              alt="Frame"
              className="absolute top-0 left-0 w-full h-full pointer-events-none rounded-lg"
            />

            {timer !== null && (
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 
                              bg-black bg-opacity-50 text-white text-6xl font-bold px-8 py-4 rounded-2xl">
                {timer}
              </div>
            )}
          </div>

          <div className="flex gap-4 mt-4">
            {!photo && (
              <button
                className="px-5 py-2 bg-indigo-500 text-white rounded-lg shadow hover:bg-indigo-600 transition"
                onClick={startPortraitTimer}
              >
                Snap Now
              </button>
            )}

            {photo && (
              <button
                className="px-5 py-2 bg-purple-400 text-white rounded-lg shadow hover:bg-purple-500 transition"
                onClick={resetPhoto}
              >
                Retake
              </button>
            )}

            <button
              className="px-5 py-2 bg-gray-300 text-gray-700 rounded-lg shadow hover:bg-gray-400 transition"
              onClick={resetAll}
            >
              Back
            </button>
          </div>
        </div>
      )}

      {step === "preview" && (
        <div className="flex flex-col items-center gap-6">
          <h2 className="text-2xl font-bold text-purple-700">Preview</h2>

          {orientation === "landscape" && photos.length === 2 && (
            <div className="relative w-[640px] h-[480px] flex shadow-lg">
              <img
                src={photos[0]}
                alt="Take1"
                className="w-1/2 h-full object-cover"
              />
              <img
                src={photos[1]}
                alt="Take2"
                className="w-1/2 h-full object-cover"
              />
              <img
                src={FrameLandscape}
                alt="Frame"
                className="absolute top-0 left-0 w-full h-full pointer-events-none"
              />
            </div>
          )}

          {orientation === "portrait" && photo && (
            <div className="relative w-[315px] h-[480px] shadow-lg">
              <img
                src={photo}
                alt="Portrait"
                className="w-full h-full object-cover"
              />
              <img
                src={FramePortrait}
                alt="Frame"
                className="absolute top-0 left-0 w-full h-full pointer-events-none"
              />
            </div>
          )}

          <div className="flex gap-4 mt-4">
            <button
              className="px-6 py-2 bg-purple-500 text-white rounded-lg shadow hover:bg-purple-600 transition"
              onClick={() => {
                setPhoto(null);
                setPhotos([]);
                setStep("camera");
              }}
            >
              Retake
            </button>
            <button
              className="px-6 py-2 bg-indigo-500 text-white rounded-lg shadow hover:bg-indigo-600 transition"
              onClick={() => {
                downloadPhotos();
                resetAll();
              }}
            >
              Download
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

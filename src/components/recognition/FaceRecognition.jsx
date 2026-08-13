import { useCallback, useEffect, useRef, useState } from "react";

import { recognizeAttendance } from "../../services/attendanceRecognitionApi";

const RECOGNITION_INTERVAL = 2500;

function FaceRecognition({
  sessionId,
  sessionStatus,
  totalStudents,
  presentStudents,
  onRecognitionResult,
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  // Prevent multiple recognition requests
  const recognitionInProgressRef = useRef(false);

  // Controls automatic loop
  const recognitionRunningRef = useRef(false);

  // Stores timeout ID
  const timeoutRef = useRef(null);

  // Students whose success message
  // has already been displayed
  const announcedStudentsRef = useRef(new Set());

  const [cameraActive, setCameraActive] = useState(false);

  const [autoRecognition, setAutoRecognition] = useState(false);

  const [processing, setProcessing] = useState(false);

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");

  // ==========================================================
  // STOP AUTOMATIC RECOGNITION
  // ==========================================================

  const stopAutomaticRecognition = useCallback(() => {
    recognitionRunningRef.current = false;

    setAutoRecognition(false);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);

      timeoutRef.current = null;
    }
  }, []);

  // ==========================================================
  // START CAMERA
  // ==========================================================

  async function startCamera() {
    try {
      setError("");

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
        },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      setCameraActive(true);
    } catch (error) {
      console.error("Camera access failed:", error);

      setError("Unable to access camera. Please allow camera permission.");
    }
  }

  // ==========================================================
  // STOP CAMERA
  // ==========================================================

  const stopCamera = useCallback(() => {
    stopAutomaticRecognition();

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.stop();
      });

      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setCameraActive(false);
  }, [stopAutomaticRecognition]);

  // ==========================================================
  // CAPTURE FRAME
  // ==========================================================

  const captureFrame = useCallback(() => {
    const video = videoRef.current;

    const canvas = canvasRef.current;

    if (!video || !canvas) {
      throw new Error("Camera is not ready.");
    }

    if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
      throw new Error("Camera frame is not ready.");
    }

    if (video.videoWidth === 0 || video.videoHeight === 0) {
      throw new Error("Camera frame has invalid dimensions.");
    }

    canvas.width = video.videoWidth;

    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("Could not capture image."));

            return;
          }

          resolve(blob);
        },
        "image/jpeg",
        0.85,
      );
    });
  }, []);

  // ==========================================================
  // PROCESS ONE RECOGNITION REQUEST
  // ==========================================================

  const processRecognition = useCallback(async () => {
    // --------------------------------------------------------
    // Session validation
    // --------------------------------------------------------

    if (sessionStatus !== "ACTIVE") {
      stopAutomaticRecognition();

      return;
    }

    // --------------------------------------------------------
    // Camera validation
    // --------------------------------------------------------

    if (!cameraActive) {
      return;
    }

    // --------------------------------------------------------
    // Session ID validation
    // --------------------------------------------------------

    if (!sessionId) {
      setError("No active attendance session found.");

      stopAutomaticRecognition();

      return;
    }

    // --------------------------------------------------------
    // Prevent overlapping requests
    // --------------------------------------------------------

    if (recognitionInProgressRef.current) {
      return;
    }

    try {
      recognitionInProgressRef.current = true;

      setProcessing(true);

      setError("");

      // ------------------------------------------------------
      // Capture frame
      // ------------------------------------------------------

      const imageBlob = await captureFrame();

      // ------------------------------------------------------
      // Send frame to backend
      // ------------------------------------------------------

      const result = await recognizeAttendance(sessionId, imageBlob);

      console.log("Recognition response:", result);

      // ------------------------------------------------------
      // Send result to parent
      // ------------------------------------------------------

      if (onRecognitionResult) {
        onRecognitionResult(result);
      }

      // ------------------------------------------------------
      // Process recognition result
      // ------------------------------------------------------

      if (result.recognized) {
        const recognizedStudents =
          result.students?.filter((item) => item.recognized && item.student) ||
          [];

        // ----------------------------------------------------
        // Newly marked students
        // ----------------------------------------------------

        const newlyMarkedStudents = recognizedStudents.filter(
          (item) => item.attendance_marked,
        );

        if (newlyMarkedStudents.length > 0) {
          const newNames = newlyMarkedStudents
            .filter((item) => {
              const studentId = item.student.id;

              if (announcedStudentsRef.current.has(studentId)) {
                return false;
              }

              announcedStudentsRef.current.add(studentId);

              return true;
            })
            .map((item) => item.student.name);

          if (newNames.length > 0) {
            setMessage(`Attendance marked: ${newNames.join(", ")}`);
          }
        } else {
          // --------------------------------------------------
          // Already recognized
          // --------------------------------------------------

          const names = recognizedStudents.map((item) => item.student.name);

          if (names.length > 0) {
            setMessage(`Recognized: ${names.join(", ")}`);
          }
        }
      } else {
        setMessage("No recognized student in current frame.");
      }
    } catch (error) {
      console.error("Recognition failed:", error);

      // Important:
      // A failed frame should NOT stop
      // automatic recognition.

      setError(error.message || "Face recognition failed.");
    } finally {
      recognitionInProgressRef.current = false;

      setProcessing(false);
    }
  }, [
    sessionId,
    sessionStatus,
    cameraActive,
    captureFrame,
    onRecognitionResult,
    stopAutomaticRecognition,
  ]);

  // ==========================================================
  // AUTOMATIC RECOGNITION LOOP
  // ==========================================================

  const runRecognitionLoop = useCallback(async () => {
    // --------------------------------------------------------
    // Check whether loop is still active
    // --------------------------------------------------------

    if (!recognitionRunningRef.current) {
      return;
    }

    // --------------------------------------------------------
    // Check session
    // --------------------------------------------------------

    if (sessionStatus !== "ACTIVE") {
      stopAutomaticRecognition();

      return;
    }

    // --------------------------------------------------------
    // Check camera
    // --------------------------------------------------------

    if (!cameraActive) {
      stopAutomaticRecognition();

      return;
    }

    // --------------------------------------------------------
    // Check if everyone is present
    // --------------------------------------------------------

    if (totalStudents > 0 && presentStudents >= totalStudents) {
      setMessage("All students are already present.");

      stopAutomaticRecognition();

      return;
    }

    // --------------------------------------------------------
    // Prevent overlapping request
    // --------------------------------------------------------

    if (!recognitionInProgressRef.current) {
      await processRecognition();
    }

    // --------------------------------------------------------
    // Check again after request
    // --------------------------------------------------------

    if (!recognitionRunningRef.current) {
      return;
    }

    if (sessionStatus !== "ACTIVE") {
      stopAutomaticRecognition();

      return;
    }

    // --------------------------------------------------------
    // Schedule next recognition
    // --------------------------------------------------------

    timeoutRef.current = setTimeout(() => {
      runRecognitionLoop();
    }, RECOGNITION_INTERVAL);
  }, [
    sessionStatus,
    cameraActive,
    totalStudents,
    presentStudents,
    processRecognition,
    stopAutomaticRecognition,
  ]);

  // ==========================================================
  // START AUTOMATIC RECOGNITION
  // ==========================================================

  function startAutomaticRecognition() {
    if (!cameraActive) {
      setError("Please start the camera first.");

      return;
    }

    if (sessionStatus !== "ACTIVE") {
      setError("Attendance session is not active.");

      return;
    }

    if (!sessionId) {
      setError("No active attendance session found.");

      return;
    }

    if (totalStudents > 0 && presentStudents >= totalStudents) {
      setMessage("All students are already present.");

      return;
    }

    setError("");

    setMessage("Automatic recognition started.");

    recognitionRunningRef.current = true;

    setAutoRecognition(true);

    runRecognitionLoop();
  }

  // ==========================================================
  // SESSION STATUS WATCHER
  // ==========================================================

  useEffect(() => {
    if (sessionStatus !== "ACTIVE") {
      stopAutomaticRecognition();
    }
  }, [sessionStatus, stopAutomaticRecognition]);

  // ==========================================================
  // ALL STUDENTS PRESENT WATCHER
  // ==========================================================

  useEffect(() => {
    if (totalStudents > 0 && presentStudents >= totalStudents) {
      stopAutomaticRecognition();

      setMessage("All students have been marked present.");
    }
  }, [totalStudents, presentStudents, stopAutomaticRecognition]);

  // ==========================================================
  // CLEANUP ON COMPONENT UNMOUNT
  // ==========================================================

  useEffect(() => {
    return () => {
      recognitionRunningRef.current = false;

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);

        timeoutRef.current = null;
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => {
          track.stop();
        });

        streamRef.current = null;
      }
    };
  }, []);

  // ==========================================================
  // UI
  // ==========================================================

  return (
    <div className="face-recognition">
      <div className="recognition-header">
        <div>
          <h3>Face Recognition</h3>

          <p>
            Automatically recognize enrolled students from the classroom camera.
          </p>
        </div>
      </div>

      {/* CAMERA */}

      <div className="recognition-camera">
        {!cameraActive && (
          <div className="camera-placeholder">
            <span>📷</span>

            <p>Camera is not active</p>
          </div>
        )}

        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={cameraActive ? "camera-video active" : "camera-video"}
        />
      </div>

      {/* HIDDEN CANVAS */}

      <canvas
        ref={canvasRef}
        style={{
          display: "none",
        }}
      />

      {/* RUNNING STATUS */}

      {autoRecognition && (
        <div className="recognition-running">
          <span className="recognition-dot">●</span>
          Automatic recognition is running
        </div>
      )}

      {/* PROCESSING */}

      {processing && (
        <div className="recognition-processing">
          Processing current frame...
        </div>
      )}

      {/* ERROR */}

      {error && <div className="form-message error">{error}</div>}

      {/* MESSAGE */}

      {message && <div className="form-message success">{message}</div>}

      {/* CONTROLS */}

      <div className="recognition-controls">
        {!cameraActive ? (
          <button
            className="primary-button"
            onClick={startCamera}
            disabled={sessionStatus !== "ACTIVE"}
          >
            Start Camera
          </button>
        ) : (
          <>
            {!autoRecognition ? (
              <button
                className="primary-button"
                onClick={startAutomaticRecognition}
                disabled={sessionStatus !== "ACTIVE"}
              >
                Start Automatic Recognition
              </button>
            ) : (
              <button
                className="danger-button"
                onClick={stopAutomaticRecognition}
              >
                Stop Automatic Recognition
              </button>
            )}

            <button
              className="secondary-button"
              onClick={stopCamera}
              disabled={processing}
            >
              Stop Camera
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default FaceRecognition;

import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { enrollStudentFace } from "../services/studentsApi";

function FaceEnrollment() {
  const location = useLocation();
  const navigate = useNavigate();

  const student = location.state?.student;

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const [images, setImages] = useState([]);

  const [cameraOpen, setCameraOpen] = useState(false);

  const [error, setError] = useState("");

  const [isEnrolling, setIsEnrolling] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (cameraOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;

      videoRef.current.play().catch((error) => {
        console.error("Video playback failed:", error);
      });
    }
  }, [cameraOpen]);

  // ==========================================================
  // STOP CAMERA
  // ==========================================================

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());

      streamRef.current = null;
    }

    setCameraOpen(false);
  }

  // ==========================================================
  // CLEAN CAMERA WHEN PAGE IS CLOSED
  // ==========================================================

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // ==========================================================
  // START CAMERA
  // ==========================================================

  async function startCamera() {
    try {
      setError("");

      if (images.length >= 20) {
        setError("Maximum 20 images are allowed.");
        return;
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        setError("Camera access is not supported by this browser.");
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
        },
        audio: false,
      });

      streamRef.current = stream;

      setCameraOpen(true);
    } catch (error) {
      console.error("Camera access failed:", error);

      setError(
        "Unable to access camera. Please allow camera permission and try again.",
      );
    }
  }
  // ==========================================================
  // CAPTURE PHOTO
  // ==========================================================

  function capturePhoto() {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video) {
      setError("Camera is not available.");
      return;
    }

    if (!video.srcObject) {
      setError("Camera stream is not available.");
      return;
    }

    if (
      video.readyState < 2 ||
      video.videoWidth === 0 ||
      video.videoHeight === 0
    ) {
      setError("Camera is still starting. Please wait a moment and try again.");

      return;
    }

    if (images.length >= 20) {
      setError("Maximum 20 images are allowed.");

      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    if (!context) {
      setError("Could not initialize image capture.");

      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setError("Could not capture image.");

          return;
        }

        const capturedFile = new File([blob], `camera-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });

        setImages((previousImages) => [...previousImages, capturedFile]);

        setError("");
      },
      "image/jpeg",
      0.9,
    );
  }

  // ==========================================================
  // HANDLE DEVICE IMAGES
  // ==========================================================

  function handleImageChange(event) {
    const selectedFiles = Array.from(event.target.files || []);

    setError("");

    if (selectedFiles.length === 0) {
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    const invalidFile = selectedFiles.find(
      (file) => !allowedTypes.includes(file.type),
    );

    if (invalidFile) {
      setError("Only JPG, PNG and WEBP images are allowed.");

      return;
    }

    if (images.length + selectedFiles.length > 20) {
      setError(`You can add only ${20 - images.length} more image(s).`);

      return;
    }

    setImages((previousImages) => [...previousImages, ...selectedFiles]);

    // Allow selecting the same files again.
    event.target.value = "";
  }

  // ==========================================================
  // REMOVE IMAGE
  // ==========================================================

  function removeImage(indexToRemove) {
    setImages((previousImages) =>
      previousImages.filter((_, index) => index !== indexToRemove),
    );
  }

  // ==========================================================
  // CLEAR IMAGES
  // ==========================================================

  function clearImages() {
    setImages([]);
    setError("");
  }

  // ==========================================================
  // START ENROLLMENT
  // ==========================================================

  async function handleEnrollment() {
    setError("");
    setSuccessMessage("");

    if (images.length === 0) {
      setError("Please add at least one image.");

      return;
    }

    if (images.length < 5) {
      setError("Please add at least 5 images for enrollment.");

      return;
    }

    if (images.length > 20) {
      setError("Maximum 20 images are allowed.");

      return;
    }

    try {
      setIsEnrolling(true);

      stopCamera();

      const result = await enrollStudentFace(student.id, images);

      console.log("Face enrollment response:", result);

      // ======================================================
      // SUCCESS
      // ======================================================

      setSuccessMessage(
        result.message || "Face enrollment completed successfully.",
      );

      setImages([]);
    } catch (error) {
      console.error("Face enrollment failed:", error);

      // ======================================================
      // BACKEND ENROLLMENT REJECTION
      // ======================================================

      if (error.data) {
        const data = error.data;

        let message = data.message || "Face enrollment was rejected.";

        // -----------------------------------------------
        // Add failed image information
        // -----------------------------------------------

        if (data.failed_images_count > 0) {
          message +=
            ` ${data.failed_images_count} ` + `image(s) failed validation.`;
        }

        // -----------------------------------------------
        // Show how many valid images were received
        // -----------------------------------------------

        if (
          data.valid_images !== undefined &&
          data.minimum_required !== undefined
        ) {
          message += ` Valid images: ${data.valid_images}/${data.minimum_required}.`;
        }

        setError(message);
      } else {
        // =================================================
        // NETWORK / UNKNOWN ERROR
        // =================================================

        setError(error.message || "Face enrollment failed. Please try again.");
      }
    } finally {
      setIsEnrolling(false);
    }
  }

  // ==========================================================
  // STUDENT NOT FOUND
  // ==========================================================

  if (!student) {
    return (
      <div className="enrollment-container">
        <div className="form-message error">
          No student selected for face enrollment.
        </div>

        <button
          className="secondary-button"
          onClick={() => navigate("/students")}
        >
          Back to Students
        </button>
      </div>
    );
  }

  // ==========================================================
  // UI
  // ==========================================================

  return (
    <div className="enrollment-container">
      {/* ================================================== */}
      {/* HEADER */}
      {/* ================================================== */}

      <div className="enrollment-header">
        <div>
          <button
            className="back-button"
            onClick={() => {
              stopCamera();
              navigate("/students");
            }}
          >
            ← Back to Students
          </button>

          <h1>Face Enrollment</h1>

          <p>Enroll face data for the selected student.</p>
        </div>
      </div>

      {/* ================================================== */}
      {/* STUDENT INFORMATION */}
      {/* ================================================== */}

      <div className="enrollment-student-card">
        <div>
          <span className="info-label">Student</span>

          <strong>{student.name}</strong>
        </div>

        <div>
          <span className="info-label">Roll Number</span>

          <strong>{student.roll_number || "-"}</strong>
        </div>

        <div>
          <span className="info-label">Department</span>

          <strong>{student.department || "-"}</strong>
        </div>
      </div>

      {/* ================================================== */}
      {/* ADD IMAGES */}
      {/* ================================================== */}

      <div className="enrollment-card">
        <h2>Add Face Images</h2>

        <p className="enrollment-description">
          You can select existing images from your device or capture new images
          using your camera.
        </p>

        <div className="enrollment-methods">
          {/* ============================================ */}
          {/* DEVICE */}
          {/* ============================================ */}

          <label htmlFor="face-images" className="method-card">
            <div className="method-icon">📁</div>

            <strong>Select from Device</strong>

            <span>Choose existing photos</span>

            <span>JPG, PNG or WEBP</span>
          </label>

          <input
            id="face-images"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleImageChange}
            hidden
          />

          {/* ============================================ */}
          {/* CAMERA */}
          {/* ============================================ */}

          <button
            type="button"
            className="method-card"
            onClick={cameraOpen ? stopCamera : startCamera}
          >
            <div className="method-icon">📷</div>

            <strong>
              {cameraOpen ? "Close Camera" : "Capture with Camera"}
            </strong>

            <span>Take photos directly</span>

            <span>Use your webcam</span>
          </button>
        </div>

        {/* ================================================= */}
        {/* CAMERA */}
        {/* ================================================= */}

        {cameraOpen && (
          <div className="camera-section">
            <div className="camera-preview">
              <video ref={videoRef} autoPlay playsInline muted />
            </div>

            <div className="camera-controls">
              <button
                type="button"
                className="primary-button"
                onClick={capturePhoto}
              >
                📷 Capture Photo
              </button>

              <button
                type="button"
                className="secondary-button"
                onClick={stopCamera}
              >
                Close Camera
              </button>
            </div>

            <p className="camera-count">{images.length} / 20 images</p>
          </div>
        )}

        {/* ================================================= */}
        {/* ERROR */}
        {/* ================================================= */}

        {error && <div className="form-message error">{error}</div>}

        {/* ================================================= */}
        {/* SUCCESS */}
        {/* ================================================= */}

        {successMessage && (
          <div className="form-message success">{successMessage}</div>
        )}
      </div>

      {/* ================================================== */}
      {/* IMAGE PREVIEW */}
      {/* ================================================== */}

      {images.length > 0 && (
        <div className="enrollment-card">
          <div className="preview-header">
            <div>
              <h2>Selected Images</h2>

              <p>{images.length} / 20 images selected</p>
            </div>

            <button className="secondary-button" onClick={clearImages}>
              Clear All
            </button>
          </div>

          <div className="image-preview-grid">
            {images.map((image, index) => (
              <ImagePreview
                key={`${image.name}-${index}`}
                image={image}
                index={index}
                onRemove={removeImage}
              />
            ))}
          </div>

          <div className="enrollment-actions">
            <button
              className="primary-button"
              onClick={handleEnrollment}
              disabled={isEnrolling}
            >
              {isEnrolling ? "Enrolling..." : "Start Face Enrollment"}
            </button>
          </div>
        </div>
      )}

      {/* ================================================== */}
      {/* HIDDEN CANVAS */}
      {/* ================================================== */}

      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
}

// ============================================================
// IMAGE PREVIEW COMPONENT
// ============================================================

function ImagePreview({ image, index, onRemove }) {
  const [preview, setPreview] = useState("");

  useEffect(() => {
    const objectUrl = URL.createObjectURL(image);

    setPreview(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [image]);

  return (
    <div className="image-preview">
      {preview && <img src={preview} alt={`Face ${index + 1}`} />}

      <button className="remove-image-button" onClick={() => onRemove(index)}>
        ×
      </button>

      <span>{index + 1}</span>
    </div>
  );
}

export default FaceEnrollment;

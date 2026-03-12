import { useState, useEffect, useRef } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Required spec for Vite + react-pdf
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PresentationSectionProps {
  file: File | string | null;
  intervalMs: number;
  onDoubleClick?: () => void;
}

export function PresentationSection({
  file,
  intervalMs,
  onDoubleClick,
}: PresentationSectionProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [isPaused, setIsPaused] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(1000); // Default arbitrary width
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
    setPageNumber(1);
  }

  // Handle Resize for perfect PDF fitting
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        // We calculate max width available to fill the 70% screen area perfectly
        setContainerWidth(containerRef.current.clientWidth);
      }
    };

    // Initial size
    handleResize();

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [file]);

  // Handle Carousel Timer
  useEffect(() => {
    if (!file || numPages === 0 || isPaused) return;

    const interval = setInterval(() => {
      setPageNumber((prevPage) => {
        if (prevPage >= numPages) {
          return 1; // Loop back to start
        }
        return prevPage + 1;
      });
    }, intervalMs);

    return () => clearInterval(interval);
  }, [file, numPages, intervalMs, isPaused]);

  // Auto-hide controls after 3 seconds
  useEffect(() => {
    if (showControls) {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [showControls, pageNumber]);

  const goToPrevious = () => {
    setPageNumber(prev => prev > 1 ? prev - 1 : numPages);
    setShowControls(true);
  };

  const goToNext = () => {
    setPageNumber(prev => prev < numPages ? prev + 1 : 1);
    setShowControls(true);
  };

  const togglePause = () => {
    setIsPaused(!isPaused);
    setShowControls(true);
  };

  if (!file) {
    return (
      <div
        style={{
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#444",
        }}
      >
        <h3>No Presentation Uploaded</h3>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#eee",
        overflow: "hidden",
        position: "relative",
      }}
      onDoubleClick={onDoubleClick}
      onMouseMove={() => setShowControls(true)}
    >
      <Document
        file={file}
        onLoadSuccess={onDocumentLoadSuccess}
        loading={<div style={{ color: "#333" }}>Cargando Presentación...</div>}
        error={<div style={{ color: "#ff4444" }}>Error al cargar PDF</div>}
      >
        <div className="fade-in" key={pageNumber}>
          <Page
            pageNumber={pageNumber}
            width={containerWidth}
            renderTextLayer={false}
            renderAnnotationLayer={false}
          />
        </div>
      </Document>

      {/* Controles de navegación */}
      {numPages > 0 && (
        <div
          style={{
            position: "absolute",
            bottom: "20px",
            left: "50%",
            transform: "translateX(-50%)",
            background: "rgba(0,0,0,0.7)",
            borderRadius: "10px",
            padding: "10px 20px",
            display: "flex",
            alignItems: "center",
            gap: "15px",
            opacity: showControls ? 1 : 0,
            transition: "opacity 0.3s",
            pointerEvents: showControls ? "auto" : "none",
          }}
        >
          <button
            onClick={goToPrevious}
            style={{
              background: "transparent",
              border: "none",
              color: "#fff",
              fontSize: "20px",
              cursor: "pointer",
              padding: "5px 10px",
            }}
            title="Anterior"
          >
            ◀
          </button>

          <button
            onClick={togglePause}
            style={{
              background: "transparent",
              border: "none",
              color: "#fff",
              fontSize: "20px",
              cursor: "pointer",
              padding: "5px 10px",
            }}
            title={isPaused ? "Reproducir" : "Pausar"}
          >
            {isPaused ? "▶" : "⏸"}
          </button>

          <span style={{ color: "#fff", fontSize: "14px", minWidth: "60px", textAlign: "center" }}>
            {pageNumber} / {numPages}
          </span>

          <button
            onClick={goToNext}
            style={{
              background: "transparent",
              border: "none",
              color: "#fff",
              fontSize: "20px",
              cursor: "pointer",
              padding: "5px 10px",
            }}
            title="Siguiente"
          >
            ▶
          </button>
        </div>
      )}
    </div>
  );
}

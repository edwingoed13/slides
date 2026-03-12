import { useState, useEffect, useRef } from "react";
import { VideoSection } from "./components/VideoSection";
import { PresentationSection } from "./components/PresentationSection";

function App() {
  // Recuperar configuración guardada
  const loadConfig = () => {
    const config = localStorage.getItem("slides_config");
    if (config) {
      try {
        return JSON.parse(config);
      } catch (e) {
        console.error("Error loading config:", e);
      }
    }
    return {};
  };

  const savedConfig = loadConfig();

  const [videoUrls, setVideoUrls] = useState<string[]>(() => {
    // Primero intentar recuperar de la configuración guardada
    if (savedConfig.videoUrls && savedConfig.videoUrls.length > 0) {
      return savedConfig.videoUrls;
    }

    // Si no, buscar videos locales
    const mp4Modules = import.meta.glob("/public/*.mp4");
    const base = import.meta.env.BASE_URL || "/";
    return Object.keys(mp4Modules).map((path) => {
      const fileName = path.replace("/public/", "");
      return (base.endsWith('/') ? base : base + '/') + fileName;
    });
  });

  const [currentVideoInput, setCurrentVideoInput] = useState("");
  const [currentVideoIndex, setCurrentVideoIndex] = useState(savedConfig.currentVideoIndex || 0);
  const [pdfFile, setPdfFile] = useState<File | string | null>(
    savedConfig.pdfFile || ((import.meta.env.BASE_URL || "/") + "diapos.pdf").replace(/\/+/g, "/"),
  );
  const [intervalMs, setIntervalMs] = useState(savedConfig.intervalMs || 5000);
  const [videoWidth, setVideoWidth] = useState(savedConfig.videoWidth || 30);
  const [showControlPanel, setShowControlPanel] = useState(
    savedConfig.showControlPanel !== undefined ? savedConfig.showControlPanel : true
  );

  // Guardar toda la configuración cuando cambie
  useEffect(() => {
    const config = {
      videoUrls,
      currentVideoIndex,
      pdfFile: typeof pdfFile === 'string' ? pdfFile : null,
      intervalMs,
      videoWidth,
      showControlPanel,
    };
    localStorage.setItem("slides_config", JSON.stringify(config));
  }, [videoUrls, currentVideoIndex, pdfFile, intervalMs, videoWidth, showControlPanel]);

  // Sistema de redimensionamiento de paneles (Drag to resize)
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !containerRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      const newWidthPercent =
        ((e.clientX - containerRect.left) / containerRect.width) * 100;

      // Limitar entre 10% y 90%
      if (newWidthPercent > 10 && newWidthPercent < 90) {
        setVideoWidth(newWidthPercent);
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    } else {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging]);

  const handleTripleClick = (e: React.MouseEvent) => {
    if (e.detail === 3) {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch((err) => {
          console.error(
            `Error intentando abrir pantalla completa: ${err.message}`,
          );
        });
      } else {
        document.exitFullscreen();
      }
    }
  };

  return (
    <div
      className="app-container"
      ref={containerRef}
      onClick={handleTripleClick}
      style={{
        display: "flex",
        width: "100vw",
        height: "100vh",
        position: "relative",
      }}
    >
      {/* Capa invisible para evitar que el ratón quede atrapado en los videos (iframes) durante el arrastre */}
      {isDragging && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 9999,
            cursor: "col-resize",
          }}
        />
      )}

      {/* Panel Izquierdo (Video Section) ajustado dinámicamente */}
      <div
        style={{
          flex: `0 0 ${videoWidth}%`,
          position: "relative",
          background: "#000",
        }}
      >
        <VideoSection
          key={`video-${currentVideoIndex}`} // Fuerza a recrearlo desde 0
          url={videoUrls.length > 0 ? videoUrls[currentVideoIndex] : ""}
          singleVideo={videoUrls.length === 1}
          allowInteraction={showControlPanel}
          onEnded={() => {
            if (videoUrls.length > 1) {
              setCurrentVideoIndex((prev: number) => (prev + 1) % videoUrls.length);
            }
          }}
        />
      </div>

      {/* Barra separadora arrastrable */}
      <div
        onMouseDown={() => setIsDragging(true)}
        style={{
          width: "4px",
          background: isDragging ? "#4a90e2" : "rgba(255,255,255,0.1)",
          cursor: "col-resize",
          zIndex: 50,
          transition: "background 0.2s",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = "#4a90e2")}
        onMouseLeave={(e) => {
          if (!isDragging)
            e.currentTarget.style.background = "rgba(255,255,255,0.1)";
        }}
      />

      {/* Panel Derecho (Presentation Section) toma el resto */}
      <div
        onDoubleClick={() => setShowControlPanel(!showControlPanel)}
        style={{
          flex: "1",
          position: "relative",
          background: "#050505",
          overflow: "hidden",
          cursor: "pointer", // Indicador sútil para que sepa que está unida para interactuar
        }}
      >
        <PresentationSection
          file={pdfFile}
          intervalMs={intervalMs}
          onDoubleClick={() => setShowControlPanel(!showControlPanel)}
        />
      </div>

      {/* Control Panel overlay toggler */}
      <button
        style={{
          display: "none", // Ocultamos el botón porque ahora se activa mágicamente con doble-clic
          position: "absolute",
          bottom: "20px",
          right: "20px",
          zIndex: 50,
          opacity: 0.2,
        }}
        onClick={() => setShowControlPanel(!showControlPanel)}
      >
        ⚙️
      </button>

      {/* Control Panel Overlay */}
      {showControlPanel && (
        <div
          className="glass-panel fade-in"
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "600px",
            padding: "30px",
            zIndex: 100,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px",
            }}
          >
            <h2 style={{ margin: 0 }}>Screen Settings 📺</h2>
            <button
              onClick={() => setShowControlPanel(false)}
              style={{
                padding: "5px 10px",
                background: "transparent",
                border: "none",
                color: "#ccc",
              }}
            >
              ✕
            </button>
          </div>

          <div
            style={{
              marginTop: "20px",
              display: "flex",
              flexDirection: "column",
              gap: "15px",
            }}
          >
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  color: "#aaa",
                  fontSize: "0.9rem",
                }}
              >
                Add Video URL (YouTube/TikTok)
              </label>
              <div style={{ display: "flex", gap: "10px" }}>
                <input
                  type="text"
                  placeholder="https://..."
                  value={currentVideoInput}
                  onChange={(e) => setCurrentVideoInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && currentVideoInput.trim() !== "") {
                      setVideoUrls([...videoUrls, currentVideoInput.trim()]);
                      setCurrentVideoInput("");
                    }
                  }}
                />
                <button
                  className="primary"
                  onClick={() => {
                    if (currentVideoInput.trim() !== "") {
                      setVideoUrls([...videoUrls, currentVideoInput.trim()]);
                      setCurrentVideoInput("");
                    }
                  }}
                >
                  Add
                </button>
              </div>

              {/* Lista de videos */}
              {videoUrls.length > 0 && (
                <div
                  style={{
                    marginTop: "10px",
                    maxHeight: "100px",
                    overflowY: "auto",
                    background: "rgba(0,0,0,0.3)",
                    padding: "10px",
                    borderRadius: "8px",
                  }}
                >
                  {videoUrls.map((v, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: "5px",
                        color: "#ccc",
                        fontSize: "0.85rem",
                      }}
                    >
                      <span
                        style={{
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          maxWidth: "400px",
                        }}
                      >
                        {v}
                      </span>
                      <button
                        style={{
                          padding: "2px 8px",
                          fontSize: "0.8rem",
                          background: "none",
                          color: "red",
                          border: "none",
                        }}
                        onClick={() => {
                          const newUrls = videoUrls.filter(
                            (_, idx) => idx !== i,
                          );
                          setVideoUrls(newUrls);
                          if (currentVideoIndex >= newUrls.length)
                            setCurrentVideoIndex(0);
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: "flex", gap: "15px" }}>
              <div style={{ flex: 1 }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    color: "#aaa",
                    fontSize: "0.9rem",
                  }}
                >
                  Upload Presentation (PDF)
                </label>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      setPdfFile(e.target.files[0]);
                    }
                  }}
                  style={{
                    background: "transparent",
                    border: "1px dashed rgba(255,255,255,0.2)",
                    padding: "20px",
                    textAlign: "center",
                    cursor: "pointer",
                  }}
                />
              </div>

              <div style={{ width: "150px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    color: "#aaa",
                    fontSize: "0.9rem",
                  }}
                >
                  Interval (s)
                </label>
                <input
                  type="number"
                  min="3"
                  max="10"
                  value={intervalMs / 1000}
                  onChange={(e) => setIntervalMs(Number(e.target.value) * 1000)}
                />
              </div>
            </div>

            <button
              className="primary"
              onClick={() => setShowControlPanel(false)}
              style={{ marginTop: "10px" }}
            >
              Apply & Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

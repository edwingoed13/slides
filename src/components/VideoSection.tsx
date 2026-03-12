import YouTube from "react-youtube";
import { useEffect, useRef, useState } from "react";

interface VideoSectionProps {
  url: string;
  onEnded?: () => void;
  singleVideo?: boolean;
  allowInteraction?: boolean;
}

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  unMute: () => void;
  setVolume: (volume: number) => void;
  getPlayerState: () => number;
}

export function VideoSection({
  url,
  onEnded,
  singleVideo,
  allowInteraction,
}: VideoSectionProps) {
  const ytPlayerRef = useRef<YTPlayer | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [, setIsLoading] = useState(true);  // Solo para efectos, no se muestra UI
  const [hasError, setHasError] = useState(false);
  const [needsUserInteraction, setNeedsUserInteraction] = useState(false);

  const getTikTokId = () => {
    let cleanUrl = url.trim();
    if (/^\d{15,25}$/.test(cleanUrl)) return cleanUrl;
    const match = cleanUrl.match(/video\/(\d+)/);
    if (match) return match[1];
    return null;
  };

  const tkId = getTikTokId();
  const isTikTok = url.includes("tiktok.com") || tkId !== null;
  const isMp4 = url.trim().toLowerCase().endsWith(".mp4");

  const asYoutubeId = () => {
    let cleanUrl = url.trim();
    if (cleanUrl.includes("tiktok.com")) return null;

    if (cleanUrl.includes("shorts/")) {
      return cleanUrl.split("shorts/")[1]?.split("?")[0];
    }
    if (cleanUrl.includes("youtu.be/")) {
      return cleanUrl.split("youtu.be/")[1]?.split("?")[0];
    }
    return cleanUrl.split("v=")[1]?.split("&")[0] || null;
  };

  const finalYtId = asYoutubeId();

  // Efecto para TikTok timeout
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (isTikTok && !singleVideo && onEnded) {
      timer = setTimeout(() => {
        onEnded();
      }, 30000); // 30 segundos de reproducción visual
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isTikTok, singleVideo, tkId, onEnded]);

  // Efecto para intentar autoplay con sonido en videos MP4
  useEffect(() => {
    if (videoRef.current && isMp4) {
      const playVideo = async () => {
        try {
          // Primero intentamos con sonido
          videoRef.current!.muted = false;
          videoRef.current!.volume = 1.0;
          await videoRef.current!.play();
          setNeedsUserInteraction(false);
        } catch (error) {
          console.log("Autoplay con sonido bloqueado, intentando muted...");
          try {
            // Si falla, intentamos muted
            videoRef.current!.muted = true;
            await videoRef.current!.play();

            // Intentar unmute después de que empiece a reproducir
            setTimeout(() => {
              if (videoRef.current && videoRef.current.played.length > 0) {
                videoRef.current.muted = false;
                videoRef.current.volume = 1.0;
              }
            }, 500);
            setNeedsUserInteraction(false);
          } catch (mutedError) {
            console.error("Autoplay bloqueado completamente, requiere interacción del usuario");
            setNeedsUserInteraction(true);
          }
        }
        setIsLoading(false);
      };

      // Intentar reproducir inmediatamente
      playVideo();

      // Reintentar después de un breve delay
      const retryTimeout = setTimeout(playVideo, 1000);

      return () => clearTimeout(retryTimeout);
    }
  }, [url, isMp4]);

  // Efecto para YouTube autoplay con sonido
  useEffect(() => {
    if (ytPlayerRef.current && finalYtId) {
      // Forzar unmute y volumen después de que el video empiece
      const unmuteTries = setInterval(() => {
        if (ytPlayerRef.current) {
          try {
            ytPlayerRef.current.unMute();
            ytPlayerRef.current.setVolume(100);

            // Si el player está reproduciendo, detener intentos
            const state = ytPlayerRef.current.getPlayerState();
            if (state === 1) { // 1 = playing
              clearInterval(unmuteTries);
            }
          } catch (e) {
            // Silently fail and retry
          }
        }
      }, 500);

      return () => clearInterval(unmuteTries);
    }
  }, [finalYtId]);

  if (!url) {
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
        <h3>No Video URL Provided</h3>
      </div>
    );
  }

  if (hasError) {
    return (
      <div
        style={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "#ff4444",
          padding: "20px",
          textAlign: "center",
        }}
      >
        <h3>Error al cargar video</h3>
        <p style={{ color: "#888", marginTop: "10px" }}>{url}</p>
        <button
          onClick={() => {
            setHasError(false);
            setIsLoading(true);
          }}
          style={{
            marginTop: "20px",
            padding: "10px 20px",
            background: "#333",
            color: "#fff",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          Reintentar
        </button>
      </div>
    );
  }

  // Función para manejar el click cuando se requiere interacción
  const handleUserInteraction = () => {
    if (videoRef.current && isMp4) {
      videoRef.current.play().then(() => {
        videoRef.current!.muted = false;
        videoRef.current!.volume = 1.0;
        setNeedsUserInteraction(false);
      });
    } else if (ytPlayerRef.current && finalYtId) {
      try {
        ytPlayerRef.current.playVideo();
        ytPlayerRef.current.unMute();
        ytPlayerRef.current.setVolume(100);
        setNeedsUserInteraction(false);
      } catch (e) {
        console.error("Error al reproducir con interacción:", e);
      }
    }
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        background: "#000",
      }}
    >
      {isMp4 ? (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            background: "#000",
            position: "relative",
            pointerEvents: allowInteraction ? "auto" : "none",
          }}
        >
          <video
            ref={videoRef}
            src={encodeURI(url)}
            autoPlay
            muted={false}
            loop={singleVideo}
            controls={allowInteraction}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
            onEnded={() => {
              if (!singleVideo && onEnded) {
                onEnded();
              }
            }}
            onLoadedData={() => setIsLoading(false)}
            onError={() => {
              setHasError(true);
              setIsLoading(false);
            }}
            playsInline
          />
        </div>
      ) : isTikTok ? (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden", // Recortar el zoom que sobrepase tu ventana del 30%
            position: "relative",
            background: "#000",
          }}
        >
          {/* FINGIMOS UN MARCO PEQUEÑITO Y LUEGO LE DAMOS ZOOM */}
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              width: "350px", // Ancho fijo pequeño para que TikTok no genere bordes blancos
              height: "650px", // Alto fijo pequeño
              // Amplificamos x3.2 para matar bordes.
              transform: "translate(-50%, -50%)",
              transformOrigin: "center center",
            }}
          >
            <iframe
              key={tkId}
              src={`https://www.tiktok.com/embed/v2/${tkId}?autoplay=1&muted=0&controls=0`}
              style={{
                width: "100%",
                height: "100%",
                border: "none",
                pointerEvents: allowInteraction ? "auto" : "none",
              }}
              allowFullScreen
              allow="autoplay; encrypted-media; clipboard-write;"
              onLoad={() => setIsLoading(false)}
            ></iframe>
          </div>
        </div>
      ) : (
        <div
          style={{
            width: "100%",
            height: "100%",
            overflow: "hidden",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            position: "relative",
          }}
        >
          {/* Capa invisible que bloquea el pause nativo pero forzadamente envía la orden de "Play" al darle clic */}
          {!allowInteraction && (
            <div
              onClick={() => {
                if (ytPlayerRef.current) {
                  ytPlayerRef.current.playVideo();
                }
              }}
              style={{
                position: "absolute",
                inset: 0,
                zIndex: 10,
                cursor: "pointer", // Para que sepas que le puedes dar click para encenderlo
              }}
            />
          )}

          <div
            style={{
              width: "100%",
              height: "100%",
              transform: "scale(1.05)",
              pointerEvents: allowInteraction ? "auto" : "none", // Bloquea todo intento de clic para evitar que pausen el video de YouTube
            }}
          >
            <YouTube
              videoId={finalYtId || ""}
              onReady={(e) => {
                ytPlayerRef.current = e.target;
                setIsLoading(false);
                // Forzar reproducción y sonido inmediatamente
                setTimeout(() => {
                  try {
                    e.target.playVideo();
                    e.target.unMute();
                    e.target.setVolume(100);
                  } catch (error) {
                    console.log("Reintentando autoplay de YouTube...");
                    // Reintentar con mute primero
                    try {
                      e.target.mute();
                      e.target.playVideo();
                      // Luego unmute
                      setTimeout(() => {
                        e.target.unMute();
                        e.target.setVolume(100);
                      }, 1000);
                    } catch (e2) {
                      setNeedsUserInteraction(true);
                    }
                  }
                }, 100);
              }}
              opts={{
                width: "100%",
                height: "100%",
                playerVars: {
                  autoplay: 1,
                  controls: allowInteraction ? 1 : 0,
                  mute: 0, // Intentar con sonido desde el principio
                  origin: window.location.origin,
                  loop: singleVideo ? 1 : 0,
                  playlist: singleVideo && finalYtId ? finalYtId : undefined,
                  rel: 0, // No mostrar videos relacionados
                  modestbranding: 1, // Ocultar logo de YouTube
                  fs: 0, // No permitir fullscreen desde YouTube
                  iv_load_policy: 3, // No mostrar anotaciones
                  playsinline: 1, // Reproducir inline en móviles
                  enablejsapi: 1, // Habilitar API de JavaScript
                },
              }}
              onEnd={(e) => {
                if (singleVideo) {
                  e.target.playVideo();
                } else if (onEnded) {
                  onEnded();
                }
              }}
              style={{ width: "100%", height: "100%" }}
            />
          </div>
        </div>
      )}

      {/* Overlay de Click para reproducir cuando autoplay está bloqueado */}
      {needsUserInteraction && (
        <div
          onClick={handleUserInteraction}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0, 0, 0, 0.8)",
            cursor: "pointer",
            zIndex: 100,
          }}
        >
          <div
            style={{
              background: "rgba(255, 255, 255, 0.1)",
              border: "2px solid rgba(255, 255, 255, 0.3)",
              borderRadius: "50%",
              width: "80px",
              height: "80px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "20px",
            }}
          >
            <span style={{ color: "#fff", fontSize: "40px" }}>▶</span>
          </div>
          <p style={{ color: "#fff", fontSize: "18px", margin: 0 }}>
            Click para reproducir con sonido
          </p>
          <p style={{ color: "#aaa", fontSize: "14px", marginTop: "10px" }}>
            El navegador requiere interacción para autoplay con sonido
          </p>
        </div>
      )}
    </div>
  );
}

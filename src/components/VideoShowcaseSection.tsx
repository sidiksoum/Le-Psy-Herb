import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Video,
  Calendar,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { DecorativeMotifs } from './DecorativeMotifs';
import { useSiteContent } from '../context/ContentContext';
import { trackEvent } from '../lib/analytics';

interface VideoShowcaseSectionProps {
  onNavigateTo: (page: string) => void;
}

export const VideoShowcaseSection: React.FC<VideoShowcaseSectionProps> = ({
  onNavigateTo,
}) => {
  const { content } = useSiteContent();
  const { videoShowcase } = content;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [progress, setProgress] = useState<number>(0);
  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleTimeUpdate = () => {
      if (video.duration > 0) {
        setProgress((video.currentTime / video.duration) * 100);
      }
    };

    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('timeupdate', handleTimeUpdate);

    return () => {
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('timeupdate', handleTimeUpdate);
    };
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      trackEvent('video_play', { label: 'Accueil mockup' });
      video.play().catch(() => setIsPlaying(false));
    } else {
      video.pause();
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
    if (!video.muted) {
      trackEvent('video_unmute', { label: 'Accueil mockup' });
    }
    if (!video.muted && video.paused) {
      video.play().catch(() => setIsPlaying(false));
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video || !video.duration) return;
    const value = Number(e.target.value);
    video.currentTime = (value / 100) * video.duration;
    setProgress(value);
  };

  const handleFullscreen = (e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    if (video.requestFullscreen) {
      video.requestFullscreen().catch(() => { });
    } else if ((video as HTMLVideoElement & { webkitEnterFullscreen?: () => void }).webkitEnterFullscreen) {
      (video as HTMLVideoElement & { webkitEnterFullscreen?: () => void }).webkitEnterFullscreen?.();
    }
  };

  return (
    <section
      id="video-presentation"
      className="py-12 sm:py-16 bg-transparent relative overflow-hidden"
    >
      {/* Motifs botaniques & santé cohérents avec le reste du site */}
      <DecorativeMotifs />

      {/* Halos lumineux discrets */}
      <div className="absolute -bottom-16 left-10 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Colonne droite : Texte concis & fidèle à la charte */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <div className="rounded-3xl p-7 sm:p-10 bg-white/95 backdrop-blur-md border border-white/80 shadow-soft-md space-y-5 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-[#059669] border border-emerald-200 shadow-sm">
                <Video className="w-3.5 h-3.5 text-[#059669]" />
                <span>{videoShowcase.badge}</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold font-display text-[#0D1B3E] tracking-tight leading-tight">
                {videoShowcase.title}{' '}
                <span className="text-[#059669]">{videoShowcase.titleHighlight}</span>
              </h2>

              <p className="text-base sm:text-lg text-[#334155] font-medium leading-relaxed max-w-xl mx-auto lg:mx-0">
                {videoShowcase.description}
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3">
                <button
                  type="button"
                  onClick={() => onNavigateTo('prestations')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs sm:text-sm shadow-sm hover:shadow-glow-action transition-all cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#8EE061]" />
                  <span>{videoShowcase.primaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigateTo('rendez-vous')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#0D1B3E] border border-emerald-200 font-bold text-xs sm:text-sm transition-colors cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-[#059669]" />
                  <span>{videoShowcase.secondaryCtaLabel}</span>
                </button>
              </div>
            </div>
          </motion.div>
          {/* Colonne gauche : Mockup smartphone vertical */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5 flex justify-center"
          >
            <div className="relative w-full max-w-[290px] sm:max-w-[315px]">
              {/* Boutons physiques latéraux décoratifs */}
              <div className="hidden sm:block absolute -left-[3px] top-24 w-[3px] h-9 rounded-l-full bg-[#1E293B]" />
              <div className="hidden sm:block absolute -left-[3px] top-36 w-[3px] h-12 rounded-l-full bg-[#1E293B]" />
              <div className="hidden sm:block absolute -left-[3px] top-52 w-[3px] h-12 rounded-l-full bg-[#1E293B]" />
              <div className="hidden sm:block absolute -right-[3px] top-32 w-[3px] h-16 rounded-r-full bg-[#1E293B]" />

              {/* Châssis du smartphone */}
              <div className="rounded-[2.85rem] p-[11px] bg-gradient-to-b from-[#1E293B] via-[#0D1B3E] to-[#071329] shadow-soft-lg ring-1 ring-white/40">
                {/* Écran portrait 9:16 */}
                <div className="relative rounded-[2.25rem] overflow-hidden bg-[#071329] aspect-[9/16] group">
                  {/* Encoche / Dynamic Island discrète */}
                  <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-20 w-24 h-5 rounded-full bg-[#071329]/95 flex items-center justify-end px-2.5 shadow-sm pointer-events-none">
                    <span className="w-2 h-2 rounded-full bg-[#1E293B] ring-1 ring-white/10" />
                  </div>

                  {/* Vidéo Cloudinary */}
                  {!hasError ? (
                    <video
                      ref={videoRef}
                      src={videoShowcase.videoUrl}
                      className="w-full h-full object-cover cursor-pointer"
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      onClick={togglePlay}
                      onError={() => setHasError(true)}
                      aria-label="Courte vidéo de présentation des services du cabinet Le Psy Herb"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-center px-6 text-white bg-gradient-to-b from-[#0D1B3E] to-[#059669]/80">
                      <Video className="w-10 h-10 text-[#8EE061] mb-3" />
                      <p className="text-sm font-bold">Vidéo indisponible</p>
                      <p className="text-xs text-emerald-100 mt-1">
                        Vérifiez votre connexion internet pour lancer la lecture.
                      </p>
                    </div>
                  )}

                  {/* Dégradé inférieur discret pour garantir la lisibilité des contrôles */}
                  {!hasError && (
                    <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#071329]/85 via-[#071329]/30 to-transparent pointer-events-none z-10" />
                  )}

                  {/* Bouton central visible uniquement en pause */}
                  {!hasError && !isPlaying && (
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label="Lire la vidéo"
                      className="absolute inset-0 z-10 flex items-center justify-center bg-[#071329]/25 transition-opacity cursor-pointer"
                    >
                      <span className="w-16 h-16 rounded-full bg-[#059669]/95 hover:bg-[#047857] text-white flex items-center justify-center shadow-glow-action border-2 border-white/90 transition-transform hover:scale-105">
                        <Play className="w-7 h-7 fill-current ml-0.5" />
                      </span>
                    </button>
                  )}

                  {/* Barre de contrôle compacte intégrée à l'écran */}
                  {!hasError && (
                    <div className="absolute inset-x-3 bottom-3.5 z-20 space-y-2">
                      {/* Barre de progression */}
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={0.1}
                        value={progress}
                        onChange={handleSeek}
                        onClick={(e) => e.stopPropagation()}
                        aria-label="Progression de la vidéo"
                        className="w-full h-1.5 rounded-full appearance-none bg-white/35 accent-[#8EE061] cursor-pointer"
                      />

                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              togglePlay();
                            }}
                            aria-label={isPlaying ? 'Mettre en pause' : 'Lire la vidéo'}
                            className="p-2 rounded-full bg-white/20 hover:bg-white/30 text-white backdrop-blur-md transition-colors cursor-pointer"
                          >
                            {isPlaying ? (
                              <Pause className="w-3.5 h-3.5 fill-current" />
                            ) : (
                              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={toggleMute}
                            aria-label={isMuted ? 'Activer le son' : 'Couper le son'}
                            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold backdrop-blur-md transition-colors cursor-pointer ${isMuted
                              ? 'bg-[#059669] hover:bg-[#047857] text-white shadow-sm'
                              : 'bg-white/20 hover:bg-white/30 text-white'
                              }`}
                          >
                            {isMuted ? (
                              <>
                                <VolumeX className="w-3.5 h-3.5" />
                                <span>Activer le son</span>
                              </>
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={handleFullscreen}
                          aria-label="Afficher en plein écran"
                          className="p-2 rounded-full bg-white/20 hover:bg-white/30 text-white backdrop-blur-md transition-colors cursor-pointer"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Indicateur d'accueil home bar style mobile */}
                  <div className="absolute bottom-1 left-1/2 -translate-x-1/2 z-20 w-24 h-1 rounded-full bg-white/40 pointer-events-none" />
                </div>
              </div>

              {/* Ombre de sol douce sous le téléphone */}
              <div className="mx-auto mt-4 w-3/4 h-4 rounded-full bg-[#0D1B3E]/20 blur-md pointer-events-none" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

import { useEffect, useRef, useState } from "react";
import { cdnUrl } from "../utils/cdnUrl";
import "../styles/GallerySection.css";

const HERO_STRIKE_CARDS = [
  {
    id: "hero-1",
    src: cdnUrl("assets/image3.png"),
    alt: "eClub Founder Sprint Session",
    caption: "Founder Ideation Sprint",
    category: "WORKSHOP",
    slot: "top-left",
    tilt: "-6deg",
    delay: "0.42s",
  },
  {
    id: "hero-2",
    src: cdnUrl("assets/image4.png"),
    alt: "Campus Startup Showcase",
    caption: "Campus Startup Showcase",
    category: "DEMO DAY",
    slot: "bottom-left",
    tilt: "-12deg",
    delay: "0.62s",
  },
  {
    id: "hero-4",
    src: cdnUrl("assets/image7.png"),
    alt: "Community Builders Meetup",
    caption: "Community Builders Meetup",
    category: "COMMUNITY",
    slot: "bottom-right",
    tilt: "-16deg",
    delay: "1.02s",
  },
  {
    id: "hero-5",
    src: cdnUrl("assets/image6.png"),
    alt: "Vadodara Startup Festival",
    caption: "Vadodara Startup Festival",
    category: "FLAGSHIP",
    slot: "top-right",
    tilt: "6deg",
    delay: "1.22s",
  },
];

const SHOWCASE_GRID_ITEMS = [
  {
    id: "grid-1",
    index: "01",
    src: cdnUrl("assets/image8.png"),
    alt: "Student Founders Portrait",
    caption: "Founders Cohort '26",
    category: "COMMUNITY",
  },
  {
    id: "grid-2",
    index: "02",
    src: cdnUrl("assets/image9.png"),
    alt: "Innovation Lab Architecture",
    caption: "PIERC Innovation Hub",
    category: "CAMPUS",
  },
  {
    id: "grid-3",
    index: "03",
    src: cdnUrl("assets/image10.png"),
    alt: "Design Thinking & Product Structure",
    caption: "Product Design Sprint",
    category: "WORKSHOP",
  },
  {
    id: "grid-4",
    index: "04",
    src: cdnUrl("assets/image11.png"),
    alt: "Parul University Campus Outdoors",
    caption: "Campus Open-Air Pitch",
    category: "EVENTS",
  },
  {
    id: "grid-5",
    index: "05",
    src: cdnUrl("assets/image12.png"),
    alt: "Minimalist Strategy Whiteboard",
    caption: "Zero-to-One Blueprint",
    category: "INCUBATION",
  },
  {
    id: "grid-6",
    index: "06",
    src: cdnUrl("assets/image13.png"),
    alt: "Visionary Builder Spotlight",
    caption: "Builder Spotlight Series",
    category: "LEADERS",
  },
];

export default function GallerySection() {
  const heroRef = useRef(null);
  const introRef = useRef(null);
  const gridRef = useRef(null);

  const [heroInView, setHeroInView] = useState(false);
  const [introInView, setIntroInView] = useState(false);
  const [gridInView, setGridInView] = useState(false);
  const [selectedCard, setSelectedCard] = useState(null);
  const [loadedTiles, setLoadedTiles] = useState({});

  // Warm browser image cache after initial page idle so images are ready before scroll
  useEffect(() => {
    const timer = setTimeout(() => {
      [...HERO_STRIKE_CARDS, ...SHOWCASE_GRID_ITEMS].forEach((item) => {
        const img = new Image();
        img.decoding = "async";
        img.src = item.src;
      });
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHeroInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "200px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = introRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIntroInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setGridInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "250px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!selectedCard) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelectedCard(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedCard]);

  return (
    <section className="gallery-wrapper" id="gallery">
      {/* PART 1: SPLIT "GALLERY" STRIKE HERO */}
      <div
        ref={heroRef}
        className={`gallery-hero ${heroInView ? "is-inview" : ""}`}
      >
        <div className="gallery-split-bg" aria-hidden="true">
          <div className="gallery-half gallery-half-left" />
          <div className="gallery-half gallery-half-right" />
        </div>

        <div className="gallery-stage">
          <h2 className="gallery-wordmark" aria-label="GALLERY">
            <span className="gallery-word-left">GALL</span>
            <span className="gallery-word-right">ERY</span>
          </h2>

          <div className="gallery-cards-layer">
            {HERO_STRIKE_CARDS.map((card) => (
              <button
                key={card.id}
                type="button"
                className={`gallery-strike-card slot-${card.slot}`}
                style={{
                  "--tilt": card.tilt,
                  "--delay": card.delay,
                }}
                onClick={() => setSelectedCard(card)}
                aria-label={`Open ${card.caption}`}
              >
                <img
                  src={card.src}
                  alt={card.alt}
                  className="gallery-card-img"
                  loading="eager"
                  decoding="async"
                  draggable="false"
                />
                <span className="gallery-card-badge">{card.caption}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* PART 2: EDITORIAL PARAGRAPH */}
      <div
        ref={introRef}
        className={`gallery-intro-band ${introInView ? "is-inview" : ""}`}
      >
        <div className="gallery-intro-inner">
          <span className="gallery-intro-kicker">CAPTURED MOMENTS</span>
          <p className="gallery-intro-text">
            From late-night prototype sprints and founder roundtables to demo
            days across Parul University, every frame documents student builders
            turning ambitious ideas into real ventures.
          </p>
        </div>
      </div>

      {/* PART 3: 3x2 EDITORIAL PHOTO GRID */}
      <div
        ref={gridRef}
        className={`gallery-grid-band ${gridInView ? "is-inview" : ""}`}
      >
        <div className="gallery-grid-3x2">
          {SHOWCASE_GRID_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className="gallery-tile"
              style={{ "--tile-delay": `${idx * 105}ms` }}
              onClick={() => setSelectedCard(item)}
              aria-label={`View ${item.caption}`}
            >
              <div className="gallery-tile-media">
                <img
                  src={item.src}
                  alt={item.alt}
                  className="gallery-tile-img"
                  loading="eager"
                  decoding="async"
                  onLoad={() =>
                    setLoadedTiles((prev) => ({ ...prev, [item.id]: true }))
                  }
                  style={{
                    opacity: loadedTiles[item.id] ? 1 : 0,
                    transition: "opacity 0.35s ease",
                  }}
                  draggable="false"
                />
              </div>

              <div className="gallery-tile-overlay">
                <span className="gallery-tile-kicker">
                  {item.index} / {item.category}
                </span>
                <span className="gallery-tile-title">{item.caption}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* LIGHTBOX MODAL */}
      {selectedCard && (
        <div
          className="gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={selectedCard.caption}
          onClick={() => setSelectedCard(null)}
        >
          <div
            className="gallery-lightbox-inner"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="gallery-lightbox-close"
              onClick={() => setSelectedCard(null)}
              aria-label="Close preview"
            >
              ✕
            </button>
            <img
              src={selectedCard.src}
              alt={selectedCard.alt}
              className="gallery-lightbox-img"
              decoding="async"
            />
            <div className="gallery-lightbox-meta">
              {selectedCard.category && (
                <span className="gallery-lightbox-tag">
                  {selectedCard.category}
                </span>
              )}
              <p className="gallery-lightbox-caption">{selectedCard.caption}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  LayoutGrid,
  IdCard,
  QrCode,
  Calendar,
  CheckCircle2,
  Bell,
  MessageSquarePlus,
  User,
  MapPin,
  Clock,
  Sparkles,
  ShieldCheck,
  Award,
  Hash,
  Mail,
  Phone,
  GraduationCap,
  Building2,
  Users,
  Search,
  Send,
  Save,
  CalendarDays,
  Filter,
  Flame,
  Ticket,
  Info,
  X,
  Pencil,
  Lock,
  RotateCcw,
  Camera,
  Upload,
  Trash2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { eventApi, attendanceApi, commApi, authApi } from "../../services/api";
import BentoLayout from "../../components/BentoLayout";
import VirtualIdCard from "../../components/VirtualIdCard";
import QrScanner from "../../components/QrScanner";

import eclubLogo from "../../assets/eclub_logo.png";
import piercLogo from "../../assets/PIERC.svg";

const DEFAULT_EVENT_BANNERS = {
  workshop:
    "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80",
  hackathon:
    "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80",
  seminar:
    "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80",
  meetup:
    "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=900&q=80",
  pitch:
    "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=900&q=80",
  default:
    "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80",
};

function getEventBannerUrl(event) {
  if (event?.banner_image && event.banner_image.trim() !== "") {
    return event.banner_image;
  }
  const typeKey = (event?.event_type || "").toLowerCase();
  const matchedKey = Object.keys(DEFAULT_EVENT_BANNERS).find((k) =>
    typeKey.includes(k)
  );
  return DEFAULT_EVENT_BANNERS[matchedKey || "default"];
}

function formatEventDateTime(dateValue) {
  if (!dateValue) return { dateStr: "Date TBA", timeStr: "Time TBA" };
  const dt = new Date(dateValue);
  return {
    dateStr: dt.toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    timeStr: dt.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

function EventBannerImage({ event, height = 170 }) {
  const [imgSrc, setImgSrc] = useState(() => getEventBannerUrl(event));

  useEffect(() => {
    setImgSrc(getEventBannerUrl(event));
  }, [event]);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height,
        overflow: "hidden",
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
      }}
    >
      <img
        src={imgSrc}
        alt={event.title}
        loading="lazy"
        onError={() => {
          if (imgSrc !== DEFAULT_EVENT_BANNERS.default) {
            setImgSrc(DEFAULT_EVENT_BANNERS.default);
          }
        }}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
          transition: "transform 0.35s ease",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(15, 23, 42, 0.42) 0%, rgba(15, 23, 42, 0.05) 55%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 12,
          left: 12,
          right: 12,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span
          style={{
            background: "rgba(220, 38, 38, 0.95)",
            color: "#ffffff",
            fontSize: "0.68rem",
            fontWeight: 700,
            padding: "0.26rem 0.7rem",
            borderRadius: 999,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            boxShadow: "0 4px 12px rgba(15, 23, 42, 0.3)",
            backdropFilter: "blur(6px)",
          }}
        >
          {event.event_type || "Event"}
        </span>

        {event.is_qr_active && (
          <span
            style={{
              background: "rgba(16, 185, 129, 0.95)",
              color: "#ffffff",
              fontSize: "0.68rem",
              fontWeight: 700,
              padding: "0.26rem 0.68rem",
              borderRadius: 999,
              letterSpacing: "0.04em",
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              boxShadow: "0 4px 12px rgba(16, 185, 129, 0.35)",
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "#ffffff",
              }}
            />
            LIVE QR
          </span>
        )}
      </div>
    </div>
  );
}

function EventCard({
  event,
  onScanClick,
  onInfoClick,
  isRegistered = false,
  isRegistering = false,
  onToggleRegister,
  compact = false,
}) {
  const { dateStr, timeStr } = formatEventDateTime(event.event_date);

  return (
    <article
      onClick={() => onInfoClick?.(event)}
      style={{
        background: "#ffffff",
        borderRadius: 16,
        overflow: "hidden",
        border: isRegistered
          ? "1px solid rgba(16, 185, 129, 0.35)"
          : "1px solid rgba(15, 23, 42, 0.08)",
        boxShadow: "0 8px 24px -10px rgba(15, 23, 42, 0.08)",
        display: "flex",
        flexDirection: "column",
        cursor: "pointer",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-3px)";
        e.currentTarget.style.boxShadow =
          "0 16px 32px -12px rgba(15, 23, 42, 0.14)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow =
          "0 8px 24px -10px rgba(15, 23, 42, 0.08)";
      }}
    >
      <EventBannerImage event={event} height={compact ? 148 : 174} />

      <div
        style={{
          padding: compact ? "1rem" : "1.2rem",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: "0.85rem",
        }}
      >
        <div>
          <div className="flex items-start justify-between gap-2">
            <h4
              style={{
                margin: 0,
                fontSize: compact ? "0.98rem" : "1.06rem",
                fontWeight: 700,
                color: "#0f172a",
                lineHeight: 1.35,
                textTransform: "capitalize",
              }}
            >
              {event.title}
            </h4>
          </div>

          <div
            style={{
              marginTop: "0.65rem",
              padding: "0.6rem 0.75rem",
              background: "#f8fafc",
              borderRadius: 10,
              border: "1px solid rgba(15, 23, 42, 0.06)",
              display: "flex",
              flexDirection: "column",
              gap: "0.35rem",
              fontSize: "0.75rem",
              color: "#334155",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontWeight: 600,
              }}
            >
              <CalendarDays
                size={13}
                color="#ef4444"
                style={{ flexShrink: 0 }}
              />
              <span>{dateStr}</span>
              <span style={{ color: "#cbd5e1" }}>•</span>
              <Clock size={13} color="#ef4444" style={{ flexShrink: 0 }} />
              <span>{timeStr}</span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                color: "#475569",
              }}
            >
              <MapPin size={13} color="#ef4444" style={{ flexShrink: 0 }} />
              <span
                style={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {event.venue || "Parul University Campus"}
              </span>
            </div>
          </div>

          {!compact && (
            <p
              style={{
                marginTop: "0.7rem",
                marginBottom: 0,
                fontSize: "0.78rem",
                color: "#64748b",
                lineHeight: 1.55,
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {event.description ||
                "Join fellow E-Club builders and innovators for this curated session."}
            </p>
          )}
        </div>

        {/* Action Buttons Row: Register + Event Info + Check In */}
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            paddingTop: "0.2rem",
            display: "grid",
            gridTemplateColumns: "1.15fr 0.95fr 1.15fr",
            gap: "0.45rem",
          }}
        >
          <button
            type="button"
            disabled={isRegistering}
            onClick={() => onToggleRegister?.(event)}
            className={isRegistered ? "btn-cmd-ghost" : "btn-cmd-primary"}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
              padding: compact ? "0.48rem 0.45rem" : "0.55rem 0.55rem",
              fontSize: "0.72rem",
              fontWeight: 700,
              borderColor: isRegistered ? "#10b981" : undefined,
              color: isRegistered ? "#059669" : undefined,
              background: isRegistered ? "#ecfdf5" : undefined,
              whiteSpace: "nowrap",
            }}
          >
            <CheckCircle2 size={13} />
            {isRegistering
              ? "Wait..."
              : isRegistered
              ? "Registered"
              : "Register"}
          </button>

          <button
            type="button"
            onClick={() => onInfoClick?.(event)}
            className="btn-cmd-ghost"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
              padding: compact ? "0.48rem 0.45rem" : "0.55rem 0.55rem",
              fontSize: "0.72rem",
              fontWeight: 700,
              whiteSpace: "nowrap",
            }}
          >
            <Info size={13} color="#ef4444" />
            Event Info
          </button>

          <button
            type="button"
            onClick={onScanClick}
            className="btn-cmd-dark"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
              padding: compact ? "0.48rem 0.45rem" : "0.55rem 0.55rem",
              fontSize: "0.72rem",
              fontWeight: 700,
              whiteSpace: "nowrap",
            }}
          >
            <QrCode size={13} /> {event.is_qr_active ? "Check In" : "Scan QR"}
          </button>
        </div>
      </div>
    </article>
  );
}

function EventInfoModal({
  event,
  onClose,
  isRegistered,
  isRegistering,
  onToggleRegister,
  onScanClick,
}) {
  if (!event) return null;
  const { dateStr, timeStr } = formatEventDateTime(event.event_date);

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 70,
        background: "rgba(15, 23, 42, 0.65)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 560,
          maxHeight: "90vh",
          overflowY: "auto",
          background: "#ffffff",
          borderRadius: 20,
          border: "1px solid rgba(15, 23, 42, 0.1)",
          boxShadow: "0 24px 60px -15px rgba(15, 23, 42, 0.4)",
        }}
      >
        <div style={{ position: "relative" }}>
          <EventBannerImage event={event} height={220} />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Event Info"
            style={{
              position: "absolute",
              bottom: 12,
              right: 12,
              width: 34,
              height: 34,
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.25)",
              background: "rgba(15, 23, 42, 0.85)",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: "1.4rem 1.5rem" }}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                style={{
                  margin: 0,
                  fontSize: "1.3rem",
                  fontWeight: 800,
                  color: "#0f172a",
                  textTransform: "capitalize",
                  lineHeight: 1.3,
                }}
              >
                {event.title}
              </h2>
              <p className="text-xs text-slate-500 mt-1 m-0">
                Organized by E-Club • Parul Innovation & Entrepreneurship Research Centre (PIERC)
              </p>
            </div>
          </div>

          <div
            style={{
              marginTop: "1rem",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              gap: "0.65rem",
            }}
          >
            <div
              style={{
                background: "#f8fafc",
                border: "1px solid rgba(15, 23, 42, 0.06)",
                borderRadius: 12,
                padding: "0.75rem 0.9rem",
              }}
            >
              <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold">
                <CalendarDays size={13} color="#ef4444" /> Date
              </div>
              <div className="text-xs font-bold text-slate-900 mt-1">
                {dateStr}
              </div>
            </div>

            <div
              style={{
                background: "#f8fafc",
                border: "1px solid rgba(15, 23, 42, 0.06)",
                borderRadius: 12,
                padding: "0.75rem 0.9rem",
              }}
            >
              <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold">
                <Clock size={13} color="#ef4444" /> Time
              </div>
              <div className="text-xs font-bold text-slate-900 mt-1">
                {timeStr}
              </div>
            </div>

            <div
              style={{
                background: "#f8fafc",
                border: "1px solid rgba(15, 23, 42, 0.06)",
                borderRadius: 12,
                padding: "0.75rem 0.9rem",
              }}
            >
              <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold">
                <MapPin size={13} color="#ef4444" /> Venue
              </div>
              <div className="text-xs font-bold text-slate-900 mt-1">
                {event.venue || "Parul University Campus"}
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: "1.1rem",
              padding: "1rem",
              background: "#f8fafc",
              borderRadius: 14,
              border: "1px solid rgba(15, 23, 42, 0.06)",
            }}
          >
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              About This Event
            </div>
            <p
              style={{
                margin: 0,
                fontSize: "0.84rem",
                color: "#334155",
                lineHeight: 1.65,
                whiteSpace: "pre-line",
              }}
            >
              {event.description ||
                "Join fellow E-Club builders, founders, and innovators for this curated hands-on session. Bring your Virtual ID pass for rapid QR check-in at the venue."}
            </p>
          </div>

          <div
            style={{
              marginTop: "1.25rem",
              paddingTop: "1rem",
              borderTop: "1px solid rgba(15, 23, 42, 0.08)",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.65rem",
            }}
          >
            <button
              type="button"
              onClick={onClose}
              className="btn-cmd-ghost"
              style={{ fontSize: "0.78rem" }}
            >
              Close
            </button>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                disabled={isRegistering}
                onClick={() => onToggleRegister?.(event)}
                className={isRegistered ? "btn-cmd-ghost" : "btn-cmd-primary"}
                style={{
                  borderColor: isRegistered ? "#10b981" : undefined,
                  color: isRegistered ? "#059669" : undefined,
                  background: isRegistered ? "#ecfdf5" : undefined,
                }}
              >
                <CheckCircle2 size={15} />
                {isRegistering
                  ? "Updating..."
                  : isRegistered
                  ? "Registered"
                  : "Register Now"}
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onScanClick?.();
                }}
                className="btn-cmd-dark"
              >
                <QrCode size={15} />
                {event.is_qr_active ? "Check In Now" : "Scan QR"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function UserDashboard() {
  const { user, logout } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") || "home";
  const setTab = (nextTab) => {
    if (nextTab === "home") setSearchParams({});
    else setSearchParams({ tab: nextTab });
  };

  const avatarFileInputRef = useRef(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [eventTypeFilter, setEventTypeFilter] = useState("ALL");
  const [overviewScheduleFilter, setOverviewScheduleFilter] = useState("ALL");
  const [events, setEvents] = useState([]);
  const [selectedEventInfo, setSelectedEventInfo] = useState(null);
  const [registeredEventIds, setRegisteredEventIds] = useState(new Set());
  const [registeringId, setRegisteringId] = useState(null);
  const [attendance, setAttendance] = useState({
    totalAttended: 0,
    history: [],
  });
  const [notifications, setNotifications] = useState([]);
  const [fullProfile, setFullProfile] = useState(user || {});
  const [suggestion, setSuggestion] = useState({
    category: "Events",
    message: "",
  });
  const [submittingSuggestion, setSubmittingSuggestion] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);
  const [profileForm, setProfileForm] = useState({
    full_name: user?.full_name || "",
    phone: user?.phone || "",
    department: user?.department || "",
    academic_year: user?.academic_year || "",
    avatar_url: user?.avatar_url || user?.profile_image || "",
  });

  const showToast = (text, type = "success") => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3500);
  };

  const refreshData = async () => {
    const [evRes, attRes, notifRes, meRes, regRes] = await Promise.all([
      eventApi.getAll(),
      attendanceApi.getMyHistory(),
      commApi.getNotifications(),
      authApi.getMe().catch(() => ({ data: { user } })),
      eventApi
        .getMyRegistrations()
        .catch(() => ({ data: { registrations: [] } })),
    ]);
    setEvents(evRes.data.events || []);
    setAttendance(attRes.data || { totalAttended: 0, history: [] });
    setNotifications(notifRes.data.notifications || []);
    setRegisteredEventIds(
      new Set((regRes.data.registrations || []).map((r) => r.event_id))
    );

    const latestUser = meRes?.data?.user || meRes?.data?.profile || user;
    if (latestUser) {
      setFullProfile(latestUser);
      setProfileForm({
        full_name: latestUser.full_name || "",
        phone: latestUser.phone || "",
        department: latestUser.department || "",
        academic_year: latestUser.academic_year || "",
        avatar_url: latestUser.avatar_url || latestUser.profile_image || "",
      });
      setAvatarError(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  // Reset edit mode when navigating away from profile
  useEffect(() => {
    if (tab !== "profile") {
      setIsEditingProfile(false);
    }
  }, [tab]);

  const handleToggleRegister = async (ev) => {
    try {
      setRegisteringId(ev.id);
      const alreadyRegistered = registeredEventIds.has(ev.id);
      if (alreadyRegistered) {
        await eventApi.unregister(ev.id);
        setRegisteredEventIds((prev) => {
          const next = new Set(prev);
          next.delete(ev.id);
          return next;
        });
        showToast(`Registration cancelled for "${ev.title}".`);
      } else {
        await eventApi.register(ev.id);
        setRegisteredEventIds((prev) => new Set(prev).add(ev.id));
        showToast(`You are registered for "${ev.title}"!`);
      }
    } catch (err) {
      showToast(
        err.response?.data?.message || "Could not update registration.",
        "error"
      );
    } finally {
      setRegisteringId(null);
    }
  };

  const query = searchTerm.trim().toLowerCase();

  const eventTypes = useMemo(() => {
    const types = new Set(events.map((e) => e.event_type).filter(Boolean));
    return ["ALL", ...Array.from(types)];
  }, [events]);

  const featuredEvent = useMemo(() => {
    if (!events.length) return null;
    const liveEvent = events.find((e) => e.is_qr_active);
    return liveEvent || events[0];
  }, [events]);

  const overviewEvents = useMemo(() => {
    if (overviewScheduleFilter === "REGISTERED") {
      return events.filter((ev) => registeredEventIds.has(ev.id));
    }
    return events;
  }, [events, overviewScheduleFilter, registeredEventIds]);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const matchesType =
        eventTypeFilter === "ALL" || ev.event_type === eventTypeFilter;
      if (!matchesType) return false;
      if (!query) return true;
      return [
        ev.title,
        ev.description,
        ev.event_type,
        ev.venue,
        new Date(ev.event_date).toLocaleDateString(),
      ]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(query));
    });
  }, [events, query, eventTypeFilter]);

  const filteredAttendance = useMemo(() => {
    const list = attendance?.history || [];
    if (!query) return list;
    return list.filter((item) =>
      [
        item.events?.title,
        item.events?.event_type,
        item.events?.venue,
        item.scan_method,
        new Date(item.check_in_time).toLocaleDateString(),
      ]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(query))
    );
  }, [attendance, query]);

  const filteredNotifications = useMemo(() => {
    if (!query) return notifications;
    return notifications.filter((n) =>
      [n.title, n.message, n.target_audience]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(query))
    );
  }, [notifications, query]);

  const matchedProfileFields = useMemo(() => {
    if (!query || !fullProfile) return [];
    const entries = [
      { label: "Full Name", value: fullProfile.full_name },
      { label: "Email", value: fullProfile.email },
      { label: "Enrollment No", value: fullProfile.enrollment_no },
      { label: "Department", value: fullProfile.department },
      {
        label: "Academic Year",
        value: fullProfile.academic_year
          ? `Year ${fullProfile.academic_year}`
          : "",
      },
      { label: "Phone", value: fullProfile.phone },
      { label: "Virtual Card ID", value: fullProfile.virtual_card_number },
      { label: "Membership", value: fullProfile.membership_type },
      { label: "System Role", value: fullProfile.system_role },
      { label: "Team", value: fullProfile.teams?.name },
    ];
    return entries.filter(
      (item) =>
        item.value &&
        (item.label.toLowerCase().includes(query) ||
          String(item.value).toLowerCase().includes(query))
    );
  }, [fullProfile, query]);

  const totalSearchHits =
    filteredEvents.length +
    filteredAttendance.length +
    filteredNotifications.length +
    matchedProfileFields.length;

  const handleSuggestionSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmittingSuggestion(true);
      await commApi.submitSuggestion(suggestion);
      setSuggestion({ category: "Events", message: "" });
      showToast("Your proposal has been submitted to the E-Club Admin team.");
    } finally {
      setSubmittingSuggestion(false);
    }
  };

  const handleStartProfileEdit = () => {
    const current = fullProfile || user || {};
    setProfileForm({
      full_name: current.full_name || "",
      phone: current.phone || "",
      department: current.department || "",
      academic_year: current.academic_year || "",
      avatar_url: current.avatar_url || current.profile_image || "",
    });
    setAvatarError(false);
    setIsEditingProfile(true);
  };

  const handleCancelProfileEdit = () => {
    const current = fullProfile || user || {};
    setProfileForm({
      full_name: current.full_name || "",
      phone: current.phone || "",
      department: current.department || "",
      academic_year: current.academic_year || "",
      avatar_url: current.avatar_url || current.profile_image || "",
    });
    setAvatarError(false);
    setIsEditingProfile(false);
  };

  const handleAvatarFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Please select a valid image file (PNG, JPG, WEBP).", "error");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showToast("Image size must be under 2 MB.", "error");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarError(false);
        setProfileForm((prev) => ({
          ...prev,
          avatar_url: reader.result,
        }));
        showToast("Profile photo selected. Click 'Save Changes' to apply.");
      }
    };
    reader.onerror = () => {
      showToast("Could not read the selected image.", "error");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleRemoveAvatar = () => {
    setAvatarError(false);
    setProfileForm((prev) => ({
      ...prev,
      avatar_url: "",
    }));
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!isEditingProfile) return;
    try {
      setSavingProfile(true);
      await authApi.updateMe({
        full_name: profileForm.full_name,
        phone: profileForm.phone,
        department: profileForm.department,
        academic_year: profileForm.academic_year
          ? Number(profileForm.academic_year)
          : null,
        avatar_url: profileForm.avatar_url || null,
        profile_image: profileForm.avatar_url || null,
      });
      await refreshData();
      setIsEditingProfile(false);
      showToast("Member profile updated successfully.");
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to update member profile.",
        "error"
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const railMenu = [
    { id: "home", label: "Overview", icon: LayoutGrid },
    { id: "virtual-id", label: "Virtual ID", icon: IdCard },
    { id: "scan", label: "Scan QR", icon: QrCode },
    { id: "events", label: "Events", icon: Calendar },
    { id: "attendance", label: "Attendance", icon: CheckCircle2 },
    { id: "notifications", label: "Alerts", icon: Bell },
    { id: "suggestions", label: "Ideas", icon: MessageSquarePlus },
    { id: "profile", label: "Profile", icon: User },
  ];

  const activeUser = fullProfile || user || {};
  const displayedAvatar = isEditingProfile
    ? profileForm.avatar_url
    : activeUser?.avatar_url || activeUser?.profile_image;

  return (
    <BentoLayout
      railMenu={railMenu}
      activeTab={tab}
      setActiveTab={setTab}
      searchTerm={searchTerm}
      setSearchTerm={setSearchTerm}
      searchPlaceholder="Search events, attendance, alerts, ID..."
      roleBadge={activeUser?.membership_type || "Member"}
      secondaryBadge={activeUser?.teams?.name || "E-Club"}
      ctaLabel="Scan Event QR"
      ctaIcon={QrCode}
      onCtaClick={() => setTab("scan")}
      onLogout={logout}
    >
      <style>{`
        .events-responsive-grid {
          display: grid;
          grid-template-columns: repeat(1, minmax(0, 1fr));
          gap: 1.25rem;
        }
        @media (min-width: 768px) {
          .events-responsive-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (min-width: 1120px) {
          .events-responsive-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
        .overview-events-grid {
          display: grid;
          grid-template-columns: repeat(1, minmax(0, 1fr));
          gap: 1rem;
          padding: 1.15rem;
        }
        @media (min-width: 680px) {
          .overview-events-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        .profile-field-card {
          background: #f8fafc;
          border: 1px solid rgba(15, 23, 42, 0.06);
          border-radius: 14px;
          padding: 0.9rem 1rem;
          transition: all 0.2s ease;
        }
        .profile-field-card:hover {
          background: #ffffff;
          border-color: rgba(239, 68, 68, 0.22);
          box-shadow: 0 8px 20px -10px rgba(15, 23, 42, 0.12);
          transform: translateY(-1px);
        }
        .profile-input-locked {
          background-color: #f1f5f9 !important;
          color: #64748b !important;
          border-color: rgba(15, 23, 42, 0.08) !important;
          cursor: not-allowed !important;
        }
        .profile-input-active {
          background-color: #ffffff !important;
          border-color: rgba(239, 68, 68, 0.45) !important;
          box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.08);
        }
      `}</style>

      {/* EVENT INFO MODAL */}
      <EventInfoModal
        event={selectedEventInfo}
        onClose={() => setSelectedEventInfo(null)}
        isRegistered={
          selectedEventInfo
            ? registeredEventIds.has(selectedEventInfo.id)
            : false
        }
        isRegistering={
          selectedEventInfo ? registeringId === selectedEventInfo.id : false
        }
        onToggleRegister={handleToggleRegister}
        onScanClick={() => setTab("scan")}
      />

      {toastMsg && (
        <div
          style={{
            position: "fixed",
            bottom: 24,
            right: 24,
            zIndex: 60,
            background: "#0f172a",
            color: "#ffffff",
            padding: "0.85rem 1.2rem",
            borderRadius: 14,
            border: "1px solid rgba(239, 68, 68, 0.4)",
            boxShadow: "0 18px 36px -12px rgba(15, 23, 42, 0.35)",
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontSize: "0.82rem",
            fontWeight: 600,
          }}
        >
          <CheckCircle2
            size={16}
            color={toastMsg.type === "error" ? "#ef4444" : "#10b981"}
          />
          <span>{toastMsg.text}</span>
        </div>
      )}

      {/* UNIVERSAL GLOBAL SEARCH OVERLAY PANEL */}
      {query && (
        <div
          className="mb-6"
          style={{
            background: "#ffffff",
            borderRadius: 18,
            border: "1px solid rgba(239, 68, 68, 0.25)",
            boxShadow: "0 16px 36px -12px rgba(15, 23, 42, 0.12)",
            padding: "1.25rem",
          }}
        >
          <div
            className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4"
            style={{ borderBottom: "1px solid rgba(15,23,42,0.06)" }}
          >
            <div className="flex items-center gap-2">
              <Search size={16} color="#ef4444" />
              <span className="font-bold text-sm">
                Global Search Results for &ldquo;{searchTerm}&rdquo;
              </span>
              <span className="tag-red">{totalSearchHits} matches</span>
            </div>
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="btn-cmd-ghost"
              style={{ padding: "0.3rem 0.7rem", fontSize: "0.74rem" }}
            >
              Clear Search
            </button>
          </div>

          {totalSearchHits === 0 ? (
            <div className="py-6 text-center text-sm text-slate-500">
              No matching events, attendance records, notifications, or profile
              details found.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredEvents.length > 0 && (
                <div
                  style={{
                    background: "#f8fafc",
                    borderRadius: 14,
                    padding: "0.9rem",
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Events ({filteredEvents.length})
                    </span>
                    <button
                      onClick={() => setTab("events")}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#ef4444",
                        fontSize: "0.74rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Open Events
                    </button>
                  </div>
                  <div className="space-y-2">
                    {filteredEvents.slice(0, 3).map((ev) => (
                      <div
                        key={ev.id}
                        onClick={() => setSelectedEventInfo(ev)}
                        style={{
                          background: "#ffffff",
                          padding: "0.65rem 0.8rem",
                          borderRadius: 10,
                          border: "1px solid rgba(15,23,42,0.06)",
                          cursor: "pointer",
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-xs">{ev.title}</span>
                          <span className="tag-red">{ev.event_type}</span>
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          {new Date(ev.event_date).toLocaleDateString()} •{" "}
                          {ev.venue || "TBA"}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {filteredAttendance.length > 0 && (
                <div
                  style={{
                    background: "#f8fafc",
                    borderRadius: 14,
                    padding: "0.9rem",
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Attendance ({filteredAttendance.length})
                    </span>
                    <button
                      onClick={() => setTab("attendance")}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#ef4444",
                        fontSize: "0.74rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      View Ledger
                    </button>
                  </div>
                  <div className="space-y-2">
                    {filteredAttendance.slice(0, 3).map((item) => (
                      <div
                        key={item.id}
                        onClick={() => setTab("attendance")}
                        style={{
                          background: "#ffffff",
                          padding: "0.65rem 0.8rem",
                          borderRadius: 10,
                          border: "1px solid rgba(15,23,42,0.06)",
                          cursor: "pointer",
                        }}
                      >
                        <div className="font-bold text-xs">
                          {item.events?.title}
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          Checked in:{" "}
                          {new Date(item.check_in_time).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {filteredNotifications.length > 0 && (
                <div
                  style={{
                    background: "#f8fafc",
                    borderRadius: 14,
                    padding: "0.9rem",
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Notifications ({filteredNotifications.length})
                    </span>
                    <button
                      onClick={() => setTab("notifications")}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#ef4444",
                        fontSize: "0.74rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Open Alerts
                    </button>
                  </div>
                  <div className="space-y-2">
                    {filteredNotifications.slice(0, 3).map((n) => (
                      <div
                        key={n.id}
                        onClick={() => setTab("notifications")}
                        style={{
                          background: "#ffffff",
                          padding: "0.65rem 0.8rem",
                          borderRadius: 10,
                          border: "1px solid rgba(15,23,42,0.06)",
                          cursor: "pointer",
                        }}
                      >
                        <div className="font-bold text-xs">{n.title}</div>
                        <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                          {n.message}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {matchedProfileFields.length > 0 && (
                <div
                  style={{
                    background: "#f8fafc",
                    borderRadius: 14,
                    padding: "0.9rem",
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Member Profile ({matchedProfileFields.length})
                    </span>
                    <button
                      onClick={() => setTab("profile")}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#ef4444",
                        fontSize: "0.74rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      View Profile
                    </button>
                  </div>
                  <div className="space-y-2">
                    {matchedProfileFields.slice(0, 3).map((field) => (
                      <div
                        key={field.label}
                        onClick={() => setTab("profile")}
                        style={{
                          background: "#ffffff",
                          padding: "0.65rem 0.8rem",
                          borderRadius: 10,
                          border: "1px solid rgba(15,23,42,0.06)",
                          cursor: "pointer",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <span className="text-xs text-slate-500">
                          {field.label}
                        </span>
                        <span className="font-bold text-xs">{field.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 1: ENHANCED OVERVIEW */}
      {tab === "home" && (
        <>
          <div className="editorial-hero">
            <div>
              <div className="editorial-eyebrow">
                <span className="pulse-dot" /> Live Member Workspace
              </div>
              <h1 className="editorial-title">
                Welcome back, {activeUser?.full_name?.split(" ")[0]}.
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                {activeUser?.department || "Parul University"} •{" "}
                {activeUser?.teams?.name || "E-Club Member"} • Card{" "}
                <span className="font-mono font-semibold text-slate-700">
                  {activeUser?.virtual_card_number || "ACTIVE"}
                </span>
              </p>
            </div>

            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setTab("virtual-id")}
                className="btn-cmd-ghost"
              >
                <IdCard size={15} /> Open Virtual Pass
              </button>
              <button onClick={() => setTab("scan")} className="btn-cmd-primary">
                <QrCode size={15} /> Instant QR Check-in
              </button>
            </div>
          </div>

          {/* 4-Card Metric Strip */}
          <div className="metric-strip">
            <div
              className="metric-cell"
              onClick={() => setTab("attendance")}
              style={{ cursor: "pointer" }}
            >
              <div className="metric-label">
                <span>Events Attended</span>
                <CheckCircle2 size={15} color="#10b981" />
              </div>
              <div className="metric-value">{attendance.totalAttended}</div>
              <div className="text-xs text-slate-400 mt-1">
                Verified QR check-ins
              </div>
            </div>

            <div
              className="metric-cell"
              onClick={() => setTab("events")}
              style={{ cursor: "pointer" }}
            >
              <div className="metric-label">
                <span>Registered Events</span>
                <Ticket size={15} color="#ef4444" />
              </div>
              <div className="metric-value">{registeredEventIds.size}</div>
              <div className="text-xs text-slate-400 mt-1">
                Active seat reservations
              </div>
            </div>

            <div
              className="metric-cell"
              onClick={() => setTab("profile")}
              style={{ cursor: "pointer" }}
            >
              <div className="metric-label">
                <span>Leadership Score</span>
                <Award size={15} color="#f59e0b" />
              </div>
              <div className="metric-value">
                {activeUser?.leadership_score || 0}
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Club standing points
              </div>
            </div>

            <div
              className="metric-cell"
              onClick={() => setTab("events")}
              style={{ cursor: "pointer" }}
            >
              <div className="metric-label">
                <span>Scheduled Events</span>
                <Calendar size={15} color="#ef4444" />
              </div>
              <div className="metric-value">{events.length}</div>
              <div className="text-xs text-slate-400 mt-1">
                {events.filter((e) => e.is_qr_active).length} live for check-in
              </div>
            </div>
          </div>

          {/* Featured Event Spotlight Banner */}
          {featuredEvent && (
            <div
              className="mb-6"
              style={{
                background:
                  "linear-gradient(135deg, #0f172a 0%, #1e293b 65%, #27151a 100%)",
                borderRadius: 20,
                padding: "1.35rem 1.5rem",
                color: "#ffffff",
                border: "1px solid rgba(239, 68, 68, 0.28)",
                boxShadow: "0 18px 36px -14px rgba(15, 23, 42, 0.25)",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "1.25rem",
                marginBottom: "1.5rem",
                marginTop: "1.5rem",
              }}
            >
              <div style={{ maxWidth: 620 }}>
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    style={{
                      background: "#ef4444",
                      color: "#ffffff",
                      fontSize: "0.66rem",
                      fontWeight: 800,
                      padding: "0.22rem 0.65rem",
                      borderRadius: 999,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <Flame size={11} /> Spotlight Session
                  </span>
                  <span
                    style={{
                      background: "rgba(255,255,255,0.1)",
                      color: "#e2e8f0",
                      fontSize: "0.68rem",
                      fontWeight: 700,
                      padding: "0.22rem 0.65rem",
                      borderRadius: 999,
                    }}
                  >
                    {featuredEvent.event_type}
                  </span>
                  {featuredEvent.is_qr_active && (
                    <span
                      style={{
                        background: "rgba(16, 185, 129, 0.2)",
                        color: "#34d399",
                        border: "1px solid rgba(16, 185, 129, 0.4)",
                        fontSize: "0.68rem",
                        fontWeight: 700,
                        padding: "0.2rem 0.6rem",
                        borderRadius: 999,
                      }}
                    >
                      • QR Check-In Open
                    </span>
                  )}
                </div>

                <h2
                  style={{
                    margin: "0.55rem 0 0.35rem",
                    fontSize: "1.28rem",
                    fontWeight: 800,
                    textTransform: "capitalize",
                  }}
                >
                  {featuredEvent.title}
                </h2>

                <div className="flex items-center gap-3 flex-wrap text-xs text-slate-300">
                  <span className="flex items-center gap-1">
                    <CalendarDays size={13} color="#ef4444" />
                    {formatEventDateTime(featuredEvent.event_date).dateStr} at{" "}
                    {formatEventDateTime(featuredEvent.event_date).timeStr}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <MapPin size={13} color="#ef4444" />
                    {featuredEvent.venue || "Parul University Campus"}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  disabled={registeringId === featuredEvent.id}
                  onClick={() => handleToggleRegister(featuredEvent)}
                  className={
                    registeredEventIds.has(featuredEvent.id)
                      ? "btn-cmd-ghost"
                      : "btn-cmd-primary"
                  }
                  style={{
                    background: registeredEventIds.has(featuredEvent.id)
                      ? "rgba(16, 185, 129, 0.16)"
                      : undefined,
                    color: registeredEventIds.has(featuredEvent.id)
                      ? "#34d399"
                      : undefined,
                    borderColor: registeredEventIds.has(featuredEvent.id)
                      ? "rgba(16, 185, 129, 0.45)"
                      : undefined,
                  }}
                >
                  <CheckCircle2 size={15} />
                  {registeringId === featuredEvent.id
                    ? "Updating..."
                    : registeredEventIds.has(featuredEvent.id)
                    ? "Registered"
                    : "Register Now"}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedEventInfo(featuredEvent)}
                  style={{
                    background: "rgba(255, 255, 255, 0.12)",
                    color: "#ffffff",
                    border: "1px solid rgba(255, 255, 255, 0.22)",
                    borderRadius: 11,
                    padding: "0.58rem 0.95rem",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <Info size={15} /> Event Info
                </button>

                <button
                  type="button"
                  onClick={() => setTab("scan")}
                  style={{
                    background: "#ffffff",
                    color: "#0f172a",
                    border: "none",
                    borderRadius: 11,
                    padding: "0.58rem 1rem",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <QrCode size={15} /> Check In
                </button>
              </div>
            </div>
          )}

          <div className="split-workspace">
            <div className="space-y-6">
              {/* Upcoming Club Schedule with Filter Pills */}
              <div className="stream-section">
                <div
                  className="stream-header"
                  style={{ flexWrap: "wrap", gap: "0.65rem" }}
                >
                  <div>
                    <h3 className="stream-title">Upcoming Club Schedule</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Reserve your spot, view details, or scan venue QR at check-in
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <div
                      style={{
                        display: "inline-flex",
                        background: "#f1f5f9",
                        padding: 3,
                        borderRadius: 10,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setOverviewScheduleFilter("ALL")}
                        style={{
                          padding: "0.28rem 0.65rem",
                          borderRadius: 8,
                          border: "none",
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          cursor: "pointer",
                          background:
                            overviewScheduleFilter === "ALL"
                              ? "#ffffff"
                              : "transparent",
                          color:
                            overviewScheduleFilter === "ALL"
                              ? "#0f172a"
                              : "#64748b",
                          boxShadow:
                            overviewScheduleFilter === "ALL"
                              ? "0 1px 3px rgba(0,0,0,0.08)"
                              : "none",
                        }}
                      >
                        All ({events.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setOverviewScheduleFilter("REGISTERED")}
                        style={{
                          padding: "0.28rem 0.65rem",
                          borderRadius: 8,
                          border: "none",
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          cursor: "pointer",
                          background:
                            overviewScheduleFilter === "REGISTERED"
                              ? "#ffffff"
                              : "transparent",
                          color:
                            overviewScheduleFilter === "REGISTERED"
                              ? "#059669"
                              : "#64748b",
                          boxShadow:
                            overviewScheduleFilter === "REGISTERED"
                              ? "0 1px 3px rgba(0,0,0,0.08)"
                              : "none",
                        }}
                      >
                        My Registered ({registeredEventIds.size})
                      </button>
                    </div>

                    <button
                      onClick={() => setTab("events")}
                      className="btn-cmd-ghost"
                      style={{ padding: "0.35rem 0.75rem", fontSize: "0.74rem" }}
                    >
                      View All ({events.length})
                    </button>
                  </div>
                </div>

                {overviewEvents.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500">
                    {overviewScheduleFilter === "REGISTERED"
                      ? "You haven't registered for any upcoming events yet. Click 'All' to browse sessions."
                      : "No upcoming events scheduled right now."}
                  </div>
                ) : (
                  <div className="overview-events-grid">
                    {overviewEvents.slice(0, 4).map((ev) => (
                      <EventCard
                        key={ev.id}
                        event={ev}
                        compact
                        isRegistered={registeredEventIds.has(ev.id)}
                        isRegistering={registeringId === ev.id}
                        onToggleRegister={handleToggleRegister}
                        onInfoClick={(item) => setSelectedEventInfo(item)}
                        onScanClick={() => setTab("scan")}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Verified Attendance */}
              <div className="stream-section">
                <div className="stream-header">
                  <div>
                    <h3 className="stream-title">Verified Attendance Stream</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Recent check-ins recorded on your member ledger
                    </p>
                  </div>
                  <button
                    onClick={() => setTab("attendance")}
                    className="btn-cmd-ghost"
                    style={{ padding: "0.35rem 0.75rem", fontSize: "0.74rem" }}
                  >
                    Full Ledger ({attendance.totalAttended})
                  </button>
                </div>
                {attendance.history.length === 0 ? (
                  <div className="p-6 text-xs text-slate-500">
                    No attendance records yet. Scan an event QR code to record
                    your first check-in.
                  </div>
                ) : (
                  attendance.history.slice(0, 4).map((item) => (
                    <div key={item.id} className="stream-row">
                      <div className="flex items-center gap-3">
                        <div
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            background: "#ecfdf5",
                            color: "#059669",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          <CheckCircle2 size={16} />
                        </div>
                        <div>
                          <div className="font-bold text-sm">
                            {item.events?.title}
                          </div>
                          <div className="text-xs text-slate-500">
                            {new Date(item.check_in_time).toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <span
                        style={{
                          background: "#ecfdf5",
                          color: "#065f46",
                          border: "1px solid #a7f3d0",
                          padding: "0.22rem 0.6rem",
                          borderRadius: 999,
                          fontSize: "0.7rem",
                          fontWeight: 700,
                        }}
                      >
                        Verified
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Right Sidebar */}
            <aside className="inspector-panel space-y-4">
              <div className="dark-pass-banner">
                <div className="flex justify-between items-center gap-2">
                  <span
                    style={{
                      fontSize: "0.68rem",
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: "#ef4444",
                      fontWeight: 700,
                    }}
                  >
                    E-Club Digital Credential
                  </span>
                  <span className="font-mono text-xs">
                    {activeUser?.virtual_card_number}
                  </span>
                </div>
                <h3 className="text-lg font-bold mt-3">
                  {activeUser?.full_name}
                </h3>
                <p className="text-xs text-slate-400 capitalize mt-1">
                  {activeUser?.membership_type} •{" "}
                  {activeUser?.teams?.name || "General Unit"}
                </p>

                <div
                  style={{
                    marginTop: "0.9rem",
                    paddingTop: "0.8rem",
                    borderTop: "1px solid rgba(255,255,255,0.1)",
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "0.72rem",
                    color: "#cbd5e1",
                  }}
                >
                  <span>Enrollment</span>
                  <span className="font-mono font-semibold text-white">
                    {activeUser?.enrollment_no || "—"}
                  </span>
                </div>

                <button
                  onClick={() => setTab("virtual-id")}
                  className="btn-cmd-primary w-full mt-4"
                >
                  Display Scannable QR ID
                </button>
              </div>

              {/* Quick Actions Card */}
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: 14,
                  border: "1px solid rgba(15, 23, 42, 0.08)",
                  padding: "0.95rem",
                }}
              >
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Quick Actions
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTab("suggestions")}
                    className="btn-cmd-ghost"
                    style={{
                      justifyContent: "center",
                      fontSize: "0.73rem",
                      padding: "0.5rem",
                    }}
                  >
                    <Sparkles size={13} color="#ef4444" /> Pitch Idea
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("profile")}
                    className="btn-cmd-ghost"
                    style={{
                      justifyContent: "center",
                      fontSize: "0.73rem",
                      padding: "0.5rem",
                    }}
                  >
                    <User size={13} color="#ef4444" /> Edit Profile
                  </button>
                </div>
              </div>

              {/* Club Announcements */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Club Announcements
                  </span>
                  <button
                    onClick={() => setTab("notifications")}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#ef4444",
                      fontSize: "0.74rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    All ({notifications.length})
                  </button>
                </div>

                <div className="space-y-3">
                  {notifications.length === 0 ? (
                    <div
                      style={{
                        background: "#ffffff",
                        padding: "0.9rem",
                        borderRadius: 12,
                        border: "1px solid rgba(0,0,0,0.06)",
                      }}
                      className="text-xs text-slate-500"
                    >
                      No announcements yet.
                    </div>
                  ) : (
                    notifications.slice(0, 3).map((n) => (
                      <div
                        key={n.id}
                        onClick={() => setTab("notifications")}
                        style={{
                          background: "#ffffff",
                          padding: "0.9rem",
                          borderRadius: 12,
                          border: "1px solid rgba(0,0,0,0.06)",
                          cursor: "pointer",
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-bold text-xs">{n.title}</div>
                          <span
                            className="tag-neutral"
                            style={{ fontSize: "0.62rem" }}
                          >
                            {n.target_audience || "ALL"}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                          {n.message}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </aside>
          </div>
        </>
      )}

      {/* TAB 2: VIRTUAL ID */}
      {tab === "virtual-id" && (
        <VirtualIdCard
          user={activeUser}
          eclubLogo={eclubLogo}
          piercLogo={piercLogo}
        />
      )}

      {/* TAB 3: QR SCANNER */}
      {tab === "scan" && <QrScanner mode="EVENT" onSuccess={refreshData} />}

      {/* TAB 4: EVENTS GRID */}
      {tab === "events" && (
        <div className="space-y-4">
          <div className="stream-section">
            <div
              className="stream-header"
              style={{ flexWrap: "wrap", gap: "0.75rem" }}
            >
              <div>
                <h3 className="stream-title">All E-Club Events</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Showing {filteredEvents.length} of {events.length} scheduled
                  sessions • {registeredEventIds.size} registered
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <Filter size={13} color="#64748b" />
                  {eventTypes.map((type) => {
                    const active = eventTypeFilter === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setEventTypeFilter(type)}
                        style={{
                          padding: "0.3rem 0.7rem",
                          borderRadius: 999,
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          border: active
                            ? "1px solid #ef4444"
                            : "1px solid rgba(15,23,42,0.1)",
                          background: active ? "#ef4444" : "#ffffff",
                          color: active ? "#ffffff" : "#475569",
                          cursor: "pointer",
                          textTransform: "capitalize",
                        }}
                      >
                        {type.toLowerCase()}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => setTab("scan")}
                  className="btn-cmd-primary"
                >
                  <QrCode size={14} /> Open QR Scanner
                </button>
              </div>
            </div>

            {filteredEvents.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                No events match your current filter.
              </div>
            ) : (
              <div
                className="events-responsive-grid"
                style={{ padding: "1.25rem" }}
              >
                {filteredEvents.map((ev) => (
                  <EventCard
                    key={ev.id}
                    event={ev}
                    isRegistered={registeredEventIds.has(ev.id)}
                    isRegistering={registeringId === ev.id}
                    onToggleRegister={handleToggleRegister}
                    onInfoClick={(item) => setSelectedEventInfo(item)}
                    onScanClick={() => setTab("scan")}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: ATTENDANCE LEDGER */}
      {tab === "attendance" && (
        <div className="space-y-5">
          <div
            style={{
              background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
              color: "#ffffff",
              borderRadius: 18,
              padding: "1.4rem 1.6rem",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1rem",
            }}
          >
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-red-400">
                Verified Participation Record
              </div>
              <h2 className="text-xl font-bold mt-1">
                {attendance.totalAttended} Total Events Attended
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Every verified QR check-in contributes toward your E-Club
                leadership standing.
              </p>
            </div>
            <button onClick={() => setTab("scan")} className="btn-cmd-primary">
              <QrCode size={15} /> Scan New Check-In
            </button>
          </div>

          <div className="stream-section">
            <div className="stream-header">
              <h3 className="stream-title">
                Attendance History ({filteredAttendance.length})
              </h3>
              <span className="tag-neutral">Verified Ledger</span>
            </div>

            {filteredAttendance.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No attendance entries found
                {query ? ` for "${searchTerm}"` : ""}.
              </div>
            ) : (
              filteredAttendance.map((item) => (
                <div key={item.id} className="stream-row">
                  <div className="flex items-center gap-3">
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                        background: "#ecfdf5",
                        color: "#059669",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <CheckCircle2 size={18} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm">
                          {item.events?.title || "Club Event"}
                        </span>
                        {item.events?.event_type && (
                          <span className="tag-red">
                            {item.events.event_type}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-1 flex items-center gap-3 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Clock size={12} />{" "}
                          {new Date(item.check_in_time).toLocaleString()}
                        </span>
                        {item.events?.venue && (
                          <span className="flex items-center gap-1">
                            <MapPin size={12} /> {item.events.venue}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      style={{
                        background: "#f1f5f9",
                        color: "#334155",
                        padding: "0.24rem 0.6rem",
                        borderRadius: 8,
                        fontSize: "0.68rem",
                        fontWeight: 700,
                        fontFamily: "monospace",
                      }}
                    >
                      {item.scan_method || "QR_SCAN"}
                    </span>
                    <span
                      style={{
                        background: "#ecfdf5",
                        color: "#065f46",
                        border: "1px solid #a7f3d0",
                        padding: "0.24rem 0.65rem",
                        borderRadius: 999,
                        fontSize: "0.7rem",
                        fontWeight: 700,
                      }}
                    >
                      Present
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 6: NOTIFICATIONS */}
      {tab === "notifications" && (
        <div className="stream-section">
          <div className="stream-header">
            <div className="flex items-center gap-2.5">
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: "rgba(239, 68, 68, 0.1)",
                  color: "#ef4444",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Bell size={16} />
              </div>
              <div>
                <h3 className="stream-title">Club Announcements & Alerts</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {filteredNotifications.length} broadcast
                  {filteredNotifications.length === 1 ? "" : "s"}
                </p>
              </div>
            </div>
          </div>

          {filteredNotifications.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No notifications available
              {query ? ` matching "${searchTerm}"` : ""}.
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {filteredNotifications.map((n, index) => (
                <div
                  key={n.id}
                  style={{
                    background: index === 0 ? "#fffafa" : "#ffffff",
                    border:
                      index === 0
                        ? "1px solid rgba(239, 68, 68, 0.25)"
                        : "1px solid rgba(15, 23, 42, 0.08)",
                    borderRadius: 14,
                    padding: "1.1rem 1.25rem",
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: "1rem",
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 11,
                        background: index === 0 ? "#ef4444" : "#f1f5f9",
                        color: index === 0 ? "#ffffff" : "#475569",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        marginTop: 2,
                      }}
                    >
                      <Bell size={16} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm">{n.title}</span>
                        <span className="tag-red" style={{ fontSize: "0.65rem" }}>
                          {n.target_audience || "ALL"}
                        </span>
                        {index === 0 && (
                          <span
                            style={{
                              background: "#0f172a",
                              color: "#ffffff",
                              fontSize: "0.62rem",
                              fontWeight: 700,
                              padding: "0.15rem 0.5rem",
                              borderRadius: 999,
                            }}
                          >
                            LATEST
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                        {n.message}
                      </p>
                      {n.created_at && (
                        <div className="text-xs text-slate-400 mt-2 flex items-center gap-1">
                          <Clock size={11} />{" "}
                          {new Date(n.created_at).toLocaleString()}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 7: IDEAS / SUGGESTIONS */}
      {tab === "suggestions" && (
        <div className="max-w-xl mx-auto">
          <form
            onSubmit={handleSuggestionSubmit}
            className="stream-section p-6 space-y-4"
            style={{ borderRadius: 18 }}
          >
            <div
              className="flex items-center gap-3 pb-3"
              style={{ borderBottom: "1px solid rgba(15,23,42,0.06)" }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: "rgba(239, 68, 68, 0.1)",
                  color: "#ef4444",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Sparkles size={18} />
              </div>
              <div>
                <h3 className="stream-title">Pitch an Idea to E-Club Admin</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Propose workshops, startup events, or operational
                  improvements.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Category
              </label>
              <select
                value={suggestion.category}
                onChange={(e) =>
                  setSuggestion({ ...suggestion, category: e.target.value })
                }
                className="w-full"
              >
                <option value="Events">Events & Workshops</option>
                <option value="Club Operations">Club Operations</option>
                <option value="Startups">Startup Incubation</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Your Proposal
              </label>
              <textarea
                required
                rows={5}
                placeholder="Share your idea in detail..."
                value={suggestion.message}
                onChange={(e) =>
                  setSuggestion({ ...suggestion, message: e.target.value })
                }
                className="w-full"
              />
            </div>

            <button
              type="submit"
              disabled={submittingSuggestion}
              className="btn-cmd-primary w-full"
            >
              <Send size={14} />{" "}
              {submittingSuggestion ? "Submitting..." : "Send Suggestion"}
            </button>
          </form>
        </div>
      )}

      {/* TAB 8: ENHANCED MEMBER PROFILE WITH EDIT IMAGE & EDIT MODE TOGGLE */}
      {tab === "profile" && (
        <div className="space-y-6">
          {/* Hidden File Input for Avatar Upload */}
          <input
            ref={avatarFileInputRef}
            type="file"
            accept="image/png, image/jpeg, image/webp, image/gif"
            onChange={handleAvatarFileChange}
            style={{ display: "none" }}
          />

          {/* Enhanced Profile Hero Card */}
          <div
            style={{
              position: "relative",
              overflow: "hidden",
              background:
                "linear-gradient(135deg, #0f172a 0%, #1e293b 62%, #291519 100%)",
              color: "#ffffff",
              borderRadius: 22,
              padding: "1.75rem",
              border: "1px solid rgba(239, 68, 68, 0.25)",
              boxShadow: "0 20px 40px -15px rgba(15, 23, 42, 0.28)",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1.25rem",
            }}
          >
            {/* Subtle decorative glow */}
            <div
              style={{
                position: "absolute",
                top: -60,
                right: -60,
                width: 200,
                height: 200,
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(239,68,68,0.22) 0%, transparent 70%)",
                pointerEvents: "none",
              }}
            />

            <div className="flex items-center gap-4 relative z-10">
              {/* Avatar with Interactive Edit Overlay */}
              <div
                onClick={() => {
                  if (isEditingProfile) {
                    avatarFileInputRef.current?.click();
                  }
                }}
                title={
                  isEditingProfile
                    ? "Click to change profile picture"
                    : "Click 'Edit Profile' to change photo"
                }
                style={{
                  position: "relative",
                  width: 78,
                  height: 78,
                  flexShrink: 0,
                  cursor: isEditingProfile ? "pointer" : "default",
                }}
              >
                {displayedAvatar && !avatarError ? (
                  <img
                    src={displayedAvatar}
                    alt={activeUser?.full_name || "Member Avatar"}
                    onError={() => setAvatarError(true)}
                    style={{
                      width: "100%",
                      height: "100%",
                      borderRadius: 20,
                      objectFit: "cover",
                      border: "2.5px solid #ef4444",
                      boxShadow: "0 10px 24px -6px rgba(239, 68, 68, 0.45)",
                      display: "block",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      borderRadius: 20,
                      background:
                        "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                      color: "#ffffff",
                      fontSize: "1.55rem",
                      fontWeight: 800,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: "0 10px 24px -6px rgba(239, 68, 68, 0.45)",
                      border: "2px solid rgba(255,255,255,0.2)",
                    }}
                  >
                    {(activeUser?.full_name || "EC")
                      .split(" ")
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()}
                  </div>
                )}

                {isEditingProfile && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      avatarFileInputRef.current?.click();
                    }}
                    aria-label="Change Profile Image"
                    style={{
                      position: "absolute",
                      bottom: -6,
                      right: -6,
                      width: 30,
                      height: 30,
                      borderRadius: 999,
                      background: "#ef4444",
                      color: "#ffffff",
                      border: "2.5px solid #0f172a",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.35)",
                    }}
                  >
                    <Camera size={14} />
                  </button>
                )}
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-extrabold m-0 tracking-tight">
                    {activeUser?.full_name}
                  </h2>
                  <span className="tag-red capitalize">
                    {activeUser?.membership_type || "Member"}
                  </span>
                  <span
                    style={{
                      background:
                        activeUser?.is_card_active !== false
                          ? "rgba(16,185,129,0.2)"
                          : "rgba(239,68,68,0.2)",
                      color:
                        activeUser?.is_card_active !== false
                          ? "#34d399"
                          : "#fca5a5",
                      border:
                        activeUser?.is_card_active !== false
                          ? "1px solid rgba(16,185,129,0.35)"
                          : "1px solid rgba(239,68,68,0.35)",
                      padding: "0.2rem 0.65rem",
                      borderRadius: 999,
                      fontSize: "0.68rem",
                      fontWeight: 700,
                    }}
                  >
                    {activeUser?.is_card_active !== false
                      ? "● PASS ACTIVE"
                      : "● PASS INACTIVE"}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1.5">
                  {activeUser?.email} •{" "}
                  {activeUser?.department || "Department Not Set"}
                  {activeUser?.academic_year
                    ? ` (Year ${activeUser.academic_year})`
                    : ""}
                </p>
                <div className="text-xs font-mono text-slate-400 mt-1 flex items-center gap-2 flex-wrap">
                  <span>Card: {activeUser?.virtual_card_number || "N/A"}</span>
                  <span>•</span>
                  <span>Enrollment: {activeUser?.enrollment_no || "N/A"}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap relative z-10">
              {!isEditingProfile ? (
                <button
                  type="button"
                  onClick={handleStartProfileEdit}
                  style={{
                    background: "rgba(255, 255, 255, 0.12)",
                    color: "#ffffff",
                    border: "1px solid rgba(255, 255, 255, 0.25)",
                    borderRadius: 11,
                    padding: "0.58rem 1rem",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <Pencil size={14} /> Edit Profile
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCancelProfileEdit}
                  style={{
                    background: "rgba(239, 68, 68, 0.2)",
                    color: "#fca5a5",
                    border: "1px solid rgba(239, 68, 68, 0.45)",
                    borderRadius: 11,
                    padding: "0.58rem 1rem",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <X size={14} /> Cancel Editing
                </button>
              )}

              <button
                onClick={() => setTab("virtual-id")}
                className="btn-cmd-primary"
              >
                <IdCard size={15} /> View & Download ID
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Columns: Complete Member Record */}
            <div className="lg:col-span-2 space-y-6">
              <div
                className="stream-section p-5"
                style={{
                  borderRadius: 18,
                  boxShadow: "0 10px 30px -15px rgba(15, 23, 42, 0.08)",
                }}
              >
                <div
                  className="flex items-center justify-between pb-3 mb-4"
                  style={{ borderBottom: "1px solid rgba(15, 23, 42, 0.06)" }}
                >
                  <div>
                    <h3 className="stream-title m-0">Complete Member Record</h3>
                    <p className="text-xs text-slate-500 mt-0.5 m-0">
                      Official E-Club & PIERC membership registry details
                    </p>
                  </div>
                  <span className="tag-neutral">Verified Member</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    {
                      icon: User,
                      label: "Full Name",
                      value: activeUser?.full_name || "—",
                    },
                    {
                      icon: Mail,
                      label: "Email Address",
                      value: activeUser?.email || "—",
                    },
                    {
                      icon: Hash,
                      label: "Enrollment Number",
                      value: activeUser?.enrollment_no || "—",
                    },
                    {
                      icon: Phone,
                      label: "Phone Number",
                      value: activeUser?.phone || "Not provided",
                    },
                    {
                      icon: Building2,
                      label: "Department",
                      value: activeUser?.department || "Not provided",
                    },
                    {
                      icon: GraduationCap,
                      label: "Academic Year",
                      value: activeUser?.academic_year
                        ? `Year ${activeUser.academic_year}`
                        : "Not provided",
                    },
                    {
                      icon: Users,
                      label: "Assigned Team",
                      value: activeUser?.teams?.name || "Unassigned",
                    },
                    {
                      icon: ShieldCheck,
                      label: "System Role & Tier",
                      value: `${(
                        activeUser?.system_role || "user"
                      ).toUpperCase()} • ${(
                        activeUser?.membership_type || "member"
                      ).toUpperCase()}`,
                    },
                    {
                      icon: IdCard,
                      label: "Virtual Card Number",
                      value: activeUser?.virtual_card_number || "—",
                      mono: true,
                    },
                    {
                      icon: Clock,
                      label: "Member Since",
                      value: activeUser?.created_at
                        ? new Date(activeUser.created_at).toLocaleDateString()
                        : "—",
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.label} className="profile-field-card">
                        <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
                          <span
                            style={{
                              width: 24,
                              height: 24,
                              borderRadius: 7,
                              background: "rgba(239, 68, 68, 0.1)",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Icon size={12} color="#ef4444" />
                          </span>
                          <span>{item.label}</span>
                        </div>
                        <div
                          className={`text-sm font-bold text-slate-900 mt-2 ${
                            item.mono ? "font-mono" : ""
                          }`}
                        >
                          {item.value}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Engagement Metrics Strip */}
                <div className="grid grid-cols-3 gap-3.5 mt-5">
                  <div
                    style={{
                      background:
                        "linear-gradient(135deg, #fff5f5 0%, #ffe4e6 100%)",
                      border: "1px solid rgba(239, 68, 68, 0.25)",
                      borderRadius: 14,
                      padding: "1rem 0.85rem",
                      textAlign: "center",
                    }}
                  >
                    <div className="text-xs text-slate-600 font-semibold">
                      Events Attended
                    </div>
                    <div className="text-2xl font-extrabold text-slate-900 mt-1">
                      {activeUser?.events_attended_count ??
                        attendance.totalAttended ??
                        0}
                    </div>
                  </div>
                  <div
                    style={{
                      background:
                        "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)",
                      border: "1px solid rgba(15, 23, 42, 0.08)",
                      borderRadius: 14,
                      padding: "1rem 0.85rem",
                      textAlign: "center",
                    }}
                  >
                    <div className="text-xs text-slate-600 font-semibold">
                      Registered Events
                    </div>
                    <div className="text-2xl font-extrabold text-slate-900 mt-1">
                      {registeredEventIds.size}
                    </div>
                  </div>
                  <div
                    style={{
                      background:
                        "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)",
                      border: "1px solid rgba(245, 158, 11, 0.28)",
                      borderRadius: 14,
                      padding: "1rem 0.85rem",
                      textAlign: "center",
                    }}
                  >
                    <div className="text-xs text-slate-700 font-semibold flex items-center justify-center gap-1">
                      <Award size={13} color="#d97706" /> Leadership Score
                    </div>
                    <div className="text-2xl font-extrabold text-slate-900 mt-1">
                      {activeUser?.leadership_score ?? 0}
                    </div>
                  </div>
                </div>

                {activeUser?.admin_remarks && (
                  <div
                    className="mt-4"
                    style={{
                      background: "#fefce8",
                      border: "1px solid #fde047",
                      borderRadius: 12,
                      padding: "0.85rem 1rem",
                    }}
                  >
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-800">
                      Admin Remarks
                    </div>
                    <p className="text-xs text-amber-900 mt-1 m-0">
                      {activeUser.admin_remarks}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Locked/Editable Personal Details Panel */}
            <div>
              <form
                onSubmit={handleProfileSave}
                className="stream-section p-5 space-y-4"
                style={{
                  borderRadius: 18,
                  border: isEditingProfile
                    ? "1.5px solid rgba(239, 68, 68, 0.45)"
                    : "1px solid rgba(15, 23, 42, 0.08)",
                  boxShadow: isEditingProfile
                    ? "0 16px 36px -14px rgba(239, 68, 68, 0.18)"
                    : "0 10px 30px -15px rgba(15, 23, 42, 0.08)",
                  transition: "all 0.25s ease",
                }}
              >
                <div
                  className="flex items-start justify-between gap-2 pb-3"
                  style={{ borderBottom: "1px solid rgba(15, 23, 42, 0.06)" }}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="stream-title m-0">Personal Details</h3>
                      {isEditingProfile ? (
                        <span
                          style={{
                            background: "rgba(239, 68, 68, 0.12)",
                            color: "#dc2626",
                            fontSize: "0.65rem",
                            fontWeight: 800,
                            padding: "0.18rem 0.55rem",
                            borderRadius: 999,
                            textTransform: "uppercase",
                          }}
                        >
                          Editing
                        </span>
                      ) : (
                        <span
                          style={{
                            background: "#f1f5f9",
                            color: "#475569",
                            fontSize: "0.65rem",
                            fontWeight: 700,
                            padding: "0.18rem 0.55rem",
                            borderRadius: 999,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <Lock size={10} /> Locked
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1 m-0">
                      {isEditingProfile
                        ? "Update your photo or details and click Save Changes."
                        : "Click Edit Profile to modify your photo & details."}
                    </p>
                  </div>

                  {!isEditingProfile && (
                    <button
                      type="button"
                      onClick={handleStartProfileEdit}
                      className="btn-cmd-primary"
                      style={{
                        padding: "0.42rem 0.78rem",
                        fontSize: "0.74rem",
                        flexShrink: 0,
                      }}
                    >
                      <Pencil size={13} /> Edit
                    </button>
                  )}
                </div>

                {/* Profile Image Editor Block */}
                <div
                  style={{
                    background: isEditingProfile ? "#fffafa" : "#f8fafc",
                    border: isEditingProfile
                      ? "1px dashed rgba(239, 68, 68, 0.45)"
                      : "1px solid rgba(15, 23, 42, 0.08)",
                    borderRadius: 14,
                    padding: "0.85rem",
                  }}
                >
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Profile Photo
                  </label>

                  <div className="flex items-center gap-3">
                    {displayedAvatar && !avatarError ? (
                      <img
                        src={displayedAvatar}
                        alt="Preview"
                        onError={() => setAvatarError(true)}
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: 12,
                          objectFit: "cover",
                          border: "1.5px solid #ef4444",
                          flexShrink: 0,
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: 12,
                          background: "#0f172a",
                          color: "#ffffff",
                          fontSize: "0.95rem",
                          fontWeight: 800,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        {(activeUser?.full_name || "EC")
                          .split(" ")
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join("")
                          .toUpperCase()}
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      {isEditingProfile ? (
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => avatarFileInputRef.current?.click()}
                            className="btn-cmd-dark"
                            style={{
                              padding: "0.38rem 0.7rem",
                              fontSize: "0.72rem",
                            }}
                          >
                            <Upload size={12} /> Upload Photo
                          </button>

                          {profileForm.avatar_url && (
                            <button
                              type="button"
                              onClick={handleRemoveAvatar}
                              className="btn-cmd-ghost"
                              style={{
                                padding: "0.38rem 0.65rem",
                                fontSize: "0.72rem",
                                color: "#dc2626",
                                borderColor: "rgba(239, 68, 68, 0.3)",
                              }}
                            >
                              <Trash2 size={12} /> Remove
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="text-xs text-slate-500">
                          {displayedAvatar
                            ? "Custom profile photo active"
                            : "Default initials avatar"}
                        </div>
                      )}
                      <div className="text-[11px] text-slate-400 mt-1">
                        PNG, JPG or WEBP • Max 2 MB
                      </div>
                    </div>
                  </div>

                  {isEditingProfile && (
                    <div className="mt-2.5">
                      <input
                        type="url"
                        value={
                          profileForm.avatar_url?.startsWith("data:")
                            ? ""
                            : profileForm.avatar_url || ""
                        }
                        onChange={(e) => {
                          setAvatarError(false);
                          setProfileForm({
                            ...profileForm,
                            avatar_url: e.target.value,
                          });
                        }}
                        className="w-full profile-input-active"
                        style={{ fontSize: "0.75rem", padding: "0.45rem 0.65rem" }}
                        placeholder="Or paste image URL (https://...)"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Full Name
                  </label>
                  <input
                    value={profileForm.full_name}
                    disabled={!isEditingProfile}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        full_name: e.target.value,
                      })
                    }
                    className={`w-full ${
                      isEditingProfile
                        ? "profile-input-active"
                        : "profile-input-locked"
                    }`}
                    placeholder="Full Name"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    value={profileForm.phone}
                    disabled={!isEditingProfile}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, phone: e.target.value })
                    }
                    className={`w-full ${
                      isEditingProfile
                        ? "profile-input-active"
                        : "profile-input-locked"
                    }`}
                    placeholder="+91 XXXXX XXXXX"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Department
                  </label>
                  <input
                    value={profileForm.department}
                    disabled={!isEditingProfile}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        department: e.target.value,
                      })
                    }
                    className={`w-full ${
                      isEditingProfile
                        ? "profile-input-active"
                        : "profile-input-locked"
                    }`}
                    placeholder="e.g., B.Tech CSE"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Academic Year
                  </label>
                  <select
                    value={profileForm.academic_year}
                    disabled={!isEditingProfile}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        academic_year: e.target.value,
                      })
                    }
                    className={`w-full ${
                      isEditingProfile
                        ? "profile-input-active"
                        : "profile-input-locked"
                    }`}
                  >
                    <option value="">Select Year</option>
                    <option value="1">1st Year</option>
                    <option value="2">2nd Year</option>
                    <option value="3">3rd Year</option>
                    <option value="4">4th Year</option>
                    <option value="5">5th Year</option>
                  </select>
                </div>

                {!isEditingProfile ? (
                  <button
                    type="button"
                    onClick={handleStartProfileEdit}
                    className="btn-cmd-dark w-full"
                  >
                    <Pencil size={14} /> Edit Profile
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      disabled={savingProfile}
                      onClick={handleCancelProfileEdit}
                      className="btn-cmd-ghost w-full"
                      style={{ justifyContent: "center" }}
                    >
                      <RotateCcw size={14} /> Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="btn-cmd-primary w-full"
                      style={{ justifyContent: "center" }}
                    >
                      <Save size={14} />{" "}
                      {savingProfile ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      )}
    </BentoLayout>
  );
}
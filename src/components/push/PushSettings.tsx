"use client";

import { useEffect, useState } from "react";

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

type Status = "loading" | "unsupported" | "no-key" | "denied" | "idle" | "subscribed";
type Message = { type: "success" | "error"; text: string } | null;

// Kunci VAPID publik berformat base64url; PushManager.subscribe butuh Uint8Array.
function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let index = 0; index < raw.length; index += 1) {
    bytes[index] = raw.charCodeAt(index);
  }
  return bytes;
}

async function postJson(url: string, method: "POST" | "DELETE", body: unknown) {
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data: { error?: string } = await response.json().catch(() => ({}));
  return { ok: response.ok, data };
}

const INFO: Partial<Record<Status, string>> = {
  loading: "Memeriksa dukungan browser...",
  unsupported: "Browser ini tidak mendukung notifikasi. Coba Chrome, Edge, atau Firefox terbaru.",
  "no-key": "Notifikasi browser belum diaktifkan di server. Hasil lamaran tetap bisa dilihat pada pemberitahuan di atas.",
  denied:
    "Izin notifikasi diblokir. Ubah lewat pengaturan situs di browser (ikon gembok di address bar), lalu muat ulang halaman.",
};

const buttonClass =
  "px-4 py-2.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a65f40] disabled:cursor-not-allowed disabled:opacity-60";

// Tombol aktif/nonaktif notifikasi untuk pelamar. Izin notifikasi HANYA diminta
// lewat klik pengguna, bukan otomatis saat halaman dibuka.
export default function PushSettings() {
  const [status, setStatus] = useState<Status>("loading");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message>(null);

  useEffect(() => {
    let cancelled = false;

    async function detect() {
      const supported =
        "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
      if (!supported) return !cancelled && setStatus("unsupported");
      if (!VAPID_PUBLIC_KEY) return !cancelled && setStatus("no-key");
      const configResponse = await fetch("/api/push/status", { cache: "no-store" });
      const config = await configResponse.json().catch(() => ({ configured: false }));
      if (!configResponse.ok || !config.configured) return !cancelled && setStatus("no-key");
      if (Notification.permission === "denied") return !cancelled && setStatus("denied");

      const registration = await navigator.serviceWorker.getRegistration("/sw.js");
      const subscription = await registration?.pushManager.getSubscription();
      if (!cancelled) setStatus(subscription ? "subscribed" : "idle");
    }

    detect().catch(() => !cancelled && setStatus("unsupported"));
    return () => {
      cancelled = true;
    };
  }, []);

  async function subscribe() {
    if (!VAPID_PUBLIC_KEY) return;
    setBusy(true);
    setMessage(null);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus(permission === "denied" ? "denied" : "idle");
        setMessage({ type: "error", text: "Izin notifikasi tidak diberikan." });
        return;
      }

      await navigator.serviceWorker.register("/sw.js");
      const registration = await navigator.serviceWorker.ready;

      const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
        }));

      const result = await postJson("/api/push/subscribe", "POST", subscription.toJSON());
      if (!result.ok) {
        // Server menolak: batalkan subscription lokal agar tidak menggantung.
        await subscription.unsubscribe();
        setMessage({ type: "error", text: result.data.error ?? "Gagal menyimpan pengaturan notifikasi." });
        return;
      }

      setStatus("subscribed");
      setMessage({ type: "success", text: "Notifikasi aktif di browser ini." });
    } catch {
      setMessage({ type: "error", text: "Gagal mengaktifkan notifikasi di browser ini." });
    } finally {
      setBusy(false);
    }
  }

  async function unsubscribe() {
    setBusy(true);
    setMessage(null);
    try {
      const registration = await navigator.serviceWorker.getRegistration("/sw.js");
      const subscription = await registration?.pushManager.getSubscription();
      if (subscription) {
        await postJson("/api/push/subscribe", "DELETE", { endpoint: subscription.endpoint });
        await subscription.unsubscribe();
      }
      setStatus("idle");
      setMessage({ type: "success", text: "Notifikasi dimatikan di browser ini." });
    } catch {
      setMessage({ type: "error", text: "Gagal mematikan notifikasi." });
    } finally {
      setBusy(false);
    }
  }

  const info = INFO[status];

  return (
    <div className="space-y-3">
      {info && (
        <p role="status" className="bg-[#f7f4ee] px-3 py-2 text-xs text-[#655d52]">
          {info}
        </p>
      )}

      {status === "idle" && (
        <button
          type="button"
          onClick={subscribe}
          disabled={busy}
          className={`${buttonClass} bg-[#29251f] text-white hover:bg-[#a65f40]`}
        >
          {busy ? "Memproses..." : "Aktifkan notifikasi"}
        </button>
      )}

      {status === "subscribed" && (
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-medium text-emerald-700">Notifikasi aktif di browser ini</span>
          <button
            type="button"
            onClick={unsubscribe}
            disabled={busy}
            className={`${buttonClass} border border-[#dcd5ca] text-[#51483e] hover:border-[#25211c]`}
          >
            {busy ? "Memproses..." : "Matikan"}
          </button>
        </div>
      )}

      {message && (
        <p
          role={message.type === "error" ? "alert" : "status"}
          className={`px-3 py-2 text-xs ${
            message.type === "error" ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"
          }`}
        >
          {message.text}
        </p>
      )}
    </div>
  );
}

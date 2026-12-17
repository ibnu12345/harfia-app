"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Users,
  UserPlus,
  Send,
  MessageCircle,
  Search,
  Check,
  Trash2,
  Globe,
  LogIn,
} from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase";
import { HarfiaProfile } from "@/lib/harfia-store";
import { playSoftChime } from "@/lib/audio";

interface PublicUser {
  id: string;
  display_name: string;
  username: string | null;
  harfia_code: string | null;
  xp: number;
  league: string;
}

interface FriendItem {
  id: number;
  friend_id: string;
  friend_name: string;
}

interface ChatMessage {
  id: number;
  sender_id: string;
  sender_name: string;
  recipient_id: string | null;
  content: string;
  created_at: string;
}

interface FriendsChatPanelProps {
  profile: HarfiaProfile;
  onOpenAuth: () => void;
}

export function FriendsChatPanel({ profile, onOpenAuth }: FriendsChatPanelProps) {
  const [subTab, setSubTab] = useState<"chat" | "friends">("chat");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<PublicUser[]>([]);
  const [friends, setFriends] = useState<FriendItem[]>([]);
  const [activeChatTarget, setActiveChatTarget] = useState<{
    id: string | null;
    name: string;
  }>({ id: null, name: "Obrolan Umum Harfia" });
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  const loadFriends = async () => {
    const supabase = getSupabaseClient();
    if (!supabase || profile.isGuest) return;
    const { data } = await supabase
      .from("harfia_friendships")
      .select("id, friend_id, friend_name")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false });
    if (data) setFriends(data);
  };

  const loadMessages = async () => {
    const supabase = getSupabaseClient();
    if (!supabase || profile.isGuest) return;

    let query = supabase
      .from("harfia_messages")
      .select("*")
      .order("created_at", { ascending: true })
      .limit(60);

    if (activeChatTarget.id === null) {
      query = query.is("recipient_id", null);
    } else {
      query = query.or(
        `and(sender_id.eq.${profile.id},recipient_id.eq.${activeChatTarget.id}),and(sender_id.eq.${activeChatTarget.id},recipient_id.eq.${profile.id})`
      );
    }

    const { data } = await query;
    if (data) setMessages(data as ChatMessage[]);
  };

  useEffect(() => {
    if (profile.isGuest) return;
    loadFriends();
  }, [profile.id, profile.isGuest]);

  useEffect(() => {
    if (profile.isGuest) return;
    loadMessages();

    const supabase = getSupabaseClient();
    if (!supabase) return;

    const channel = supabase
      .channel(`harfia-chat-${activeChatTarget.id ?? "public"}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "harfia_messages" },
        () => {
          loadMessages();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile.id, profile.isGuest, activeChatTarget.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSearchUsers = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase || profile.isGuest) return;

    let query = supabase
      .from("harfia_profiles")
      .select("id, display_name, username, harfia_code, xp, league")
      .neq("id", profile.id)
      .limit(20);

    const q = searchQuery.trim().replace(/^@+/, "");
    if (q) {
      query = query.or(
        `display_name.ilike.%${q}%,username.ilike.%${q}%,harfia_code.ilike.%${q}%`
      );
    }

    const { data } = await query;
    if (data) setSearchResults(data as PublicUser[]);
  };

  useEffect(() => {
    if (subTab === "friends" && !profile.isGuest) {
      const supabase = getSupabaseClient();
      if (!supabase) return;
      supabase
        .from("harfia_profiles")
        .select("id, display_name, username, harfia_code, xp, league")
        .neq("id", profile.id)
        .limit(20)
        .then(({ data }) => {
          if (data) setSearchResults(data as PublicUser[]);
        });
    }
  }, [subTab, profile.id, profile.isGuest]);

  const handleAddFriend = async (user: PublicUser) => {
    const supabase = getSupabaseClient();
    if (!supabase || profile.isGuest) return;

    await supabase.from("harfia_friendships").upsert(
      {
        user_id: profile.id,
        friend_id: user.id,
        friend_name: user.display_name,
      },
      { onConflict: "user_id,friend_id" }
    );
    playSoftChime("success");
    loadFriends();
  };

  const handleRemoveFriend = async (friendId: string) => {
    const supabase = getSupabaseClient();
    if (!supabase || profile.isGuest) return;
    await supabase
      .from("harfia_friendships")
      .delete()
      .eq("user_id", profile.id)
      .eq("friend_id", friendId);
    loadFriends();
  };

  const handleSendHighFive = async (friend: FriendItem) => {
    const supabase = getSupabaseClient();
    if (!supabase || profile.isGuest) return;
    await supabase.from("harfia_messages").insert({
      sender_id: profile.id,
      sender_name: profile.displayName,
      recipient_id: friend.friend_id,
      content: "🙌 Mengirim semangat & tos mengaji untukmu! Ayo lanjut!",
    });
    playSoftChime("combo");
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = newMessage.trim();
    if (!text || sending || profile.isGuest) return;

    const supabase = getSupabaseClient();
    if (!supabase) return;

    setSending(true);
    try {
      const { error } = await supabase.from("harfia_messages").insert({
        sender_id: profile.id,
        sender_name: profile.displayName,
        recipient_id: activeChatTarget.id,
        content: text,
      });
      if (!error) {
        setNewMessage("");
        playSoftChime("tap");
        loadMessages();
      }
    } finally {
      setSending(false);
    }
  };

  if (profile.isGuest) {
    return (
      <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-8 text-center space-y-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E7F7F3] text-[#359681]">
          <Users className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-extrabold text-[#1F3A36]">
          Masuk untuk Tambah Teman &amp; Chatting!
        </h2>
        <p className="text-sm text-[#5E7671] max-w-md mx-auto leading-relaxed">
          Saat ini Anda memakai <strong>Mode Tamu</strong>. Silakan masuk dengan <strong>Google</strong> atau <strong>Email</strong> agar Anda punya identitas akun untuk menambah teman dan saling menyapa di chat.
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="btn-harfia cursor-pointer inline-flex items-center gap-2 rounded-2xl bg-[#48B8A0] px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#359681]"
        >
          <LogIn className="h-4 w-4" />
          Masuk / Daftar Sekarang
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-3xl bg-[#48B8A0] p-5 text-white shadow-[0_5px_0_#359681]">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-0.5 text-xs font-extrabold">
          <Users className="h-3.5 w-3.5" />
          Komunitas Harfia
        </div>
        <h1 className="mt-1.5 text-xl sm:text-2xl font-extrabold">
          Teman &amp; Obrolan Mengaji
        </h1>
        <p className="text-xs sm:text-sm text-white/95 mt-0.5">
          Cari teman baru, tambah ke daftar teman, dan saling menyemangati!
        </p>
      </div>

      {/* Sub-tab Chat / Teman */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setSubTab("chat")}
          className={`btn-harfia cursor-pointer flex items-center justify-center gap-2 rounded-2xl border-2 py-3 text-xs sm:text-sm font-extrabold ${
            subTab === "chat"
              ? "bg-[#E7F7F3] border-[#48B8A0] text-[#2B8270]"
              : "bg-white border-[#E5E7E2] text-[#5E7671]"
          }`}
        >
          <MessageCircle className="h-4 w-4" />
          Ruang Chat
        </button>
        <button
          type="button"
          onClick={() => setSubTab("friends")}
          className={`btn-harfia cursor-pointer flex items-center justify-center gap-2 rounded-2xl border-2 py-3 text-xs sm:text-sm font-extrabold ${
            subTab === "friends"
              ? "bg-[#FEF5E4] border-[#F5B041] text-[#B9770E]"
              : "bg-white border-[#E5E7E2] text-[#5E7671]"
          }`}
        >
          <UserPlus className="h-4 w-4" />
          Teman ({friends.length})
        </button>
      </div>

      {/* TAB CHAT */}
      {subTab === "chat" && (
        <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-4 sm:p-5 space-y-4">
          {/* Pilih Saluran Chat */}
          <div className="flex flex-wrap gap-2 pb-3 border-b border-[#E5E7E2]">
            <button
              type="button"
              onClick={() =>
                setActiveChatTarget({ id: null, name: "Obrolan Umum Harfia" })
              }
              className={`cursor-pointer inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold border ${
                activeChatTarget.id === null
                  ? "bg-[#48B8A0] text-white border-[#359681]"
                  : "bg-[#FAF9F6] text-[#5E7671] border-[#E5E7E2]"
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              Umum
            </button>

            {friends.map((f) => (
              <button
                key={f.friend_id}
                type="button"
                onClick={() =>
                  setActiveChatTarget({ id: f.friend_id, name: f.friend_name })
                }
                className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-extrabold border ${
                  activeChatTarget.id === f.friend_id
                    ? "bg-[#F5B041] text-white border-[#D48E1D]"
                    : "bg-[#FAF9F6] text-[#1F3A36] border-[#E5E7E2]"
                }`}
              >
                {f.friend_name}
              </button>
            ))}
          </div>

          <p className="text-xs font-extrabold text-[#359681]">
            Sedang di: {activeChatTarget.name}
          </p>

          {/* Daftar Pesan */}
          <div className="h-72 overflow-y-auto rounded-2xl bg-[#FAF9F6] border border-[#E5E7E2] p-3.5 space-y-2.5">
            {messages.length === 0 ? (
              <p className="text-center text-xs text-[#8A9794] pt-20">
                Belum ada pesan di sini. Yuk kirim salam duluan! 👋
              </p>
            ) : (
              messages.map((msg) => {
                const isMe = msg.sender_id === profile.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                  >
                    <span className="text-[10px] font-bold text-[#5E7671] mb-0.5 px-1">
                      {isMe ? "Kamu" : msg.sender_name}
                    </span>
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-xs sm:text-sm leading-relaxed ${
                        isMe
                          ? "bg-[#48B8A0] text-white rounded-br-xs"
                          : "bg-white border border-[#E5E7E2] text-[#1F3A36] rounded-bl-xs"
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          {/* Form Kirim Pesan */}
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder={`Tulis pesan ke ${activeChatTarget.name}...`}
              maxLength={300}
              className="flex-1 rounded-2xl border-2 border-[#E5E7E2] bg-[#FAF9F6] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#1F3A36] outline-none focus:border-[#48B8A0] focus:bg-white"
            />
            <button
              type="submit"
              disabled={sending || !newMessage.trim()}
              className="btn-harfia cursor-pointer inline-flex items-center justify-center rounded-2xl bg-[#48B8A0] px-4 py-2.5 text-white shadow-[0_3px_0_#359681] disabled:opacity-50"
              aria-label="Kirim pesan"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* TAB TEMAN */}
      {subTab === "friends" && (
        <div className="space-y-4">
          {/* Cari Pengguna */}
          <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-[#1F3A36]">
              Cari &amp; Tambah Teman Baru
            </h2>
            <form onSubmit={handleSearchUsers} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-[#8A9794] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama, @username, atau ID (misal: HRF-A1B2)..."
                  className="w-full rounded-2xl border-2 border-[#E5E7E2] bg-[#FAF9F6] pl-10 pr-4 py-2.5 text-xs sm:text-sm font-semibold text-[#1F3A36] outline-none focus:border-[#48B8A0]"
                />
              </div>
              <button
                type="submit"
                className="btn-harfia cursor-pointer rounded-2xl bg-[#48B8A0] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_3px_0_#359681]"
              >
                Cari
              </button>
            </form>

            <div className="space-y-2 max-h-60 overflow-y-auto pt-1">
              {searchResults.length === 0 ? (
                <p className="text-xs text-[#5E7671]">
                  Belum ada pengguna lain yang ditemukan.
                </p>
              ) : (
                searchResults.map((u) => {
                  const alreadyAdded = friends.some((f) => f.friend_id === u.id);
                  return (
                    <div
                      key={u.id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-[#E5E7E2] bg-[#FAF9F6] p-3"
                    >
                      <div>
                        <p className="text-xs sm:text-sm font-extrabold text-[#1F3A36]">
                          {u.display_name}
                        </p>
                        <p className="text-[11px] text-[#5E7671]">
                          @{u.username ?? "harfia"} • {u.harfia_code ?? ""} • {u.xp} XP
                        </p>
                      </div>
                      {alreadyAdded ? (
                        <span className="inline-flex items-center gap-1 rounded-xl bg-[#E7F7F3] px-3 py-1.5 text-xs font-extrabold text-[#2B8270]">
                          <Check className="h-3.5 w-3.5" />
                          Berteman
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAddFriend(u)}
                          className="cursor-pointer inline-flex items-center gap-1 rounded-xl bg-[#F5B041] px-3 py-1.5 text-xs font-extrabold text-white"
                        >
                          <UserPlus className="h-3.5 w-3.5" />
                          Tambah
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Daftar Teman Saya */}
          <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-[#1F3A36]">
              Daftar Teman Saya ({friends.length})
            </h2>
            {friends.length === 0 ? (
              <p className="text-xs text-[#5E7671]">
                Kamu belum menambahkan teman. Cari nama teman di atas lalu klik Tambah!
              </p>
            ) : (
              <div className="space-y-2">
                {friends.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between rounded-2xl border border-[#E5E7E2] bg-[#FAF9F6] p-3"
                  >
                    <span className="text-xs sm:text-sm font-extrabold text-[#1F3A36]">
                      {f.friend_name}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSendHighFive(f)}
                        className="cursor-pointer rounded-xl bg-[#FEF5E4] border border-[#F5B041]/50 px-2.5 py-1.5 text-xs font-extrabold text-[#B9770E]"
                        title="Kirim semangat ke teman"
                      >
                        🙌 Tos!
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveChatTarget({
                            id: f.friend_id,
                            name: f.friend_name,
                          });
                          setSubTab("chat");
                        }}
                        className="cursor-pointer inline-flex items-center gap-1 rounded-xl bg-[#48B8A0] px-3 py-1.5 text-xs font-extrabold text-white"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Chat
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveFriend(f.friend_id)}
                        aria-label="Hapus teman"
                        className="cursor-pointer rounded-xl p-1.5 text-[#8A9794] hover:text-[#B83B3B]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

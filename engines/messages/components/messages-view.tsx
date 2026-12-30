"use client";

import { useT } from "@/components/i18n/language";
import { fetchMessages, markConversationRead, sendMessage } from "@/lib/actions/messages";
import { FeatureScreen, Avatar, Button, Card, CardContent, EmptyState, Input, Textarea, useToast } from "@/systems/design-system";
import { Skeleton } from "@/components/ui";
import { useRealtimeMessages } from "@/hooks/use-realtime-messages";
import { formatDistanceToNow, formatInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Message } from "@/types/database.types";
import { ArrowLeft, MessageSquare, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState, useTransition, type KeyboardEvent } from "react";

type ConversationItem = {
  id: string;
  name: string;
  avatarUrl: string | null;
  preview: string;
  time: string;
  unread: boolean;
};

type MessagesViewProps = {
  conversations: ConversationItem[];
  initialMessages: Message[];
  activeConversationId?: string;
  currentUserId: string;
};

function formatDayLabel(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOfDay(now) - startOfDay(date)) / 86400000);

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return date.toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
  });
}

export function MessagesView({
  conversations,
  initialMessages,
  activeConversationId,
  currentUserId,
}: MessagesViewProps) {
  const t = useT();
  const { toast } = useToast();
  const router = useRouter();
  const [conversationList, setConversationList] = useState(conversations);
  const [active, setActive] = useState(activeConversationId ?? conversations[0]?.id ?? "");
  const [mobileShowThread, setMobileShowThread] = useState(Boolean(activeConversationId));
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState(initialMessages);
  const [body, setBody] = useState("");
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(
    () => conversationList.filter((c) => c.name.toLowerCase().includes(query.toLowerCase())),
    [conversationList, query]
  );

  const selected = conversationList.find((c) => c.id === active);

  const loadMessages = useCallback(async (conversationId: string) => {
    setLoadingMessages(true);
    try {
      const data = await fetchMessages(conversationId);
      setMessages(data);
    } catch {
      toast(t("Could not load messages"), "error");
    } finally {
      setLoadingMessages(false);
    }
  }, [toast, t]);

  const onRealtimeMessage = useCallback(
    (message: Message) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === message.id)) return prev;
        return [...prev, message];
      });

      // Thread is already open — mark incoming messages from others read immediately
      // instead of waiting for the next full page load.
      if (message.sender_id !== currentUserId) {
        void markConversationRead(message.conversation_id);
      }
    },
    [currentUserId]
  );

  useRealtimeMessages(active || null, onRealtimeMessage);

  const handleSelectConversation = (conversationId: string) => {
    setActive(conversationId);
    setMobileShowThread(true);
    void loadMessages(conversationId);
    router.replace(`/messages?conversation=${encodeURIComponent(conversationId)}`, { scroll: false });
  };

  const handleSend = () => {
    if (!body.trim() || !active) return;
    const text = body.trim();
    startTransition(async () => {
      const result = await sendMessage(active, text);
      if (result.error) {
        toast(result.error, "error");
        return;
      }
      if (result.message) {
        const sent = result.message;
        setMessages((prev) => {
          if (prev.some((m) => m.id === sent.id)) return prev;
          return [...prev, sent];
        });
        setConversationList((prev) =>
          prev.map((c) =>
            c.id === active
              ? { ...c, preview: sent.body, time: sent.created_at, unread: false }
              : c
          )
        );
        setBody("");
      }
    });
  };

  const handleComposerKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const threadPanel = selected ? (
    <>
      <div className="flex items-center gap-3 border-b border-border-subtle p-4">
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-xl text-fg-muted hover:bg-bg-hover lg:hidden"
          onClick={() => setMobileShowThread(false)}
          aria-label={t("Back to conversations")}
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <Avatar
          fallback={formatInitials(selected.name)}
          size="sm"
          src={selected.avatarUrl ?? undefined}
        />
        <p className="text-sm font-semibold">{selected.name}</p>
      </div>
      <CardContent className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
        {loadingMessages ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className={cn("h-12 rounded-2xl", i % 2 === 0 ? "w-3/5" : "ml-auto w-2/5")} />
            ))}
          </div>
        ) : messages.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title={t("Start the conversation")}
            description={t("Send a message to break the ice.")}
          />
        ) : (
          (() => {
            let lastDayKey = "";
            return messages.map((m) => {
              const isOwn = m.sender_id === currentUserId;
              const dayKey = new Date(m.created_at).toDateString();
              const showSeparator = dayKey !== lastDayKey;
              lastDayKey = dayKey;
              return (
                <div key={m.id} className="contents">
                  {showSeparator && (
                    <div className="my-1 flex items-center justify-center">
                      <span className="rounded-full bg-bg-surface px-3 py-1 text-[11px] font-medium text-fg-faint">
                        {formatDayLabel(m.created_at)}
                      </span>
                    </div>
                  )}
                  <div
                    className={cn(
                      "max-w-[80%] rounded-2xl px-4 py-3 text-sm",
                      isOwn ? "ml-auto bg-brand text-white" : "bg-bg-surface text-fg-secondary"
                    )}
                  >
                    {m.body}
                  </div>
                </div>
              );
            });
          })()
        )}
      </CardContent>
      <div className="flex items-end gap-2 border-t border-border-subtle p-4">
        <Textarea
          placeholder={t("Type a message... (Shift+Enter for a new line)")}
          className="min-h-0 flex-1 resize-none py-2.5"
          rows={2}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          aria-label={t("Message input")}
          onKeyDown={handleComposerKeyDown}
        />
        <Button onClick={handleSend} disabled={isPending || !body.trim()} isLoading={isPending}>
          {t("Send")}
        </Button>
      </div>
    </>
  ) : (
    <CardContent className="flex flex-1 items-center justify-center p-6">
      <EmptyState
        icon={MessageSquare}
        title={t("Select a conversation")}
        description={t("Choose someone from your list to view messages.")}
      />
    </CardContent>
  );

  return (
    <FeatureScreen
      label={t("Messages")}
      title={t("Messages")}
      description={t("Stay connected with your builders.")}
    >
      {conversationList.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title={t("No conversations yet")}
          description={t("Connect with builders from the Community page, then send a direct message to start chatting.")}
          action={{ label: t("Find people"), href: "/community?tab=people" }}
        />
      ) : (
        <div className="flex min-h-[480px] flex-col overflow-hidden rounded-2xl border border-border lg:grid lg:h-[min(720px,calc(100vh-16rem))] lg:grid-cols-5">
          <div
            className={cn(
              "border-b border-border-subtle lg:col-span-2 lg:border-b-0 lg:border-r",
              mobileShowThread && "hidden lg:block"
            )}
          >
            <div className="border-b border-border-subtle p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-faint" aria-hidden />
                <Input
                  className="pl-10"
                  placeholder={t("Search conversations...")}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label={t("Search conversations")}
                />
              </div>
            </div>
            <div className="max-h-[40vh] overflow-y-auto lg:max-h-none lg:flex-1" role="list">
              {filtered.length === 0 ? (
                <div className="p-6">
                  <EmptyState
                    icon={Search}
                    title={t("No conversations match")}
                    description={query ? `Nothing found for "${query}".` : t("No conversations yet.")}
                    action={
                      query
                        ? { label: t("Clear search"), onClick: () => setQuery("") }
                        : undefined
                    }
                  />
                </div>
              ) : (
              filtered.map((convo) => (
                <button
                  key={convo.id}
                  type="button"
                  role="listitem"
                  onClick={() => handleSelectConversation(convo.id)}
                  className={cn(
                    "flex w-full items-center gap-3 border-b border-border-subtle px-4 py-3.5 text-left transition-colors hover:bg-bg-hover",
                    active === convo.id && "bg-bg-active",
                    convo.unread && "bg-brand/5"
                  )}
                >
                  <Avatar
                    fallback={formatInitials(convo.name)}
                    size="sm"
                    className="rounded-lg"
                    src={convo.avatarUrl ?? undefined}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <p className={cn("truncate text-sm", convo.unread ? "font-semibold" : "text-fg-secondary")}>
                        {convo.name}
                      </p>
                      {convo.time && (
                        <span className="text-[11px] text-fg-faint">
                          {formatDistanceToNow(convo.time)}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-fg-muted">{convo.preview}</p>
                  </div>
                </button>
              ))
              )}
            </div>
          </div>

          <Card
            className={cn(
              "flex flex-col rounded-none border-0 lg:col-span-3",
              !mobileShowThread && "hidden lg:flex"
            )}
          >
            {threadPanel}
          </Card>
        </div>
      )}
    </FeatureScreen>
  );
}

import { useRef, useState, type FormEvent } from "react";
import { Bot, Mic, MicOff, Send, Sparkles } from "lucide-react";
import { Card } from "../components/common/Card.tsx";
import { PageHeader } from "../components/common/PageHeader";
import { useApp } from "../hooks/useApp";
import { assistantGreeting, getDemoReply, quickPrompts } from "../data/assistant";
import { doctors } from "../data/doctors";
import { answerFromAppData } from "../utils/assistantAnswers";
import type { ChatMessage } from "../types";

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((event: { results: { 0: { 0: { transcript: string } } } }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechCtor = new () => SpeechRecognitionLike;

function getSpeechCtor(): SpeechCtor | null {
  const w = window as unknown as { SpeechRecognition?: SpeechCtor; webkitSpeechRecognition?: SpeechCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function makeMessage(sender: ChatMessage["sender"], text: string): ChatMessage {
  return {
    id: `${sender}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    sender,
    text,
    createdAt: new Date().toISOString(),
  };
}

const extraPrompts = [
  "Queue mein kitne log hain?",
  "Aaj ki appointments batao",
  "Unpaid invoices kitne hain?",
];

export function AssistantPage() {
  const { appointments, queue, clinicId } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>(() => [makeMessage("assistant", assistantGreeting)]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const speechSupported = getSpeechCtor() !== null;

  const send = (text: string) => {
    const clean = text.trim();
    if (!clean) return;

    const liveAnswer = answerFromAppData(clean, {
      appointments: appointments.filter((a) => a.clinicId === clinicId),
      queue,
      doctors: doctors.filter((d) => d.clinicId === clinicId),
    });

    const reply = liveAnswer ?? getDemoReply(clean).reply;

    setMessages((previous) => [...previous, makeMessage("user", clean), makeMessage("assistant", reply)]);
    setInput("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    send(input);
  };

  const toggleListening = () => {
    const Ctor = getSpeechCtor();
    if (!Ctor) return;

    if (listening) {
      recognitionRef.current?.stop();
      return;
    }

    const recognition = new Ctor();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      send(transcript);
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const allPrompts = [...quickPrompts, ...extraPrompts];

  return (
    <>
      <PageHeader
        title="AI Triage Assistant"
        subtitle="Clinic ke live data ke baare mein poochein, ya mic se bol kar pooch sakte hain."
        icon={Sparkles}
      />

      <Card className="mx-auto max-w-3xl">
        <div className="flex items-center gap-3 border-b border-mq-border pb-4">
          <div className="rounded-xl bg-mq-teal-soft p-3 text-mq-teal-dark">
            <Bot size={22} />
          </div>
          <div>
            <h2 className="font-bold text-mq-navy">MediQueue Assistant</h2>
            <p className="text-xs text-mq-success">Live app data se jawab</p>
          </div>
        </div>

        <div className="my-5 min-h-64 space-y-3">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                message.sender === "user" ? "ml-auto bg-mq-teal text-white" : "bg-mq-card-soft text-mq-charcoal"
              }`}
            >
              {message.text}
            </div>
          ))}
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {allPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => send(prompt)}
              className="rounded-full border border-mq-border px-3 py-1.5 text-xs font-semibold text-mq-teal-dark hover:bg-mq-hover"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2 border-t border-mq-border pt-4">
          {speechSupported && (
            <button
              type="button"
              onClick={toggleListening}
              aria-label={listening ? "Stop listening" : "Start voice input"}
              className={`rounded-xl px-4 ${listening ? "bg-mq-danger text-white" : "border border-mq-border text-mq-teal-dark"}`}
            >
              {listening ? <MicOff size={18} /> : <Mic size={18} />}
            </button>
          )}
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={listening ? "Sun raha hoon..." : "Sawal likhein..."}
            className="min-w-0 flex-1 rounded-xl border border-mq-border px-4 py-3 text-sm outline-none focus:border-mq-teal"
          />
          <button type="submit" aria-label="Send" className="rounded-xl bg-mq-teal px-4 text-white hover:bg-mq-teal-dark">
            <Send size={18} />
          </button>
        </form>

        {!speechSupported && (
          <p className="mt-2 text-xs text-mq-muted">Voice input ke liye Chrome ya Edge use karein.</p>
        )}
        <p className="mt-3 text-xs text-mq-muted">
          Yeh assistant sirf workflow aur records ke sawalon ka jawab deta hai. Medical advice ke liye doctor se milein.
        </p>
      </Card>
    </>

  );
}
import { NextRequest, NextResponse } from "next/server";
import { pushMessage, type RedisMessage } from "@/lib/redis";

const CLIENT_SLUG = process.env.CLIENT_SLUG ?? "veronika-biondi";
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET ?? "";
const EVOLUTION_API_URL = process.env.EVOLUTION_API_URL ?? "";
const EVOLUTION_API_KEY = process.env.EVOLUTION_API_KEY ?? "";
const EVOLUTION_INSTANCE = process.env.EVOLUTION_INSTANCE ?? "";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY ?? "";

// Google Drive upload folder (optional)
const GOOGLE_DRIVE_FOLDER_ID = process.env.GOOGLE_DRIVE_FOLDER_ID ?? "";

/**
 * Receive messages from Evolution API webhook.
 * Stores in Redis with the same format as existing data.
 */
export async function POST(req: NextRequest) {
  try {
    // Optional: verify webhook secret
    if (WEBHOOK_SECRET) {
      const authHeader = req.headers.get("authorization");
      if (authHeader !== `Bearer ${WEBHOOK_SECRET}`) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const body = await req.json();
    const event = body.event;

    // Only process incoming/outgoing messages
    if (event !== "messages.upsert") {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const data = body.data;
    if (!data?.key?.remoteJid) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const remoteJid = data.key.remoteJid as string;
    const fromMe = data.key.fromMe as boolean;

    // Extract phone or group ID
    const phone = remoteJid.replace("@s.whatsapp.net", "").replace("@g.us", "@g.us");

    // Skip status broadcasts
    if (remoteJid === "status@broadcast") {
      return NextResponse.json({ ok: true, skipped: true });
    }

    // Build timestamp
    const timestamp = data.messageTimestamp
      ? new Date(Number(data.messageTimestamp) * 1000)
      : new Date();
    const dateStr = formatTimestamp(timestamp);

    // Determine sender
    const sender = fromMe ? "EMPRESA" : "LEAD";

    // Extract message content
    let content = await extractContent(data, remoteJid, body.instance);

    if (!content) {
      return NextResponse.json({ ok: true, skipped: true, reason: "no content" });
    }

    // Format message in the same structure as existing Redis data
    const formattedContent = `Mensagem ${fromMe ? "da" : "do"} ${sender} - ${dateStr}:\n\n${content}`;

    const message: RedisMessage = {
      type: "human",
      data: {
        content: formattedContent,
        additional_kwargs: {},
        response_metadata: {},
      },
    };

    await pushMessage(CLIENT_SLUG, phone, message);

    return NextResponse.json({ ok: true, phone, sender });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * Extract content from Evolution API message payload.
 * Handles: text, audio (transcribe), image (link), video, document, sticker, reaction.
 */
async function extractContent(
  data: Record<string, unknown>,
  remoteJid: string,
  instance: string
): Promise<string | null> {
  const msg = data.message as Record<string, unknown> | undefined;
  if (!msg) return null;

  // 1. Text message
  if (msg.conversation) return msg.conversation as string;
  if (msg.extendedTextMessage) {
    const ext = msg.extendedTextMessage as Record<string, unknown>;
    return ext.text as string;
  }

  // 2. Audio message — transcribe with Gemini
  if (msg.audioMessage) {
    const audioBase64 = await downloadMediaBase64(data, instance);
    if (audioBase64) {
      const transcription = await transcribeAudio(audioBase64);
      return `🎤 Áudio - ${transcription}`;
    }
    return "🎤 Áudio (não foi possível transcrever)";
  }

  // 3. Image message
  if (msg.imageMessage) {
    const caption = (msg.imageMessage as Record<string, unknown>).caption as string | undefined;
    const imageBase64 = await downloadMediaBase64(data, instance);
    let imageUrl = "";

    if (imageBase64) {
      // Try to upload to Google Drive
      imageUrl = await uploadToGoogleDrive(imageBase64, `img_${Date.now()}.jpg`);
    }

    if (imageUrl) {
      return caption
        ? `📷 Imagem - ${imageUrl}\n${caption}`
        : `📷 Imagem - ${imageUrl}`;
    }
    return caption ? `📷 Imagem\n${caption}` : "📷 Imagem";
  }

  // 4. Video message
  if (msg.videoMessage) {
    const caption = (msg.videoMessage as Record<string, unknown>).caption as string | undefined;
    return caption ? `🎥 Vídeo\n${caption}` : "🎥 Vídeo";
  }

  // 5. Document
  if (msg.documentMessage) {
    const fileName = (msg.documentMessage as Record<string, unknown>).fileName as string | undefined;
    return `📄 Documento${fileName ? `: ${fileName}` : ""}`;
  }

  // 6. Sticker
  if (msg.stickerMessage) return "🏷️ Sticker";

  // 7. Reaction
  if (msg.reactionMessage) {
    const reaction = msg.reactionMessage as Record<string, unknown>;
    return reaction.text ? `${reaction.text}` : null;
  }

  // 8. Contact/location/etc
  if (msg.contactMessage) return "👤 Contato compartilhado";
  if (msg.locationMessage) return "📍 Localização compartilhada";

  return null;
}

/**
 * Download media from Evolution API as base64.
 */
async function downloadMediaBase64(
  data: Record<string, unknown>,
  instance: string
): Promise<string | null> {
  if (!EVOLUTION_API_URL || !EVOLUTION_API_KEY) return null;

  try {
    const messageId = (data.key as Record<string, unknown>)?.id as string;
    const remoteJid = (data.key as Record<string, unknown>)?.remoteJid as string;

    const response = await fetch(
      `${EVOLUTION_API_URL}/chat/getBase64FromMediaMessage/${instance}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: EVOLUTION_API_KEY,
        },
        body: JSON.stringify({
          message: {
            key: {
              remoteJid,
              id: messageId,
              fromMe: (data.key as Record<string, unknown>)?.fromMe,
            },
          },
        }),
      }
    );

    if (!response.ok) return null;

    const result = (await response.json()) as { base64?: string };
    return result.base64 ?? null;
  } catch {
    return null;
  }
}

/**
 * Transcribe audio using Gemini 2.5 Flash.
 */
async function transcribeAudio(audioBase64: string): Promise<string> {
  if (!GEMINI_API_KEY) return "(transcrição indisponível)";

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  inlineData: {
                    mimeType: "audio/ogg",
                    data: audioBase64,
                  },
                },
                {
                  text: "Transcreva este áudio em português brasileiro. Retorne apenas a transcrição, sem comentários adicionais.",
                },
              ],
            },
          ],
        }),
      }
    );

    if (!response.ok) return "(erro na transcrição)";

    const result = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };

    const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
    return text?.trim() ?? "(transcrição vazia)";
  } catch {
    return "(erro na transcrição)";
  }
}

/**
 * Upload image to Google Drive and return shareable link.
 * Falls back to empty string if not configured or fails.
 */
async function uploadToGoogleDrive(
  base64: string,
  fileName: string
): Promise<string> {
  // TODO: implement Google Drive upload when service account is configured
  // For now, return empty — images will show as "Imagem" without link
  return "";
}

/**
 * Format timestamp as DD/MM/YY, HH:MM
 */
function formatTimestamp(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = String(date.getFullYear()).slice(-2);
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${day}/${month}/${year}, ${hours}:${minutes}`;
}

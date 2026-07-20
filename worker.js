export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "content-type",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Content-Type": "application/json; charset=utf-8"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);

    if (request.method === "GET") {
      return new Response(JSON.stringify({
        ok: true,
        name: "Trading AI Telegram Alert",
        usage: "POST /signal"
      }), { headers: corsHeaders });
    }

    if (request.method !== "POST" || url.pathname !== "/signal") {
      return new Response(JSON.stringify({ ok: false, error: "Not found" }), {
        status: 404,
        headers: corsHeaders
      });
    }

    try {
      const data = await request.json();

      if (!env.WEBHOOK_SECRET || data.secret !== env.WEBHOOK_SECRET) {
        return new Response(JSON.stringify({
          ok: false,
          error: "Nieprawidłowy sekret webhooka"
        }), { status: 401, headers: corsHeaders });
      }

      const signal = String(data.signal || "CZEKAJ").toUpperCase();
      const allowed = ["KUP", "SPRZEDAJ", "CZEKAJ"];

      if (!allowed.includes(signal)) {
        return new Response(JSON.stringify({
          ok: false,
          error: "Dozwolone sygnały: KUP, SPRZEDAJ, CZEKAJ"
        }), { status: 400, headers: corsHeaders });
      }

      const icon =
        signal === "KUP" ? "🟢" :
        signal === "SPRZEDAJ" ? "🔴" : "🟡";

      const symbol = String(data.symbol || "XAU/USD");
      const price = data.price ?? "—";
      const confidence = data.confidence ?? "—";
      const timeframe = String(data.timeframe || "M5");
      const reason = String(data.reason || "Brak dodatkowego opisu");
      const time = String(data.time || new Date().toISOString());

      const message = [
        `${icon} *${signal}*`,
        `Rynek: *${escapeMarkdown(symbol)}*`,
        `Interwał: *${escapeMarkdown(timeframe)}*`,
        `Cena: *${escapeMarkdown(String(price))}*`,
        `Pewność: *${escapeMarkdown(String(confidence))}%*`,
        `Powód: ${escapeMarkdown(reason)}`,
        `Czas: ${escapeMarkdown(time)}`
      ].join("\n");

      if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
        return new Response(JSON.stringify({
          ok: false,
          error: "Brak TELEGRAM_BOT_TOKEN lub TELEGRAM_CHAT_ID"
        }), { status: 500, headers: corsHeaders });
      }

      const telegramUrl =
        `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`;

      const telegramResponse = await fetch(telegramUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text: message,
          parse_mode: "MarkdownV2",
          disable_web_page_preview: true
        })
      });

      const telegramResult = await telegramResponse.json();

      if (!telegramResponse.ok || !telegramResult.ok) {
        return new Response(JSON.stringify({
          ok: false,
          error: "Telegram odrzucił wiadomość",
          details: telegramResult
        }), { status: 502, headers: corsHeaders });
      }

      return new Response(JSON.stringify({
        ok: true,
        sent: signal
      }), { headers: corsHeaders });

    } catch (error) {
      return new Response(JSON.stringify({
        ok: false,
        error: error instanceof Error ? error.message : "Nieznany błąd"
      }), { status: 500, headers: corsHeaders });
    }
  }
};

function escapeMarkdown(value) {
  return value.replace(/[_*[\]()~`>#+\-=|{}.!]/g, "\\$&");
}
export default {
  async fetch(request, env) {
    // Список дозволених доменів задається у змінній середовища ALLOWED_ORIGINS (через кому)
    // або у резервному масиві нижче:
    const defaultAllowedOrigins = [
      "https://adkavalerov.github.io"
    ];

    const allowedOrigins = env.ALLOWED_ORIGINS
      ? env.ALLOWED_ORIGINS.split(",").map(s => s.trim().replace(/\/$/, ""))
      : defaultAllowedOrigins;

    const origin = (request.headers.get("Origin") || "").replace(/\/$/, "");
    const isAllowed = allowedOrigins.includes(origin);

    const corsHeaders = {
      "Access-Control-Allow-Origin": isAllowed ? origin : allowedOrigins[0],
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };

    if (request.method === "OPTIONS") {
      if (!isAllowed) {
        return new Response("Forbidden Origin", { status: 403 });
      }
      return new Response(null, { headers: corsHeaders });
    }

    // Блокуємо запити з будь-яких сторонніх сайтів або без заголовка Origin
    if (!isAllowed) {
      return new Response(
        JSON.stringify({ ok: false, error: `Домен ${origin || "невідомий"} не дозволено` }),
        { status: 403, headers: { "Content-Type": "application/json" } }
      );
    }

    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405, headers: corsHeaders });
    }

    try {
      const data = await request.json();

      const text =
        `🖥 Заявка до ІТ-відділу\n` +
        `🏢 Поверх: ${data.floor || "Не вказано"}\n` +
        `🚪 Кабінет / Співробітник: ${data.roomUser || "—"}\n` +
        `📞 Телефон для зв'язку: ${data.phone || "—"}\n` +
        `⚠️ Проблема: ${data.problem || "Загальне питання"}\n` +
        `📝 Пояснення: ${data.description || "—"}\n` +
        `💻 Система: ${data.os || "Невідома ОС"}`;

      const tgRes = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: env.ADMIN_GROUP_ID,
          text: text,
        }),
      });

      if (!tgRes.ok) {
        return new Response(
          JSON.stringify({ ok: false, error: "Помилка Telegram API" }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    } catch (e) {
      return new Response(
        JSON.stringify({ ok: false, error: "Некоректний запит" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
  },
};

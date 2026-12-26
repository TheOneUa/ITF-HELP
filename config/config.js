const CONFIG = {
    // Інформація про збірку
    version: "v1.4.0",
    build: "2026.12.26-05",

    // Режим роботи:
    // "proxy" — основний режим для GitHub Pages (відправка через Cloudflare Worker без розкриття токена)
    // "link"  — резервний режим (відкриває Telegram-бота BITPHelpbot із готовим текстом)
    mode: "proxy",

    // Адреса проксі-сервера (для локального сервера Debian змініть на "/api/submit")
    proxyUrl: "https://bitp-worker.adkavalerov.workers.dev",

    // Логін бота для резервного режиму "link" (без @)
    telegramUsername: "BITPHelpbot",

    // Пароль для входу в адмін-панель (/admin/)
    adminPassword: "admin",

    // Кнопки вибору поверху та типу проблеми
    floors: ["1 поверх", "2 поверх", "3 поверх", "4 поверх", "5 поверх"],
    problems: [
        "🖨 Не друкує принтер",
        "🌐 Немає інтернету / мережі",
        "💻 Не працює програма",
        "❓ Інша причина"
    ]
};

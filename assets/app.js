let selectedFloor = localStorage.getItem("hd_floor") || "Не вказано";
let selectedProblem = "Загальне питання";

function renderButtons(containerId, items, initialValue, onSelect) {
    const container = document.getElementById(containerId);
    items.forEach(item => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-choice";
        btn.textContent = item;
        if (item === initialValue) btn.classList.add("active");

        btn.addEventListener("click", () => {
            container.querySelectorAll(".btn-choice").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            onSelect(item);
        });
        container.appendChild(btn);
    });
}

// Ініціалізація кнопок із config.js
renderButtons("floorGrid", CONFIG.floors, selectedFloor, val => {
    selectedFloor = val;
    localStorage.setItem("hd_floor", val);
});

renderButtons("problemGrid", CONFIG.problems, null, val => {
    selectedProblem = val;
    if (val.includes("Інша причина")) {
        document.getElementById("description").focus();
    }
});

// Підстановка раніше введених кабінету та телефону
const roomInput = document.getElementById("roomUser");
const phoneInput = document.getElementById("phone");
if (localStorage.getItem("hd_room")) roomInput.value = localStorage.getItem("hd_room");
if (localStorage.getItem("hd_phone")) phoneInput.value = localStorage.getItem("hd_phone");

function detectOS() {
    const ua = navigator.userAgent;
    if (ua.includes("Windows NT 10.0")) return "Windows 10/11";
    if (ua.includes("Windows NT 6.1")) return "Windows 7";
    if (ua.includes("Windows")) return "Windows";
    if (ua.includes("Linux")) return "Linux";
    return "Невідома ОС";
}

const form = document.getElementById("ticketForm");
const statusBox = document.getElementById("statusBox");
const submitBtn = document.getElementById("submitBtn");

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const roomUser = roomInput.value.trim();
    const phone = phoneInput.value.trim();
    const description = document.getElementById("description").value.trim();

    // Запам'ятовуємо дані користувача на цьому ПК
    localStorage.setItem("hd_room", roomUser);
    localStorage.setItem("hd_phone", phone);

    const messageText =
        `🖥 Заявка до ІТ-відділу\n` +
        `🏢 Поверх: ${selectedFloor}\n` +
        `🚪 Кабінет / Співробітник: ${roomUser}\n` +
        `📞 Телефон для зв'язку: ${phone}\n` +
        `⚠️ Проблема: ${selectedProblem}\n` +
        `📝 Пояснення: ${description || "—"}\n` +
        `💻 Система: ${detectOS()}`;

    if (CONFIG.mode === "link") {
        const encodedText = encodeURIComponent(messageText);
        const tgUrl = `https://t.me/${CONFIG.telegramUsername}?text=${encodedText}`;
        window.open(tgUrl, "_blank");

        statusBox.className = "status-box status-success";
        statusBox.textContent = "✅ Відкрилося вікно Telegram із готовим текстом. Натисніть там кнопку «Надіслати»!";
        statusBox.style.display = "block";
        return;
    }

    if (CONFIG.mode === "api") {
        submitBtn.disabled = true;
        submitBtn.textContent = "Відправка...";

        try {
            const response = await fetch(`https://api.telegram.org/bot${CONFIG.botToken}/sendMessage`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    chat_id: CONFIG.adminGroupId,
                    text: messageText
                })
            });

            if (response.ok) {
                statusBox.className = "status-box status-success";
                statusBox.textContent = "✅ Заявку прийнято! Фахівець уже отримав сповіщення та незабаром підійде.";
                document.getElementById("description").value = "";
                document.querySelectorAll("#problemGrid .btn-choice").forEach(b => b.classList.remove("active"));
                selectedProblem = "Загальне питання";
            } else {
                throw new Error("Помилка Telegram API");
            }
        } catch (err) {
            statusBox.className = "status-box status-error";
            statusBox.textContent = "❌ Не вдалося відправити заявку. Перевірте інтернет або зателефонуйте до ІТ-відділу.";
        } finally {
            statusBox.style.display = "block";
            submitBtn.disabled = false;
            submitBtn.textContent = "✈️ Відправити заявку в Telegram";
        }
    }
});

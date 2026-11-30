const form = document.querySelector("#contact-form");
const messageField = document.querySelector("#message");
const messageCounter = document.querySelector("#message-counter");
const submitButton = document.querySelector("#submit-button");
const buttonText = submitButton.querySelector(".button-text");
const buttonLoader = submitButton.querySelector(".button-loader");
const statusBox = document.querySelector("#form-status");

let isCooldown = false;

function showStatus(message, type) {
  statusBox.textContent = message;
  statusBox.className = `form-status is-visible is-${type}`;
}

function setLoading(isLoading) {
  submitButton.disabled = isLoading || isCooldown;
  buttonText.hidden = isLoading;
  buttonLoader.hidden = !isLoading;
}

function startCooldown(seconds = 30) {
  isCooldown = true;
  submitButton.disabled = true;
  buttonText.hidden = false;
  buttonLoader.hidden = true;

  let remaining = seconds;
  buttonText.textContent = `Повторная отправка через ${remaining} с`;

  const timerId = setInterval(() => {
    remaining -= 1;

    if (remaining <= 0) {
      clearInterval(timerId);
      isCooldown = false;
      submitButton.disabled = false;
      buttonText.textContent = "Отправить сообщение";
    } else {
      buttonText.textContent = `Повторная отправка через ${remaining} с`;
    }
  }, 1000);
}

messageField.addEventListener("input", () => {
  messageCounter.textContent = `${messageField.value.length} / 1500`;
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (isCooldown) {
    return;
  }

  statusBox.className = "form-status";
  statusBox.textContent = "";

  if (!form.checkValidity()) {
    form.reportValidity();
    showStatus("Проверьте обязательные поля и формат введённых данных.", "error");
    return;
  }

  const formData = new FormData(form);
  const payload = {
    name: formData.get("name"),
    group: formData.get("group"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    topic: formData.get("topic"),
    message: formData.get("message"),
    website: formData.get("website"),
    consent: formData.get("consent") === "on"
  };

  setLoading(true);

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(result.error || "Сервис временно недоступен.");
    }

    form.reset();
    messageCounter.textContent = "0 / 1500";
    showStatus(result.message || "Сообщение успешно отправлено.", "success");
    startCooldown(30);
  } catch (error) {
    showStatus(error.message || "Не удалось отправить сообщение.", "error");
  } finally {
    setLoading(false);
  }
});


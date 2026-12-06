// =========================================================
// BeatForge Webshop – JavaScript (Navigation, Warenkorb, Audio-Demo)
// =========================================================

document.addEventListener("DOMContentLoaded", () => {
  const liveStatus = document.getElementById("live-status");

  function showStatus(message) {
    liveStatus.textContent = message;
    liveStatus.classList.add("visible");
  }

  // 1. Navigation zwischen den Sektionen (Single-Page-Ansicht)
  const navButtons = document.querySelectorAll(".nav-btn, .link-btn");
  const sections = document.querySelectorAll(".page-section");

  function switchSection(targetId) {
    sections.forEach((sec) => {
      const isMatch = sec.id === `sec-${targetId}`;
      sec.hidden = !isMatch;
      sec.classList.toggle("active", isMatch);
    });

    document.querySelectorAll(".nav-btn").forEach((btn) => {
      const isActive = btn.dataset.target === targetId;
      btn.classList.toggle("active", isActive);
      if (isActive) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.target;
      if (target) {
        switchSection(target);
      }
    });
  });

  // 2. Barrierefreiheits-Umschalter (Schriftgröße & Ultra-Kontrast)
  const toggleFontBtn = document.getElementById("toggle-font");
  const toggleContrastBtn = document.getElementById("toggle-contrast");

  toggleFontBtn.addEventListener("click", () => {
    const active = document.body.classList.toggle("large-text");
    toggleFontBtn.setAttribute("aria-pressed", String(active));
    showStatus(active ? "Große Schrift aktiviert." : "Standard-Schriftgröße aktiviert.");
  });

  toggleContrastBtn.addEventListener("click", () => {
    const active = document.body.classList.toggle("high-contrast");
    toggleContrastBtn.setAttribute("aria-pressed", String(active));
    showStatus(active ? "Ultra-Kontrast-Modus (Schwarz/Weiß/Gelb) aktiviert." : "Standard-Studio-Theme aktiviert.");
  });

  // 3. Interaktiver Web Audio API Synthesizer (Aufgabe 2: Audio ohne fremde Medien)
  let audioCtx = null;
  let beatInterval = null;
  const playSynthBtn = document.getElementById("play-synth-btn");
  const stopSynthBtn = document.getElementById("stop-synth-btn");
  const synthStatus = document.getElementById("synth-status");

  function stopBeat() {
    if (beatInterval) {
      clearInterval(beatInterval);
      beatInterval = null;
    }
    synthStatus.textContent = "Status: Gestoppt";
  }

  playSynthBtn.addEventListener("click", () => {
    stopBeat();
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      synthStatus.textContent = "Web Audio API wird von diesem Browser nicht unterstützt.";
      return;
    }

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }

    const notes = [261.63, 329.63, 392.0, 523.25]; // C4, E4, G4, C5
    let step = 0;

    function playStep() {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(notes[step % notes.length], audioCtx.currentTime);

      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.26);
      step++;
    }

    playStep();
    beatInterval = setInterval(playStep, 350);
    synthStatus.textContent = "Status: Demo-Sequenz läuft (C-Dur Arpeggio)...";
  });

  stopSynthBtn.addEventListener("click", stopBeat);

  // 4. Warenkorb & Mock-Checkout
  let cart = [];
  let discountPercent = 0;

  const cartItemsEl = document.getElementById("cart-items");
  const cartTotalEl = document.getElementById("cart-total-value");
  const checkoutBtn = document.getElementById("checkout-btn");
  const clearCartBtn = document.getElementById("clear-cart-btn");
  const promoInput = document.getElementById("promo-input");
  const applyPromoBtn = document.getElementById("apply-promo-btn");

  function formatEuro(amount) {
    return amount.toFixed(2).replace(".", ",") + " €";
  }

  function renderCart() {
    if (cart.length === 0) {
      cartItemsEl.innerHTML = "<p>Ihr Warenkorb ist aktuell leer.</p>";
      cartTotalEl.textContent = "0,00 €";
      checkoutBtn.disabled = true;
      return;
    }

    const list = document.createElement("ul");
    let subtotal = 0;

    cart.forEach((item, index) => {
      subtotal += item.price;
      const li = document.createElement("li");
      li.textContent = `${item.name} – ${formatEuro(item.price)} `;

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "link-btn";
      removeBtn.textContent = "[Entfernen]";
      removeBtn.setAttribute("aria-label", `${item.name} aus dem Warenkorb entfernen`);
      removeBtn.addEventListener("click", () => {
        cart.splice(index, 1);
        renderCart();
      });

      li.appendChild(removeBtn);
      list.appendChild(li);
    });

    cartItemsEl.innerHTML = "";
    cartItemsEl.appendChild(list);

    const finalTotal = subtotal * (1 - discountPercent / 100);
    cartTotalEl.textContent =
        discountPercent > 0
            ? `${formatEuro(finalTotal)} (inkl. ${discountPercent}% Studentenrabatt)`
            : formatEuro(finalTotal);

    checkoutBtn.disabled = false;
  }

  document.querySelectorAll(".add-to-cart").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.dataset.name;
      const price = parseFloat(btn.dataset.price);
      cart.push({ name, price });
      renderCart();
      showStatus(`„${name}“ wurde dem Warenkorb hinzugefügt.`);
    });
  });

  applyPromoBtn.addEventListener("click", () => {
    const code = promoInput.value.trim().toUpperCase();
    if (code === "STUDENT20") {
      discountPercent = 20;
      renderCart();
      showStatus("Studenten-Rabattcode STUDENT20 (20 %) erfolgreich angewendet!");
    } else {
      discountPercent = 0;
      renderCart();
      showStatus("Ungültiger Rabattcode. Tipp: Verwenden Sie STUDENT20.");
    }
  });

  clearCartBtn.addEventListener("click", () => {
    cart = [];
    discountPercent = 0;
    promoInput.value = "";
    renderCart();
    showStatus("Warenkorb wurde geleert.");
  });

  checkoutBtn.addEventListener("click", () => {
    showStatus("Vielen Dank! Ihre Demo-Bestellung für BeatForge wurde erfolgreich simuliert. Die Lizenzschlüssel wurden an Ihre E-Mail gesendet.");
    cart = [];
    discountPercent = 0;
    renderCart();
  });

  // 5. Kontaktformular-Validierung (Aufgabe 6)
  const contactForm = document.getElementById("contact-form");
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("contact-name").value.trim();
    const email = document.getElementById("contact-email").value.trim();
    const message = document.getElementById("contact-message").value.trim();

    if (!name || !email || !message) {
      showStatus("Bitte füllen Sie alle Pflichtfelder (*) im Kontaktformular aus.");
      return;
    }

    showStatus(`Danke ${name}! Ihre Nachricht wurde im Demo-Modus erfolgreich übermittelt.`);
    contactForm.reset();
  });

  // 6. Cookie-Banner (Aufgabe 5)
  const cookieBanner = document.getElementById("cookie-banner");
  const cookieAcceptAll = document.getElementById("cookie-accept-all");
  const cookieEssential = document.getElementById("cookie-essential");
  const reopenCookieBtn = document.getElementById("reopen-cookie-btn");

  if (!localStorage.getItem("beatforge_cookie_consent")) {
    cookieBanner.hidden = false;
  }

  cookieAcceptAll.addEventListener("click", () => {
    localStorage.setItem("beatforge_cookie_consent", "all");
    cookieBanner.hidden = true;
    showStatus("Cookie-Einstellung gespeichert: Alle Cookies (inkl. Demo-Analyse) akzeptiert.");
  });

  cookieEssential.addEventListener("click", () => {
    localStorage.setItem("beatforge_cookie_consent", "essential");
    cookieBanner.hidden = true;
    showStatus("Cookie-Einstellung gespeichert: Nur technisch notwendige Speicherfunktionen aktiv.");
  });

  reopenCookieBtn.addEventListener("click", () => {
    cookieBanner.hidden = false;
  });
});
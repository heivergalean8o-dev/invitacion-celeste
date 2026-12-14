    const welcome = document.querySelector("#welcome");
    const invitation = document.querySelector("#invitation");
    const openButton = document.querySelector("#open-invitation");
    const rsvpForm = document.querySelector("#rsvp-form");
    const rsvpResponse = document.querySelector("#rsvp-response");
    const rsvpStatus = document.querySelector("#rsvp-status");
    const rsvpCopy = document.querySelector("#rsvp-copy");
    const rsvpNameField = document.querySelector("#rsvp-name-field");
    const guestName = document.querySelector("#guest-name");
    const rsvpStartYes = document.querySelector("#rsvp-start-yes");
    const rsvpSubmitYes = document.querySelector("#rsvp-submit-yes");
    const rsvpNo = document.querySelector("#rsvp-no");
    const rsvpFrame = document.querySelector('iframe[name="rsvp-response-frame"]');
    const rsvpButtons = [...rsvpForm.querySelectorAll(".rsvp-button")];
    const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46, 523.25, 659.25, 783.99, 1046.5, 880, 783.99, 659.25, 523.25];
    const harmony = [261.63, 349.23, 392, 329.63];
    let audioContext;
    let melodyTimer;
    let rsvpTimeout;
    let submittedResponse = "";

    function playMelodyPhrase() {
      if (!audioContext) return;

      const start = audioContext.currentTime + 0.05;
      melody.forEach((frequency, index) => {
        const noteStart = start + index * 0.24;
        const oscillator = audioContext.createOscillator();
        const volume = audioContext.createGain();
        oscillator.type = "triangle";
        oscillator.frequency.value = frequency;
        volume.gain.setValueAtTime(0.0001, noteStart);
        volume.gain.exponentialRampToValueAtTime(0.075, noteStart + 0.035);
        volume.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.21);
        oscillator.connect(volume);
        volume.connect(audioContext.destination);
        oscillator.start(noteStart);
        oscillator.stop(noteStart + 0.22);
      });

      harmony.forEach((frequency, index) => {
        const noteStart = start + index * 0.96;
        const oscillator = audioContext.createOscillator();
        const volume = audioContext.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        volume.gain.setValueAtTime(0.0001, noteStart);
        volume.gain.exponentialRampToValueAtTime(0.025, noteStart + 0.08);
        volume.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.88);
        oscillator.connect(volume);
        volume.connect(audioContext.destination);
        oscillator.start(noteStart);
        oscillator.stop(noteStart + 0.9);
      });
    }

    async function startBirthdayMusic() {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass || melodyTimer) return;

      audioContext = new AudioContextClass();
      await audioContext.resume();
      playMelodyPhrase();
      melodyTimer = setInterval(playMelodyPhrase, 4_400);
    }

    openButton.addEventListener("click", async () => {
      welcome.hidden = true;
      invitation.hidden = false;
      invitation.querySelector("h2").focus({ preventScroll: true });
      invitation.scrollIntoView({ behavior: "smooth", block: "center" });
      await startBirthdayMusic();
    });

    rsvpStartYes.addEventListener("click", () => {
      rsvpNameField.hidden = false;
      guestName.required = true;
      rsvpStartYes.hidden = true;
      rsvpSubmitYes.hidden = false;
      rsvpCopy.textContent = "Escribe tu nombre para confirmar:";
      guestName.focus();
    });

    rsvpNo.addEventListener("click", () => {
      guestName.required = false;
      guestName.value = "";
      rsvpNameField.hidden = true;
      rsvpStartYes.hidden = false;
      rsvpSubmitYes.hidden = true;
      rsvpCopy.textContent = "Selecciona una opción:";
    });

    rsvpForm.addEventListener("submit", (event) => {
      const submitter = event.submitter;
      if (!(submitter instanceof HTMLButtonElement)) {
        event.preventDefault();
        return;
      }

      rsvpResponse.value = submitter.dataset.response;
      submittedResponse = rsvpResponse.value;
      rsvpStatus.dataset.state = "pending";
      rsvpStatus.textContent = "Enviando tu respuesta...";
      rsvpButtons.forEach((button) => { button.disabled = true; });
      clearTimeout(rsvpTimeout);
      rsvpTimeout = setTimeout(() => {
        rsvpButtons.forEach((button) => { button.disabled = false; });
        rsvpStatus.dataset.state = "error";
        rsvpStatus.textContent = "No recibimos confirmación. Revisa tu conexión antes de intentarlo otra vez.";
      }, 20000);
    });

    window.addEventListener("message", (event) => {
      const isAppsScriptOrigin = event.origin === "https://script.google.com"
        || event.origin.endsWith(".googleusercontent.com");
      if (!isAppsScriptOrigin || event.data?.type !== "celeste-rsvp") return;

      clearTimeout(rsvpTimeout);
      rsvpButtons.forEach((button) => { button.disabled = false; });

      if (event.data.status === "saved") {
        rsvpStatus.dataset.state = "success";
        rsvpStatus.textContent = submittedResponse === "yes"
          ? "¡Gracias! Tu asistencia quedó confirmada y Celeste recibió la notificación."
          : "¡Gracias por avisarnos! Agradecemos que nos hayas respondido.";
      } else if (event.data.status === "saved_email_failed") {
        rsvpStatus.dataset.state = "error";
        rsvpStatus.textContent = "Tu respuesta quedó registrada, pero no se pudo enviar el aviso por correo.";
      } else if (event.data.status === "invalid") {
        rsvpStatus.dataset.state = "error";
        rsvpStatus.textContent = "Revisa tu nombre y selecciona una respuesta.";
      } else {
        rsvpStatus.dataset.state = "error";
        rsvpStatus.textContent = "No se pudo guardar tu respuesta. Inténtalo nuevamente.";
      }
    });

    invitation.querySelector("h2").setAttribute("tabindex", "-1");

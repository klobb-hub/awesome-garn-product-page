"use strict";

/**
 * Fælles funktionalitet for Awesome Garn.
 */

document.addEventListener("DOMContentLoaded", () => {
  updateCurrentYear();
  initializeFaq();
  initializeSignupForm();
});

/**
 * Opdaterer årstallet i footeren.
 */
function updateCurrentYear() {
  const currentYear = new Date().getFullYear();

  document.querySelectorAll(".current-year").forEach((element) => {
    element.textContent = currentYear;
  });
}

/**
 * Initialiserer FAQ-accordion.
 */
function initializeFaq() {
  const faqButtons = document.querySelectorAll(".faq-question");

  faqButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const answerId = button.getAttribute("aria-controls");
      const answer = document.getElementById(answerId);

      if (!answer) {
        return;
      }

      const isExpanded =
        button.getAttribute("aria-expanded") === "true";

      button.setAttribute("aria-expanded", String(!isExpanded));
      answer.hidden = isExpanded;
    });
  });
}

/**
 * Initialiserer tilmeldingsformularen.
 */
function initializeSignupForm() {
  const signupForm = document.querySelector("#signup-form");

  if (!signupForm) {
    return;
  }

  const emailInput = signupForm.querySelector("#signup-email");
  const consentInput = signupForm.querySelector(
    'input[name="consent"]'
  );
  const message = signupForm.querySelector("#signup-message");
  const submitButton = signupForm.querySelector("#signup-submit");

  if (!emailInput || !consentInput || !message || !submitButton) {
    return;
  }

  const scriptUrl =
    "https://script.google.com/macros/s/AKfycby11VsfqvJeOr0tEDxGnuiFlq2Rh2vp5FgyWsqmzl3OigcakHI5qwxfH3B3j6yiwIj63A/exec";

  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!signupForm.reportValidity()) {
      return;
    }

    const email = emailInput.value.trim();
    const consent = consentInput.checked;

    if (!email || !consent) {
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Sender...";
    message.textContent = "";
    message.classList.remove("success", "error");

    try {
      const response = await fetch(scriptUrl, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify({
          email,
          consent,
        }),
      });

      if (!response.ok) {
        throw new Error("Serveren kunne ikke behandle forespørgslen.");
      }

      const result = await response.json();

      if (result.success) {

        // Vis takke-besked.
        message.textContent =
          "Tak for din tilmelding! Vi giver dig besked, når Awesome Garn er klar.";
        message.classList.add("success");

        // Skjul formularens felter, så man ikke kan tilmelde sig igen.
        emailInput.closest(".signup-input-group").hidden = true;
        consentInput.closest(".signup-consent").hidden = true;
        signupForm.querySelector('label[for="signup-email"]').hidden = true;

        // Behold knappen deaktiveret.
        submitButton.textContent = "Du er tilmeldt!";
        submitButton.disabled = true;

        // Giv fokus til beskeden.
        message.setAttribute("tabindex", "-1");
        message.focus();

      } else {

        // Vis fejlbesked, hvis tilmeldingen ikke lykkedes.
        message.textContent =
          result.message || "Tilmeldingen kunne ikke gennemføres.";
        message.classList.add("error");

        submitButton.disabled = false;
        submitButton.textContent = "Tilmeld mig";
      }

    } catch (error) {
      console.error("Fejl ved tilmelding:", error);

      message.textContent =
        "Vi kunne ikke bekræfte din tilmelding. Prøv igen senere.";
      message.classList.add("error");

      submitButton.disabled = false;
      submitButton.textContent = "Tilmeld mig";
    }
  });
}

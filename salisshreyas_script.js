const EVENT_FEE_PER_MEMBER_EVENT = 150;
const STAY_COST_PER_MEMBER_NIGHT = 300;
const TEAM_DISCOUNT_THRESHOLD = 3;
const TEAM_DISCOUNT_PERCENT = 10;
const EARLY_BIRD_DISCOUNT_PERCENT = 5;

const form = document.getElementById("festpass-form");
const teamNameInput = document.getElementById("team-name");
const teamNameFeedback = document.getElementById("team-name-feedback");

const teamSizeInput = document.getElementById("team-size");
const teamSizeFeedback = document.getElementById("team-size-feedback");

const eventCountInput = document.getElementById("event-count");
const eventCountFeedback = document.getElementById("event-count-feedback");

const stayNightsInput = document.getElementById("stay-nights");
const stayNightsFeedback = document.getElementById("stay-nights-feedback");

const earlyBirdRadios = form.querySelectorAll('input[name="earlyBird"]');
const earlyBirdFeedback = document.getElementById("early-bird-feedback");

const resetBtn = document.getElementById("reset-btn");
const resetStatus = document.getElementById("reset-status");
const headerCta = document.getElementById("header-cta");

const summaryTeamName = document.getElementById("summary-team-name");
const summaryMeta = document.getElementById("summary-meta");
const summaryErrorState = document.getElementById("summary-error-state");
const errorSummaryList = document.getElementById("error-summary-list");
const summaryResults = document.getElementById("summary-results");

const eventFormulaEl = document.getElementById("event-formula");
const discountFormulaEl = document.getElementById("discount-formula");
const stayFormulaEl = document.getElementById("stay-formula");

const outEventFee = document.getElementById("out-event-fee");
const outDiscount = document.getElementById("out-discount");
const outStayCost = document.getElementById("out-stay-cost");
const outTotal = document.getElementById("out-total");
const outPerPerson = document.getElementById("out-per-person");

const summaryNote = document.getElementById("summary-note");
const discountTipText = document.getElementById("discount-tip-text");

const copyBtn = document.getElementById("copy-btn");
const copyBtnLabel = document.getElementById("copy-btn-label");
const copyStatus = document.getElementById("copy-status");

let resetTimerId = null;
let copyTimerId = null;
let latestSummaryText = "";

function formatAmount(value) {
  return `₹${value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function pluralize(count, singular, plural) {
  return count === 1 ? singular : plural;
}

function clearCopyFeedback() {
  if (copyTimerId) {
    window.clearTimeout(copyTimerId);
    copyTimerId = null;
  }
  copyBtn.classList.remove("is-copied");
  copyBtnLabel.textContent = "Copy Summary";
  copyStatus.textContent = "";
}

function setFieldFeedback(inputEl, feedbackEl, isValid, message) {
  if (inputEl) {
    if (isValid) {
      inputEl.classList.remove("is-invalid");
      inputEl.setAttribute("aria-invalid", "false");
    } else {
      inputEl.classList.add("is-invalid");
      inputEl.setAttribute("aria-invalid", "true");
    }
  }

  if (isValid) {
    feedbackEl.classList.remove("is-error");
  } else {
    feedbackEl.classList.add("is-error");
  }
  feedbackEl.textContent = message;
}

function validateTeamName() {
  const trimmed = teamNameInput.value.trim();
  if (trimmed.length === 0) {
    const message = "Team name cannot be empty or only spaces.";
    setFieldFeedback(teamNameInput, teamNameFeedback, false, message);
    return { valid: false, message };
  }

  setFieldFeedback(teamNameInput, teamNameFeedback, true, "Valid team name.");
  return { valid: true, value: trimmed };
}

function validateWholeNumber(inputEl, feedbackEl, min, max, label, validHint) {
  const raw = inputEl.value;
  const trimmed = raw.trim();

  if (inputEl.validity && inputEl.validity.badInput) {
    const message = `${label} must be a whole number from ${min} to ${max} (no decimals or letters).`;
    setFieldFeedback(inputEl, feedbackEl, false, message);
    return { valid: false, message };
  }

  if (trimmed === "") {
    const message = `${label} cannot be empty.`;
    setFieldFeedback(inputEl, feedbackEl, false, message);
    return { valid: false, message };
  }

  if (trimmed.includes(".") || trimmed.includes(",") || /[eE]/.test(trimmed)) {
    const message = `${label} cannot have decimals. Enter a whole number from ${min} to ${max}.`;
    setFieldFeedback(inputEl, feedbackEl, false, message);
    return { valid: false, message };
  }

  if (!/^-?\d+$/.test(trimmed)) {
    const message = `${label} must be a whole number from ${min} to ${max}.`;
    setFieldFeedback(inputEl, feedbackEl, false, message);
    return { valid: false, message };
  }

  const num = Number(trimmed);
  if (!Number.isInteger(num) || num < min || num > max) {
    const message = `${label} must be between ${min} and ${max}.`;
    setFieldFeedback(inputEl, feedbackEl, false, message);
    return { valid: false, message };
  }

  setFieldFeedback(inputEl, feedbackEl, true, validHint);
  return { valid: true, value: num };
}

function validateEarlyBird() {
  const checked = form.querySelector('input[name="earlyBird"]:checked');
  if (!checked) {
    const message = "Please select Yes or No for Early Bird registration.";
    setFieldFeedback(null, earlyBirdFeedback, false, message);
    return { valid: false, message };
  }

  setFieldFeedback(null, earlyBirdFeedback, true, "");
  return { valid: true, value: checked.value === "yes" };
}

function renderErrors(errors, teamNameResult) {
  latestSummaryText = "";
  clearCopyFeedback();
  summaryResults.hidden = true;
  summaryErrorState.hidden = false;

  if (teamNameResult.valid) {
    summaryTeamName.textContent = teamNameResult.value;
    summaryTeamName.classList.remove("is-empty");
  } else {
    summaryTeamName.textContent = "Team name required";
    summaryTeamName.classList.add("is-empty");
  }

  summaryMeta.textContent = "Calculation paused until all input errors are fixed";

  errorSummaryList.innerHTML = "";
  for (const errorMessage of errors) {
    const li = document.createElement("li");
    li.textContent = errorMessage;
    errorSummaryList.appendChild(li);
  }
}

function calculateAndRender() {
  const teamNameResult = validateTeamName();
  const teamSizeResult = validateWholeNumber(
    teamSizeInput,
    teamSizeFeedback,
    1,
    4,
    "Team size",
    "3+ members get 10% off events"
  );
  const eventCountResult = validateWholeNumber(
    eventCountInput,
    eventCountFeedback,
    1,
    5,
    "Number of events",
    "₹150.00 per member, per event"
  );
  const stayNightsResult = validateWholeNumber(
    stayNightsInput,
    stayNightsFeedback,
    0,
    3,
    "Nights of stay",
    "₹300.00 per member, per night"
  );
  const earlyBirdResult = validateEarlyBird();

  const errors = [];
  if (!teamNameResult.valid) errors.push(teamNameResult.message);
  if (!teamSizeResult.valid) errors.push(teamSizeResult.message);
  if (!eventCountResult.valid) errors.push(eventCountResult.message);
  if (!stayNightsResult.valid) errors.push(stayNightsResult.message);
  if (!earlyBirdResult.valid) errors.push(earlyBirdResult.message);

  if (errors.length > 0) {
    renderErrors(errors, teamNameResult);
    return;
  }

  const members = teamSizeResult.value;
  const events = eventCountResult.value;
  const nights = stayNightsResult.value;
  const isEarlyBird = earlyBirdResult.value;

  const eventFee = EVENT_FEE_PER_MEMBER_EVENT * members * events;

  const hasTeamDiscount = members >= TEAM_DISCOUNT_THRESHOLD;
  let discountPercent = 0;
  let discountLabel = "0% (None)";
  let discountNote =
    "Discount applied: None (0%). Teams with 3+ members get 10% off event fees; Early Bird adds 5%.";

  if (hasTeamDiscount && isEarlyBird) {
    discountPercent = TEAM_DISCOUNT_PERCENT + EARLY_BIRD_DISCOUNT_PERCENT; // 15%
    discountLabel = "15% (Team 3+ & Early Bird)";
    discountNote =
      "Discount applied: 15% combined discount (10% Team 3+ members + 5% Early Bird) on event fee.";
  } else if (hasTeamDiscount) {
    discountPercent = TEAM_DISCOUNT_PERCENT; // 10%
    discountLabel = "10% (Team 3+ members)";
    discountNote =
      "Discount applied: 10% Team Size discount (3+ members) on event fee. Switch Early Bird to Yes for 15%.";
  } else if (isEarlyBird) {
    discountPercent = EARLY_BIRD_DISCOUNT_PERCENT; // 5%
    discountLabel = "5% (Early Bird)";
    discountNote =
      "Discount applied: 5% Early Bird discount on event fee. Add 3+ members to reach 15%.";
  }

  const discount = (eventFee * discountPercent) / 100;
  const stayCost = STAY_COST_PER_MEMBER_NIGHT * members * nights;
  const total = eventFee - discount + stayCost;
  const perPerson = total / members;

  summaryErrorState.hidden = true;
  summaryResults.hidden = false;

  summaryTeamName.textContent = teamNameResult.value;
  summaryTeamName.classList.remove("is-empty");

  const configLine = [
    `${members} ${pluralize(members, "member", "members")}`,
    `${events} ${pluralize(events, "event", "events")}`,
    `${nights} ${pluralize(nights, "night", "nights")}`,
    isEarlyBird ? "Early Bird" : "Standard",
  ].join(" · ");
  summaryMeta.textContent = configLine;

  eventFormulaEl.textContent = `150 × ${members} ${pluralize(members, "member", "members")} × ${events} ${pluralize(events, "event", "events")}`;
  discountFormulaEl.textContent = `${discountLabel} on event fee`;
  stayFormulaEl.textContent = `300 × ${members} ${pluralize(members, "member", "members")} × ${nights} ${pluralize(nights, "night", "nights")}`;

  const formattedEventFee = formatAmount(eventFee);
  const formattedDiscount = discount > 0 ? `-${formatAmount(discount)}` : formatAmount(0);
  const formattedStayCost = formatAmount(stayCost);
  const formattedTotal = formatAmount(total);
  const formattedPerPerson = formatAmount(perPerson);

  outEventFee.textContent = formattedEventFee;
  outDiscount.textContent = formattedDiscount;
  outDiscount.classList.toggle("is-active", discount > 0);
  outStayCost.textContent = formattedStayCost;
  outTotal.textContent = formattedTotal;
  outPerPerson.textContent = formattedPerPerson;

  summaryNote.classList.toggle("has-discount", discountPercent > 0);
  discountTipText.textContent = discountNote;

  latestSummaryText = [
    "FestPass Registration Summary",
    `Team: ${teamNameResult.value}`,
    `Details: ${configLine}`,
    `Event Fee: ${formattedEventFee}`,
    `Discount (${discountLabel}): ${formattedDiscount}`,
    `Stay Cost: ${formattedStayCost}`,
    `Total Payable: ${formattedTotal}`,
    `Per Person: ${formattedPerPerson}`,
  ].join("\n");
}

async function copySummaryToClipboard() {
  if (!latestSummaryText) return;

  let copied = false;
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(latestSummaryText);
      copied = true;
    } catch {
      copied = false;
    }
  }

  if (!copied) {
    const tempArea = document.createElement("textarea");
    tempArea.value = latestSummaryText;
    tempArea.setAttribute("readonly", "");
    tempArea.style.position = "fixed";
    tempArea.style.opacity = "0";
    document.body.appendChild(tempArea);
    tempArea.select();
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }
    document.body.removeChild(tempArea);
  }

  if (copied) {
    copyBtn.classList.add("is-copied");
    copyBtnLabel.textContent = "Copied!";
    copyStatus.textContent = "Summary copied to clipboard.";
  } else {
    copyStatus.textContent = "Unable to copy automatically in this browser.";
  }

  if (copyTimerId) {
    window.clearTimeout(copyTimerId);
  }
  copyTimerId = window.setTimeout(() => {
    clearCopyFeedback();
  }, 2500);
}

function resetCalculator() {
  teamNameInput.value = "";
  teamSizeInput.value = "";
  eventCountInput.value = "";
  stayNightsInput.value = "";
  for (const radio of earlyBirdRadios) {
    radio.checked = false;
  }

  clearCopyFeedback();
  calculateAndRender();
  teamNameInput.focus();

  resetStatus.textContent = "All fields cleared.";
  if (resetTimerId) {
    window.clearTimeout(resetTimerId);
  }
  resetTimerId = window.setTimeout(() => {
    resetStatus.textContent = "";
  }, 3000);
}

form.addEventListener("input", () => {
  resetStatus.textContent = "";
  clearCopyFeedback();
  calculateAndRender();
});

form.addEventListener("change", () => {
  resetStatus.textContent = "";
  clearCopyFeedback();
  calculateAndRender();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  calculateAndRender();
});

resetBtn.addEventListener("click", resetCalculator);
copyBtn.addEventListener("click", copySummaryToClipboard);

if (headerCta) {
  headerCta.addEventListener("click", (event) => {
    event.preventDefault();
    document.getElementById("calculator")?.scrollIntoView({ behavior: "smooth" });
    window.setTimeout(() => {
      teamNameInput.focus();
    }, 250);
  });
}

// Initial validation & render
calculateAndRender();

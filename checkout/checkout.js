"use strict";
(() => {
  const el = id => document.getElementById(id);
  const text = (id, value) => { el(id).textContent = value; };
  const val = id => el(id).value.trim();
  const money = cents => "$" + (cents / 100).toFixed(2);
  const isUS = () => val("country") === "US";
  const params = new URLSearchParams(location.search);
  const fromCart = /^(?:[1-9]|10)$/.test(params.get("qty"));
  const qty = el("quantity");
  for (let i = 1; i <= 10; i++) qty.add(new Option(i, i));
  qty.value = fromCart ? params.get("qty") : (Yurix.qty || 1);
  if (params.get("code") === "WELCOME10") Yurix.setWelcome(true);
  for (const code of "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" ")) {
    el("state").add(new Option(code, code));
  }
  function updateSummary() {
    const count = +qty.value;
    const {subtotal, percent, savings, total} = Yurix.offer(count);
    text("subtotal", money(subtotal));
    el("discount").hidden = !savings;
    text("offer", (count === 1 ? "WELCOME10" : "Bundle") + " (−" + percent + "%)");
    text("savings", "−" + money(savings));
    text("shipping", isUS() ? "Free" : "By quote");
    text("total-label", isUS() ? "Total" : "Items only");
    text("total", money(total));
    text("delivery", isUS() ? "Free tracked shipping · 7–10 business days after confirmation."
      : "Request a Hong Kong shipping quote. We’ll check availability, delivery cost and timing. This model has a US plug.");
    text("review-button", isUS() ? "Review order →" : "Review quote request →");
    if (Yurix.welcome) {
      text("feedback", count === 1 ? "WELCOME10 applied." : "Bundle discount applied. WELCOME10 is for one lamp and cannot be combined.");
    } else text("feedback", "");
    if (!el("review").hidden) generateDraft();
  }
  function syncCart() {
    Yurix.qty = +qty.value;
    try { localStorage.setItem("hl-cart-qty", qty.value); } catch {}
    history.replaceState(null, "", Yurix.checkoutURL());
    updateSummary();
  }
  function destination() {
    for (const id of ["state", "zip"]) {
      el(id).disabled = !isUS();
      el(id + "-block").hidden = !isUS();
    }
    text("city-label", isUS() ? "City" : "District / Area");
    updateSummary();
  }
  function applyCode() {
    if (val("code").toUpperCase() !== "WELCOME10") {
      text("feedback", "That code isn’t valid. Your total is unchanged.");
      return;
    }
    Yurix.setWelcome(true);
    syncCart();
  }
  function generateDraft() {
    const locationLine = isUS() ? val("city") + ", " + val("state") + " " + val("zip") : val("city");
    const address = [val("full"), val("street"), val("unit"), locationLine,
      isUS() ? "United States" : "Hong Kong", val("email"), val("phone")].filter(Boolean).join("\r\n");
    const subject = isUS() ? "Yurix order request" : "Yurix shipping quote request for Hong Kong";
    const {subtotal, savings, total} = Yurix.offer(+qty.value);
    const lines = [
      subject, "Levitating UFO Lamp · Galaxy base · US plug",
      qty.value + " × " + money(Yurix.unit) + " = " + money(subtotal),
      ...(savings ? [el("offer").textContent + ": -" + money(savings)] : []),
      isUS() ? "US shipping: Free" : "Hong Kong shipping: Please quote cost and delivery time.",
      (isUS() ? "Total: " : "Items only: ") + money(total) + " USD",
      "", address, "", "Please confirm availability and the final total before payment."
    ];
    text("review-title", isUS() ? "Review your order" : "Review your quote request");
    text("recipient", address);
    const body = lines.join("\r\n");
    el("draft").value = body;
    el("compose").href = "mailto:info@yurix.info?subject=" + encodeURIComponent(subject + " · Levitating UFO Lamp") + "&body=" + encodeURIComponent(body);
    text("copied", "");
    text("status", "");
  }
  qty.onchange = syncCart;
  el("country").onchange = () => { el("city").value = ""; destination(); };
  el("apply").onclick = applyCode;
  el("code").onkeydown = event => { if (event.key === "Enter") applyCode(); };
  el("details").onsubmit = event => {
    event.preventDefault();
    destination();
    if (!el("details").reportValidity()) return;
    generateDraft();
    el("details").hidden = true;
    el("review").hidden = false;
    el("coupon").open = false;
    el("review-title").focus();
    window.scrollTo(0, 0);
  };
  el("edit").onclick = () => {
    el("review").hidden = true;
    el("details").hidden = false;
    el("draft").value = "";
    el("compose").removeAttribute("href");
    text("recipient", "");
    el("country").focus();
  };
  el("compose").onclick = () => {
    text("status", "Check your email app and press Send. Opening a draft does not submit the request.");
  };
  el("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(el("draft").value);
      text("copied", "Copied. Paste into your email.");
    } catch {
      el("draft").focus();
      el("draft").select();
      text("copied", "Select Copy on your device.");
    }
  };
  el("loading").hidden = true;
  el("layout").hidden = false;
  el("details").hidden = false;
  destination();
})();

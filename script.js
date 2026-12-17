(() => {
  "use strict";

  const STARTING_LEDGER = [
    { day: "Mon 14", entry: "Fabric sales", type: "Sale", amount: 24000 },
    { day: "Mon 14", entry: "Transport to market", type: "Expense", amount: 3500 },
    { day: "Tue 15", entry: "Fabric sales", type: "Sale", amount: 31500 },
    { day: "Tue 15", entry: "Stock, 4 bales", type: "Expense", amount: 40000 },
    { day: "Wed 16", entry: "Fabric sales", type: "Sale", amount: 18000 },
    { day: "Wed 16", entry: "Market levy", type: "Expense", amount: 2000 },
    { day: "Wed 16", entry: "Mrs Okoro, on credit", type: "Owed", amount: 8000 }
  ];

  const SAMPLES = {
    fuel: {
      kind: "receipt",
      records: [{ type: "Expense", person: "Faith Fuel Station", amount: 18000, category: "Fuel and power", note: "Diesel, 12 L at ₦1,500 per litre; paid cash", entry: "Diesel — Faith Fuel Station" }]
    },
    transfer: {
      kind: "transfer",
      records: [{ type: "Sale", person: "Chinedu O.", amount: 12500, category: "Stock", note: "5 bags rice; transfer received", entry: "5 bags rice — Chinedu O." }]
    },
    voice: {
      kind: "voice",
      records: [
        { type: "Sale", person: "Customer", amount: 18000, category: "Stock", note: "Fabric cash sale", entry: "Fabric sales" },
        { type: "Owed", person: "Mama Tola", amount: 6000, category: "Credit", note: "On credit; to pay Saturday", entry: "Mama Tola, on credit" }
      ]
    }
  };

  const state = { ledger: STARTING_LEDGER.map(row => ({ ...row })), usedSamples: new Set(), pending: false, busy: false };
  const el = id => document.getElementById(id);
  const chatLog = el("chatLog");
  const chatScroll = el("chatScroll");
  const money = amount => "₦" + new Intl.NumberFormat("en-NG", { maximumFractionDigits: 0 }).format(amount);
  const timeNow = () => new Intl.DateTimeFormat("en-NG", { hour: "numeric", minute: "2-digit" }).format(new Date());
  const today = () => new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date());
  const announce = message => { el("statusMessage").textContent = message; };

  function scrollChat() { chatScroll.scrollTo({ top: chatScroll.scrollHeight, behavior: "smooth" }); }

  function messageShell(side, contentNode) {
    const article = document.createElement("article");
    article.className = `message ${side === "user" ? "message-user" : "message-bot"}`;
    const bubble = document.createElement("div");
    bubble.className = "bubble";
    if (contentNode instanceof Node) bubble.append(contentNode);
    else bubble.textContent = String(contentNode);
    article.append(bubble);
    const stamp = document.createElement("time");
    stamp.className = "message-time";
    stamp.textContent = timeNow();
    if (side === "user") {
      const ticks = document.createElement("span");
      ticks.className = "read-ticks";
      ticks.setAttribute("aria-label", "Sent");
      ticks.textContent = "✓✓";
      stamp.append(ticks);
    }
    article.append(stamp);
    chatLog.append(article);
    scrollChat();
    return article;
  }

  function addMessage(text, side = "bot") { return messageShell(side, text); }

  function makeReceipt() {
    const card = document.createElement("div");
    card.className = "receipt";
    const head = document.createElement("div"); head.className = "receipt-head"; head.textContent = "FAITH FUEL STATION";
    const sub = document.createElement("div"); sub.className = "receipt-sub"; sub.textContent = "Sales receipt · 17/12/2026";
    const rule1 = document.createElement("div"); rule1.className = "receipt-rule";
    const line1 = document.createElement("div"); line1.className = "receipt-line";
    const item = document.createElement("span"); item.textContent = "Diesel · 12 L";
    const price = document.createElement("span"); price.textContent = money(18000);
    line1.append(item, price);
    const line2 = document.createElement("div"); line2.className = "receipt-line";
    const unit = document.createElement("span"); unit.textContent = "@ ₦1,500 / litre";
    const paid = document.createElement("span"); paid.textContent = "CASH";
    line2.append(unit, paid);
    const rule2 = document.createElement("div"); rule2.className = "receipt-rule";
    const total = document.createElement("div"); total.className = "receipt-total";
    const totalLabel = document.createElement("span"); totalLabel.textContent = "TOTAL";
    const totalAmount = document.createElement("span"); totalAmount.textContent = money(18000);
    total.append(totalLabel, totalAmount);
    card.append(head, sub, rule1, line1, line2, rule2, total);
    return card;
  }

  function makeTransfer() {
    const card = document.createElement("div"); card.className = "transfer-card";
    const brand = document.createElement("div"); brand.className = "transfer-brand";
    const mark = document.createElement("span"); mark.className = "transfer-mark"; mark.textContent = "₦";
    const label = document.createElement("span"); label.textContent = "BANK TRANSFER ALERT";
    brand.append(mark, label);
    const amount = document.createElement("div"); amount.className = "transfer-amount"; amount.textContent = money(12500);
    const caption = document.createElement("div"); caption.className = "transfer-caption"; caption.textContent = "Transfer received";
    const sender = document.createElement("div"); sender.className = "transfer-detail";
    const senderKey = document.createElement("span"); senderKey.textContent = "From";
    const senderValue = document.createElement("strong"); senderValue.textContent = "Chinedu O.";
    sender.append(senderKey, senderValue);
    const narration = document.createElement("div"); narration.className = "transfer-detail";
    const narrationKey = document.createElement("span"); narrationKey.textContent = "Narration";
    const narrationValue = document.createElement("strong"); narrationValue.textContent = "5 bags rice";
    narration.append(narrationKey, narrationValue);
    const when = document.createElement("div"); when.className = "transfer-detail";
    const whenKey = document.createElement("span"); whenKey.textContent = "Time";
    const whenValue = document.createElement("strong"); whenValue.textContent = "17 Dec · 8:42 AM";
    when.append(whenKey, whenValue);
    card.append(brand, amount, caption, sender, narration, when);
    return card;
  }

  function makeVoice() {
    const card = document.createElement("div"); card.className = "voice-card";
    const controls = document.createElement("div"); controls.className = "voice-controls";
    const play = document.createElement("button"); play.className = "voice-play"; play.type = "button"; play.textContent = "▶";
    play.setAttribute("aria-label", "Voice note preview (visual only)");
    const wave = document.createElement("div"); wave.className = "voice-wave"; wave.setAttribute("aria-hidden", "true");
    [5, 12, 17, 9, 14, 7, 18, 11, 6, 15, 9, 5, 13, 8, 17, 6, 12, 5].forEach(height => {
      const bar = document.createElement("i"); bar.style.height = `${height}px`; wave.append(bar);
    });
    const duration = document.createElement("span"); duration.className = "voice-duration"; duration.textContent = "0:08";
    controls.append(play, wave, duration);
    const transcript = document.createElement("p"); transcript.className = "voice-transcript";
    transcript.textContent = "“Today I don sell fabric for ₦18,000 cash. Mama Tola collect another ₦6,000 on credit, she go pay Saturday.”";
    card.append(controls, transcript);
    return card;
  }

  function addTyping() {
    const article = document.createElement("article"); article.className = "message message-bot"; article.id = "typingIndicator";
    const bubble = document.createElement("div"); bubble.className = "bubble typing-bubble"; bubble.setAttribute("aria-label", "BookPadi is typing");
    for (let i = 0; i < 3; i++) { const dot = document.createElement("span"); bubble.append(dot); }
    article.append(bubble); chatLog.append(article); scrollChat();
    return article;
  }

  function setBusy(value) {
    state.busy = value;
    document.querySelectorAll("[data-sample], #messageInput, #attachButton, #myWeekButton, #resetButton").forEach(control => {
      control.disabled = value || (control.dataset.sample && state.usedSamples.has(control.dataset.sample));
    });
    const send = document.querySelector(".send-button");
    if (send) send.disabled = value;
  }

  function calculate() {
    const sales = state.ledger.filter(row => row.type === "Sale").reduce((sum, row) => sum + row.amount, 0);
    const expenses = state.ledger.filter(row => row.type === "Expense").reduce((sum, row) => sum + row.amount, 0);
    const owed = state.ledger.filter(row => row.type === "Owed").reduce((sum, row) => sum + row.amount, 0);
    return { sales, expenses, profit: sales - expenses, owed };
  }

  function renderLedger(highlightCount = 0) {
    const body = el("ledgerBody");
    body.replaceChildren();
    state.ledger.forEach((row, index) => {
      const tr = document.createElement("tr");
      if (highlightCount && index >= state.ledger.length - highlightCount) tr.classList.add("new-row");
      const day = document.createElement("td"); day.textContent = row.day;
      const entry = document.createElement("td"); entry.textContent = row.entry;
      const typeCell = document.createElement("td");
      const tag = document.createElement("span"); tag.className = `type-tag ${row.type.toLowerCase()}`; tag.textContent = row.type;
      typeCell.append(tag);
      const amount = document.createElement("td"); amount.className = "amount"; amount.textContent = money(row.amount);
      tr.append(day, entry, typeCell, amount); body.append(tr);
    });
    const totals = calculate();
    el("totalSales").textContent = money(totals.sales);
    el("totalExpenses").textContent = money(totals.expenses);
    el("totalProfit").textContent = money(totals.profit);
    el("totalOwed").textContent = money(totals.owed);
    el("entryCount").textContent = `${state.ledger.length} ${state.ledger.length === 1 ? "entry" : "entries"}`;
    el("emptyLedger").hidden = state.ledger.length !== 0;
    return totals;
  }

  function confirmationCard(record) {
    const card = document.createElement("div"); card.className = "confirm-card";
    const title = document.createElement("h3"); title.className = "confirm-title"; title.textContent = "Here’s what I understood";
    const list = document.createElement("dl"); list.className = "confirm-list";
    const fields = [
      ["Type", record.type],
      ["Person", record.person],
      ["Amount", money(record.amount)],
      ...(record.invoiceTotal ? [["Invoice total", money(record.invoiceTotal)], ["Already paid", money(record.paid || 0)]] : []),
      ["Category", record.category],
      ["Note", record.note],
      ["Date", record.date || today()]
    ];
    fields.forEach(([key, value]) => {
      const dt = document.createElement("dt"); dt.textContent = key;
      const dd = document.createElement("dd"); dd.textContent = value;
      if (key === "Amount") dd.className = "confirm-amount";
      list.append(dt, dd);
    });
    card.append(title, list);
    return card;
  }

  function askConfirmation(records) {
    state.pending = true;
    records.forEach(record => {
      messageShell("bot", confirmationCard(record));
      const actions = document.createElement("div"); actions.className = "reply-actions";
      const yes = document.createElement("button"); yes.type = "button"; yes.className = "reply-button primary"; yes.textContent = "Yes, log it";
      const no = document.createElement("button"); no.type = "button"; no.className = "reply-button"; no.textContent = "Not right";
      yes.addEventListener("click", () => confirmRecords(records, actions));
      no.addEventListener("click", () => rejectRecords(actions));
      actions.append(yes, no); chatLog.append(actions);
    });
    scrollChat();
  }

  function disableReplyActions() {
    chatLog.querySelectorAll(".reply-actions button").forEach(button => { button.disabled = true; });
  }

  function confirmRecords(records, actions) {
    if (!state.pending) return;
    disableReplyActions();
    state.pending = false;
    const todayLabel = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "2-digit" }).format(new Date()).replace(",", "");
    records.forEach(record => state.ledger.push({ day: record.day || todayLabel, entry: record.entry, type: record.type, amount: record.amount }));
    const totals = renderLedger(records.length);
    addMessage(`Logged. Your estimated profit this week is ${money(totals.profit)}.`, "bot");
    announce(`${records.length} ${records.length === 1 ? "entry" : "entries"} added. Profit is ${money(totals.profit)}.`);
    setBusy(false);
  }

  function rejectRecords(actions) {
    if (!state.pending) return;
    disableReplyActions();
    state.pending = false;
    addMessage("Okay, I won’t add that. Send a clearer message or try another sample.", "bot");
    announce("Entry not added.");
    setBusy(false);
  }

  function runWithTyping(callback) {
    setBusy(true);
    const typing = addTyping();
    window.setTimeout(() => {
      typing.remove();
      callback();
      if (!state.pending) setBusy(false);
    }, 720);
  }

  function runSample(key) {
    if (state.usedSamples.has(key)) {
      addMessage("You’ve already tried that sample. Tap Reset demo to try it again.");
      return;
    }
    if (state.pending || state.busy) return;
    const sample = SAMPLES[key];
    if (!sample) return;
    state.usedSamples.add(key);
    setBusy(true);
    const sampleNode = sample.kind === "receipt" ? makeReceipt() : sample.kind === "transfer" ? makeTransfer() : makeVoice();
    messageShell("user", sampleNode);
    runWithTyping(() => {
      if (sample.kind === "receipt") addMessage("I’ve read the receipt details. Please check the expense below.");
      if (sample.kind === "transfer") addMessage("I found a transfer that looks like a sale. Please check the details.");
      if (sample.kind === "voice") addMessage("I heard two separate transactions in your voice note. Please check both before I add them.");
      askConfirmation(sample.records);
    });
  }

  function parseTyped(text) {
    const lower = text.toLowerCase();
    const amountMatch = text.match(/(?:₦|\bnaira\b|\bN\b)\s*([\d,]+(?:\.\d{1,2})?)|([\d,]+(?:\.\d{1,2})?)\s*(?:naira|₦)/i)
      || text.match(/\b([\d,]{2,}(?:\.\d{1,2})?)\b/);
    if (!amountMatch) return { error: "amount" };
    const amount = Number((amountMatch[1] || amountMatch[2] || "").replace(/,/g, ""));
    if (!Number.isFinite(amount) || amount <= 0) return { error: "amount" };

    const isOwed = /\b(credit|owe|owed|never pay|go pay)\b/.test(lower);
    const isSale = /\b(sell|sold|don sell|received|collected|receive)\b/.test(lower);
    const isExpense = /\b(bought|buy|paid|spent|diesel|transport|rent|fuel)\b/.test(lower);
    const matches = [isOwed, isSale, isExpense].filter(Boolean).length;
    if (matches !== 1) return { error: "type" };
    const type = isOwed ? "Owed" : isSale ? "Sale" : "Expense";
    let category = type === "Owed" ? "Credit" : type === "Sale" ? "Stock" : "Other";
    if (/diesel|fuel|power/.test(lower)) category = "Fuel and power";
    else if (/transport/.test(lower)) category = "Transport";
    else if (/rent/.test(lower)) category = "Rent";
    else if (/staff|salary|wage/.test(lower)) category = "Staff";
    else if (/food|meal/.test(lower)) category = "Food";
    else if (/stock|bale|rice|fabric/.test(lower)) category = "Stock";
    else if (/credit|owe|owed/.test(lower)) category = "Credit";

    let person = "Customer";
    const personMatch = text.match(/\bfrom\s+([A-Za-z][A-Za-z .'-]*?)(?=\s+(?:for|on|because|narration)|[,.;]|$)/i)
      || text.match(/\bto\s+([A-Za-z][A-Za-z .'-]*?)(?=\s+(?:for|on|because)|[,.;]|$)/i);
    if (personMatch) person = personMatch[1].trim();
    if (/mama\s+tola/i.test(text)) person = "Mama Tola";
    if (/mrs\s+okoro/i.test(text)) person = "Mrs Okoro";
    const note = text.trim().slice(0, 100);
    const entry = type === "Owed" ? `${person}, on credit` : note.length > 54 ? `${note.slice(0, 51)}…` : note;
    return { records: [{ type, person, amount, category, note, entry }] };
  }

  function handleTypedMessage(text) {
    if (state.pending || state.busy) return;
    messageShell("user", text);
    runWithTyping(() => {
      const result = parseTyped(text);
      if (result.error === "amount") {
        addMessage("I couldn’t find one clear amount. Please try again, for example: “I sold 3 bags of rice for ₦15,000.”");
        return;
      }
      if (result.error === "type") {
        addMessage("I found the amount, but I’m not sure if it is a sale, expense or money owed. Please say what happened, for example “I paid ₦4,000 for transport.”");
        return;
      }
      askConfirmation(result.records);
    });
  }

  function readMoneyFromLine(line) {
    const matches = [...line.matchAll(/(?:₦|NGN|N\s*|#)?\s*([\d]{1,3}(?:,[\d]{3})+(?:\.\d{1,2})?|\d{3,}(?:\.\d{1,2})?)/gi)];
    if (!matches.length) return null;
    const raw = matches[matches.length - 1][1].replace(/,/g, "");
    const value = Number(raw);
    return Number.isFinite(value) && value >= 1 && value < 1e10 ? { value, raw } : null;
  }

  function parseDocumentDate(text) {
    const longMatch = text.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(20\d{2})\b/i);
    const shortMatch = text.match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,)?\s+(20\d{2})\b/i);
    const match = longMatch || shortMatch;
    if (!match) return { date: today(), day: null };
    const date = longMatch
      ? new Date(`${longMatch[1]} ${longMatch[2]} ${longMatch[3]} 12:00:00`)
      : new Date(`${shortMatch[1]} ${shortMatch[2]} ${shortMatch[3]} 12:00:00`);
    if (Number.isNaN(date.getTime())) return { date: today(), day: null };
    return {
      date: new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }).format(date),
      day: new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "2-digit" }).format(date).replace(",", "")
    };
  }

  function parseDocumentText(text) {
    const lines = text.split(/\r?\n/).map(line => line.trim()).filter(line => line.length > 1);
    const clean = lines.join(" ").replace(/\s+/g, " ").trim();
    const lower = clean.toLowerCase();
    const invoiceLike = /\binvoice\b/i.test(clean) || /\bgrand\s*total\b/i.test(clean);
    const receiptLike = /\b(transaction\s*receipt|receipt|successful|transaction\s*no|token|units\s*purchased|units\s*amount)\b/i.test(clean);

    const totalLine = lines.find(line => /grand\s*total|invoice\s*total|total\s*amount/i.test(line));
    const dueLine = lines.find(line => /\bdue\b|balance\s*outstanding|outstanding\s*balance/i.test(line));
    const paidLine = lines.find(line => /amount\s*paid|total\s*paid|paid\s*to\s*date/i.test(line));
    let invoiceTotal = totalLine ? readMoneyFromLine(totalLine)?.value : null;
    let due = dueLine ? readMoneyFromLine(dueLine)?.value : null;
    let paid = paidLine ? readMoneyFromLine(paidLine)?.value : null;

    // OCR can mistake the naira symbol (₦) for the digit 4. If that makes
    // the balance due larger than the invoice total, retry without that 4.
    if (invoiceTotal && dueLine && due > invoiceTotal) {
      const dueMatch = dueLine.match(/(?:₦|NGN|N\s*|#)?\s*([\d,]+)/i);
      if (dueMatch && dueMatch[1].replace(/,/g, "").startsWith("4")) {
        const corrected = Number(dueMatch[1].replace(/,/g, "").slice(1));
        if (corrected > 0 && corrected <= invoiceTotal) due = corrected;
      }
    }

    if (!invoiceTotal) {
      const amountLine = lines.find(line => /total/i.test(line));
      invoiceTotal = amountLine ? readMoneyFromLine(amountLine)?.value : null;
    }
    if (!invoiceTotal && receiptLike) {
      // Transaction receipts (e.g. bill payments) often show the amount on its own line near the top.
      const moneyLines = lines.map((line, index) => ({ line, index, money: readMoneyFromLine(line) })).filter(item => item.money);
      const preferred = moneyLines.find(item => item.index < 10 && !/units?\s*amount|debt\s*amount|amount\s*paid|total\s*paid/i.test(item.line))
        || moneyLines.find(item => !/units?\s*amount|debt\s*amount/i.test(item.line));
      invoiceTotal = preferred ? preferred.money.value : null;
    }
    if (!invoiceTotal) return { error: "amount" };

    const expenseHint = /\b(purchase|purchased|supplier|vendor|goods bought|amount paid|paid to|payment to|cashier|tax invoice|transaction\s*receipt|bill\s*payment|electricity|token|meter\s*number|airtime|data\s*bundle|debit\s*alert|successful|units?\s*purchased)\b/i.test(lower);
    const saleHint = /\b(sales invoice|sold to|amount received|payment received|money received|bill to|invoice to|thank you for your patronage|transfer received|credit alert|received from)\b/i.test(lower);
    const likelyExpenseReceipt = receiptLike && !/\b(sales invoice|sold to|amount received|payment received|transfer received|credit alert)\b/i.test(lower);
    if (expenseHint && !saleHint) { /* clear expense */ }
    else if (!expenseHint && !saleHint && !invoiceLike) return { error: "type", amount: invoiceTotal };
    else if (expenseHint && saleHint && likelyExpenseReceipt) { /* prefer expense for bill/transaction receipts */ }
    else if (expenseHint && saleHint && !invoiceLike) return { error: "type", amount: invoiceTotal };

    const type = (likelyExpenseReceipt || (expenseHint && !saleHint)) ? "Expense" : "Sale";
    const invoiceToIndex = lines.findIndex(line => /invoice\s*to/i.test(line));
    let person = "Customer";
    if (invoiceToIndex >= 0) {
      const sameLine = lines[invoiceToIndex].replace(/.*invoice\s*to\s*:?\s*/i, "").trim();
      const nextLine = lines[invoiceToIndex + 1] || "";
      const candidate = sameLine.length > 2 ? sameLine : nextLine;
      if (candidate && !/^\+?[\d\s()-]{8,}$/.test(candidate) && !/^(date|description|qty|quantity|total|grand total|due|payment method)$/i.test(candidate)) {
        person = candidate.replace(/\s+/g, " ").slice(0, 64);
      }
    }
    if (person === "Customer") {
      const providerIndex = lines.findIndex(line => /^provider$/i.test(line));
      if (providerIndex > 0 && !/^(transaction receipt|successful)$/i.test(lines[providerIndex - 1])) {
        person = lines[providerIndex - 1].replace(/\s+/g, " ").slice(0, 64);
      }
    }

    let detailLine = lines.find(line => /wordpress|landing page|website|design|development|service|consultation|repair|installation/i.test(line));
    if (!detailLine) detailLine = lines.find(line => /\b(rice|fabric|fuel|diesel|cement|transport|food|stock|bread|shirt|shoe)\b/i.test(line));
    let note = detailLine || (type === "Sale" ? "Sale from uploaded invoice" : "Purchase from uploaded document");
    if (/wordpress/i.test(note)) {
      const detailIndex = lines.indexOf(detailLine);
      const continuation = lines[detailIndex + 1] || "";
      note = note.replace(/\s*[>»]\s*.*$/, "").trim();
      if (/^(you pages|pages|page)$/i.test(continuation)) note += " " + continuation;
      note = note.replace(/\s+/g, " ").trim();
    }
    if (receiptLike && !detailLine) {
      const providerIndex = lines.findIndex(line => /^provider$/i.test(line));
      const provider = providerIndex > 0 ? lines[providerIndex - 1] : "";
      if (provider) note = `${provider} bill payment`;
    }
    note = note.slice(0, 100);

    let category = type === "Sale" ? "Services" : "Other";
    if (/fuel|diesel|petrol|power|electricity|token|meter/i.test(clean)) category = "Fuel and power";
    else if (/transport|delivery/i.test(clean)) category = "Transport";
    else if (/food|meal|restaurant/i.test(clean)) category = "Food";
    else if (/rent/i.test(clean)) category = "Rent";
    else if (/airtime|data|internet/i.test(clean)) category = "Utilities";
    else if (/rice|fabric|stock|goods|product/i.test(clean)) category = "Stock";

    const documentDate = parseDocumentDate(clean);
    const invoiceNumber = (clean.match(/invoice\s*number\s*([A-Z0-9-]+)/i) || [])[1];
    const transactionNumber = (clean.match(/transaction\s*(?:no\.?|number)\s*([A-Z0-9-]+)/i) || [])[1];
    const reference = invoiceNumber ? `Invoice ${invoiceNumber}` : transactionNumber ? `Transaction ${transactionNumber}` : "Uploaded document";
    const records = [];

    if (type === "Sale" && dueLine && due !== null && due > 0 && due <= invoiceTotal) {
      if (paid === null) paid = Math.max(0, invoiceTotal - due);
      records.push({
        type: "Sale", person, amount: invoiceTotal, invoiceTotal, paid,
        category, note: `${note}; ${reference}; paid ${money(paid)}; balance due ${money(due)}`.slice(0, 160),
        entry: `${note} — ${person}`.slice(0, 60), date: documentDate.date, day: documentDate.day
      });
      records.push({
        type: "Owed", person, amount: due, category: "Credit",
        note: `${reference}; invoice total ${money(invoiceTotal)}; ${money(paid)} paid; ${money(due)} outstanding`,
        entry: `${person} — invoice balance`.slice(0, 60), date: documentDate.date, day: documentDate.day
      });
    } else {
      records.push({
        type, person, amount: invoiceTotal, category, note,
        entry: `${type === "Sale" ? "Sale" : "Purchase"} — ${person}`.slice(0, 60),
        date: documentDate.date, day: documentDate.day
      });
    }
    return { records };
  }

  async function readPdf(file) {
    if (!window.pdfjsLib) throw new Error("PDF reader did not load. Please refresh while connected to the internet, or upload a JPG/PNG photo.");
    pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    const data = await file.arrayBuffer();
    let pdf;
    try {
      pdf = await pdfjsLib.getDocument({ data: data.slice(0) }).promise;
    } catch (workerError) {
      // Fallback for environments where the PDF worker fails to load.
      pdf = await pdfjsLib.getDocument({ data, disableWorker: true }).promise;
    }
    let extracted = "";
    const pagesToRead = Math.min(pdf.numPages, 5);
    for (let pageNumber = 1; pageNumber <= pagesToRead; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const pageText = content.items.map(item => item.str + (item.hasEOL ? "\n" : " ")).join("").trim();
      extracted += `\n${pageText}`;
      if (pageText.replace(/\s+/g, " ").trim().length < 30) {
        if (!window.Tesseract) throw new Error("This PDF is scanned. Please refresh while connected to the internet so the document reader can load.");
        const viewport = page.getViewport({ scale: 1.7 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
        await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
        const worker = await Tesseract.createWorker("eng");
        const result = await worker.recognize(canvas);
        extracted += `\n${result.data.text}`;
        await worker.terminate();
      }
    }
    return extracted;
  }

  async function readImage(file) {
    if (!window.Tesseract) throw new Error("The receipt reader could not load. Please refresh while connected to the internet and try again.");
    let worker;
    try {
      worker = await Tesseract.createWorker("eng");
      const result = await worker.recognize(file);
      return result.data.text;
    } catch (error) {
      // Fallback for environments where worker creation/options fail.
      try {
        const result = await Tesseract.recognize(file, "eng");
        return result && result.data ? result.data.text : "";
      } catch (_) {
        const detail = error && error.message ? ` (${error.message})` : "";
        throw new Error(`I couldn't read the image text${detail}. Please refresh while connected to the internet and try a clearer PNG/JPG, or upload the PDF version.`);
      }
    } finally {
      if (worker) {
        try { await worker.terminate(); } catch (_) { /* ignore */ }
      }
    }
  }

  async function attachPhoto(file) {
    if (!file || state.pending || state.busy) return;
    const isImage = file.type.startsWith("image/");
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isImage && !isPdf) {
      addMessage("Please upload a JPG, PNG, WEBP or PDF invoice/receipt.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      addMessage("That file is larger than 15 MB. Please upload a smaller image or PDF.");
      return;
    }

    const preview = document.createElement("div");
    preview.style.cssText = "display:flex;align-items:center;gap:9px;max-width:240px;overflow-wrap:anywhere;";
    if (isImage) {
      const imageUrl = URL.createObjectURL(file);
      const img = document.createElement("img");
      img.alt = "Uploaded receipt or invoice";
      img.src = imageUrl;
      img.style.cssText = "width:58px;height:58px;border-radius:6px;object-fit:cover;";
      preview.append(img);
    } else {
      const icon = document.createElement("span"); icon.textContent = "PDF";
      icon.style.cssText = "padding:10px;border-radius:6px;background:var(--color-accent-soft);color:var(--color-accent);font-weight:800;";
      preview.append(icon);
    }
    const filename = document.createElement("span"); filename.textContent = file.name; filename.style.fontSize = "11px";
    preview.append(filename);
    messageShell("user", preview);
    setBusy(true);
    const typing = addTyping();
    try {
      addMessage("I’m reading your document now. This may take a little while, especially for a scanned PDF.");
      const text = isPdf ? await readPdf(file) : await readImage(file);
      typing.remove();
      if (!text || text.trim().length < 8) {
        addMessage("I couldn’t find readable text in that file. Try a clearer, well-lit photo with the full receipt visible, or upload a sharper PDF.");
        return;
      }
      const parsed = parseDocumentText(text);
      if (parsed.error === "amount") {
        addMessage("I could read some text, but I couldn’t confidently identify the total amount. Please type the total and what the document was for. I haven’t added anything to your book.");
        return;
      }
      if (parsed.error === "type") {
        addMessage(`I found an amount of ${money(parsed.amount)}, but I can’t tell whether this document is money you received (a sale) or money you paid (an expense). Please type which one it is. Nothing has been added.`);
        return;
      }
      if (parsed.records.length > 1 && parsed.records.some(record => record.type === "Owed")) {
        const sale = parsed.records.find(record => record.type === "Sale");
        const owed = parsed.records.find(record => record.type === "Owed");
        addMessage(`I read this as an invoice for ${money(sale.amount)}. It looks like ${money(sale.paid)} has been paid and ${money(owed.amount)} is still outstanding. I’ll show both entries for your approval.`);
      } else {
        addMessage("I’ve read the document. Please check the details carefully — OCR can misread figures or names.");
      }
      askConfirmation(parsed.records);
    } catch (error) {
      typing.remove();
      addMessage(error && error.message ? error.message : "I couldn’t read that file. Please try a clearer photo or PDF.");
    } finally {
      if (!state.pending) setBusy(false);
    }
  }

  document.querySelectorAll("[data-sample]").forEach(button => {
    button.addEventListener("click", () => runSample(button.dataset.sample));
  });

  el("messageForm").addEventListener("submit", event => {
    event.preventDefault();
    const input = el("messageInput");
    const text = input.value.trim();
    if (!text || state.busy || state.pending) return;
    input.value = "";
    handleTypedMessage(text);
  });

  el("attachButton").addEventListener("click", () => {
    if (!state.busy && !state.pending) el("photoInput").click();
  });
  el("photoInput").addEventListener("change", event => {
    const file = event.target.files && event.target.files[0];
    attachPhoto(file);
    event.target.value = "";
  });

  el("myWeekButton").addEventListener("click", () => {
    if (state.busy || state.pending) return;
    const totals = calculate();
    addMessage("My week", "user");
    runWithTyping(() => {
      addMessage(`Here’s your week so far:\nSales: ${money(totals.sales)}\nExpenses: ${money(totals.expenses)}\nEstimated profit: ${money(totals.profit)}\nOwed to you: ${money(totals.owed)}`);
    });
  });

  el("resetButton").addEventListener("click", () => {
    state.ledger = STARTING_LEDGER.map(row => ({ ...row }));
    state.usedSamples.clear();
    state.pending = false;
    state.busy = false;
    chatLog.replaceChildren();
    addMessage("Demo reset. This is your sample week.");
    renderLedger();
    setBusy(false);
    announce("Demo reset to the sample week.");
  });

  renderLedger();
})();

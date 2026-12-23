// Dispatch Lab: a public demo of a guarded parcel desk. Declare what each parcel needs;
// the guardrail routes it or holds it, and never guesses. The page's own buttons and
// form, and the assistant (site-actions.js and site.js), call the same methods on
// App.page, so both follow one set of rules.

/**
 * Runs the Dispatch Lab page and keeps its state in page memory.
 *
 * One instance, App.page, exists per tab. Operations validate their whole input first
 * and refuse by returning {ok: false, reason, field}, changing nothing then. State is
 * synthetic and is lost on reload; nothing is shipped or paid.
 */
export class App {
  /**
   * Handling services a label can declare. This is the data the assistant reads.
   */
  static SERVICES = [
    { id: "chill", name: "Cold-chain", note: "Temperature-controlled handling for goods that need a cold chain." },
    { id: "protect", name: "Protect", note: "Cushioned and double-boxed handling for fragile goods." },
    { id: "standard", name: "Standard", note: "Standard box and paper fill for ordinary goods." },
  ];

  /**
   * Values a parcel's declaration field may take. "none" means the label has no
   * declaration at all.
   */
  static DECLARATIONS = ["chill", "protect", "standard", "none"];

  /**
   * The guardrail rules, shown on the page and returned to the assistant.
   */
  static RULES = [
    "A parcel routes only when its label declares a handling service: chill, protect or standard.",
    "A parcel with no declaration (none) is held. The guardrail never guesses a service.",
    "A parcel heavier than 25 kg is held.",
    "Run the guardrail before committing a batch. A committed batch is final in this tab; use New batch to start again.",
    "Statuses: queued (not routed yet), routed (assigned to the declared service), held (left for a human).",
  ];

  /**
   * Limits the page and the assistant state to a visitor.
   */
  static LIMITS = { maxParcelKg: 25, maxInputKg: 100, maxRecipientChars: 80 };

  /**
   * The parcels a fresh batch starts with.
   */
  static SEED = [
    { recipient: "Anna Kowalska", declared: "chill", weightKg: 4.2 },
    { recipient: "Marek Nowak", declared: "protect", weightKg: 11.5 },
    { recipient: "Ewa Wiśniewska", declared: "standard", weightKg: 2.8 },
    { recipient: "Jan Kowalczyk", declared: "none", weightKg: 3.1 },
    { recipient: "Zofia Lewandowska", declared: "chill", weightKg: 1.7 },
    { recipient: "Piotr Zieliński", declared: "standard", weightKg: 28.0 },
  ];

  /**
   * The page object that the page, site-actions.js and site.js share. Set once below.
   */
  static page = null;

  /**
   * Find the page's elements and start with the seed batch.
   */
  constructor() {
    this.parcels = App.seedParcels();
    // Goes up on every change, so a commit never uses a batch the visitor did not see.
    this.version = 0;
    this.nextNumber = 100 + this.parcels.length + 1;
    this.commitSeq = 0;
    this.latestCommit = null;
    this.form = document.getElementById("parcel-form");
    this.recipientField = document.getElementById("parcel-recipient");
    this.declarationField = document.getElementById("parcel-declared");
    this.weightField = document.getElementById("parcel-weight");
    this.rows = document.getElementById("parcel-rows");
    this.summaryLine = document.getElementById("batch-summary");
    this.statusLine = document.getElementById("status-message");
    this.receipt = document.getElementById("commit-receipt");
    this.routeButton = document.getElementById("route-batch");
    this.commitButton = document.getElementById("commit-batch");
    this.resetButton = document.getElementById("reset-batch");
    this.rulesList = document.getElementById("rules-list");
    this.servicesList = document.getElementById("services-list");
  }

  /**
   * Return the published, fresh-batch state without a page or its DOM. The action
   * bridge on another site's visitor calls this; the page's own state can differ.
   */
  static freshState() {
    return {
      version: 0,
      services: App.copy(App.SERVICES),
      declarations: [...App.DECLARATIONS],
      rules: [...App.RULES],
      limits: App.copy(App.LIMITS),
      committed: false,
      parcels: App.copy(App.seedParcels()),
      latestCommit: null,
    };
  }

  /**
   * Build the fresh batch from the seed data, with parcel ids.
   *
   * :return: The seed parcels as page records.
   */
  static seedParcels() {
    const list = [];
    let number = 101;
    for (const seed of App.SEED) {
      list.push({
        id: `P-${number}`,
        recipient: seed.recipient,
        declared: seed.declared,
        weightKg: seed.weightKg,
        status: "queued",
        service: null,
        reason: null,
      });
      number += 1;
    }
    return list;
  }

  /**
   * Build a refusal: nothing changed, and the reason says what to fix.
   */
  static refusal(reason, field) {
    return { ok: false, reason: reason, field: field };
  }

  /**
   * Find a parcel by id.
   */
  static findParcel(list, id) {
    for (const parcel of list) {
      if (parcel.id === id) {
        return parcel;
      }
    }
    return null;
  }

  /**
   * Build a detached element with optional text.
   */
  static element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) {
      node.textContent = text;
    }
    if (className) {
      node.className = className;
    }
    return node;
  }

  /**
   * Copy plain data so callers cannot change page state through a returned object.
   */
  static copy(value) {
    return JSON.parse(JSON.stringify(value));
  }

  /**
   * Return a plain snapshot of the page state: services, rules, limits, parcels and
   * the latest commit. This is what the read action returns.
   */
  getState() {
    return {
      version: this.version,
      services: App.copy(App.SERVICES),
      declarations: [...App.DECLARATIONS],
      rules: [...App.RULES],
      limits: App.copy(App.LIMITS),
      committed: this.latestCommit !== null,
      parcels: App.copy(this.parcels),
      latestCommit: this.latestCommit === null ? null : App.copy(this.latestCommit),
    };
  }

  /**
   * Count the parcels by status.
   */
  counts() {
    let queued = 0;
    let routed = 0;
    let held = 0;
    for (const parcel of this.parcels) {
      if (parcel.status === "queued") queued += 1;
      else if (parcel.status === "routed") routed += 1;
      else if (parcel.status === "held") held += 1;
    }
    return { total: this.parcels.length, queued: queued, routed: routed, held: held };
  }

  /**
   * Describe the batch in a short line.
   */
  summary() {
    const counted = this.counts();
    return {
      version: this.version,
      total: counted.total,
      queued: counted.queued,
      routed: counted.routed,
      held: counted.held,
      committed: this.latestCommit !== null,
    };
  }

  /**
   * Add one parcel to the visible batch. It starts queued; the guardrail assigns a
   * service or holds it when the batch is routed.
   */
  addParcel(args) {
    if (this.latestCommit !== null) {
      return App.refusal("This batch is committed. Start a new batch on the page before adding parcels.", "batch");
    }
    const recipient = String(args.recipient === undefined ? "" : args.recipient).trim();
    if (!recipient) {
      return App.refusal("Enter the recipient's name.", "recipient");
    }
    if (recipient.length > App.LIMITS.maxRecipientChars) {
      return App.refusal(`Keep the recipient's name to ${App.LIMITS.maxRecipientChars} characters or fewer.`, "recipient");
    }
    if (!App.DECLARATIONS.includes(args.declared)) {
      return App.refusal("Choose a declaration: chill, protect, standard or none.", "declared");
    }
    const weight = args.weightKg;
    if (typeof weight !== "number" || !Number.isFinite(weight) || weight <= 0 || weight > App.LIMITS.maxInputKg) {
      return App.refusal(`Give the weight in kilograms, more than 0 and at most ${App.LIMITS.maxInputKg}.`, "weightKg");
    }
    const parcel = {
      id: `P-${this.nextNumber}`,
      recipient: recipient,
      declared: args.declared,
      weightKg: weight,
      status: "queued",
      service: null,
      reason: null,
    };
    this.nextNumber += 1;
    this.parcels.push(parcel);
    this.version += 1;
    this.render();
    return { ok: true, parcel: App.copy(parcel), version: this.version };
  }

  /**
   * Remove one queued parcel from the batch, while it is still editable.
   */
  removeParcel(id) {
    if (this.latestCommit !== null) {
      return App.refusal("This batch is committed. Start a new batch on the page before removing parcels.", "batch");
    }
    const place = this.parcels.findIndex((parcel) => parcel.id === id);
    if (place < 0) {
      return App.refusal(`No parcel in this batch has the id "${id}".`, "id");
    }
    const removed = this.parcels.splice(place, 1)[0];
    this.version += 1;
    this.render();
    return { ok: true, removed: App.copy(removed), version: this.version };
  }

  /**
   * Run the guardrail: route parcels whose declaration is clear and under the limit,
   * hold the rest. Re-running is allowed while the batch is not committed.
   */
  routeBatch() {
    if (this.latestCommit !== null) {
      return App.refusal("This batch is committed. Start a new batch on the page before routing again.", "batch");
    }
    if (this.parcels.length === 0) {
      return App.refusal("There are no parcels in the batch to route.", "batch");
    }
    for (const parcel of this.parcels) {
      if (parcel.declared === "none") {
        parcel.status = "held";
        parcel.service = null;
        parcel.reason = "No handling declaration on the label.";
      } else if (parcel.weightKg > App.LIMITS.maxParcelKg) {
        parcel.status = "held";
        parcel.service = null;
        parcel.reason = `Over the ${App.LIMITS.maxParcelKg} kg handling limit.`;
      } else {
        parcel.status = "routed";
        parcel.service = parcel.declared;
        parcel.reason = null;
      }
    }
    this.version += 1;
    this.render();
    return { ok: true, version: this.version, summary: this.summary(), parcels: App.copy(this.parcels) };
  }

  /**
   * Describe what committing would record, as a plain read-only preview. This is the
   * read-only check the commit dialog calls too.
   */
  checkCommit(args) {
    const expectedVersion = args && args.expectedVersion;
    if (this.latestCommit !== null) {
      return App.refusal("This batch is already committed.", "batch");
    }
    if (this.parcels.length === 0) {
      return App.refusal("There are no parcels to commit.", "batch");
    }
    if (this.counts().queued > 0) {
      return App.refusal("Run the guardrail before committing the batch.", "batch");
    }
    if (!Number.isInteger(expectedVersion)) {
      return App.refusal("Give the batch version from the latest read.", "expectedVersion");
    }
    if (expectedVersion !== this.version) {
      return App.refusal("The batch changed since it was read. Read it again and check with the visitor.", "expectedVersion");
    }
    const counted = this.counts();
    return {
      ok: true,
      batch: {
        batchRef: `DL-${this.commitSeq + 1}`,
        version: this.version,
        total: counted.total,
        routed: counted.routed,
        held: counted.held,
        lines: this.parcels.map((parcel) => ({
          id: parcel.id,
          recipient: parcel.recipient,
          service: parcel.service,
          status: parcel.status,
          reason: parcel.reason,
        })),
      },
    };
  }

  /**
   * Commit the routed batch: record a receipt and lock the batch from the assistant.
   * This is the irreversible operation; the browser asks the visitor first when the
   * assistant calls it.
   */
  commitBatch(args) {
    const checked = this.checkCommit(args);
    if (!checked.ok) {
      return checked;
    }
    this.commitSeq += 1;
    const commit = App.copy(checked.batch);
    this.latestCommit = commit;
    this.version += 1;
    this.render();
    return { ok: true, commit: App.copy(commit), version: this.version };
  }

  /**
   * Start a fresh batch from the seed parcels, clearing any commit in this tab.
   */
  resetBatch() {
    this.parcels = App.seedParcels();
    this.nextNumber = 100 + this.parcels.length + 1;
    this.commitSeq = 0;
    this.latestCommit = null;
    this.version += 1;
    this.render();
    return { ok: true, version: this.version };
  }

  /**
   * Show a message in the page's status line.
   */
  message(text) {
    this.statusLine.textContent = text;
  }

  /**
   * Rebuild the rules, services, parcel rows, summary and buttons. It moves no focus.
   */
  render() {
    if (this.rulesList) {
      this.rulesList.replaceChildren();
      for (const rule of App.RULES) {
        this.rulesList.append(App.element("li", rule));
      }
    }
    if (this.servicesList) {
      this.servicesList.replaceChildren();
      for (const service of App.SERVICES) {
        const card = App.element("article", undefined, "service");
        card.append(App.element("h3", service.name), App.element("p", service.note));
        this.servicesList.append(card);
      }
    }
    if (this.rows) {
      this.rows.replaceChildren();
      for (const parcel of this.parcels) {
        const row = App.element("tr");
        const declared = parcel.declared === "none" ? "none" : parcel.declared;
        row.append(
          App.element("td", parcel.id),
          App.element("td", parcel.recipient),
          App.element("td", declared),
          App.element("td", `${parcel.weightKg} kg`),
          App.element("td", parcel.status, `status-${parcel.status}`),
          App.element("td", parcel.service === null ? "—" : parcel.service),
          App.element("td", parcel.reason === null ? "" : parcel.reason),
        );
        const remove = App.element("button", "Remove");
        remove.type = "button";
        remove.disabled = this.latestCommit !== null;
        remove.addEventListener("click", () => {
          const result = this.removeParcel(parcel.id);
          this.message(result.ok ? `Removed ${parcel.id}.` : result.reason);
        });
        const cell = App.element("td");
        cell.append(remove);
        row.append(cell);
        this.rows.append(row);
      }
    }
    const counted = this.counts();
    if (this.summaryLine) {
      this.summaryLine.textContent =
        `Batch v${this.version}: ${counted.total} parcels — ${counted.queued} queued, ${counted.routed} routed, ${counted.held} held.`;
    }
    if (this.receipt) {
      if (this.latestCommit === null) {
        this.receipt.hidden = true;
        this.receipt.textContent = "";
      } else {
        const commit = this.latestCommit;
        this.receipt.hidden = false;
        this.receipt.textContent =
          `Committed ${commit.batchRef}: ${commit.total} parcels — ${commit.routed} routed, ${commit.held} held. This batch cannot be changed by the assistant.`;
      }
    }
    if (this.routeButton) {
      this.routeButton.disabled = this.latestCommit !== null;
    }
    if (this.commitButton) {
      this.commitButton.disabled = this.latestCommit !== null || counted.queued > 0 || counted.total === 0;
    }
    if (this.resetButton) {
      this.resetButton.disabled = false;
    }
  }

  /**
   * Handle the page's own parcel form.
   */
  onSubmit(event) {
    event.preventDefault();
    const result = this.addParcel({
      recipient: this.recipientField.value,
      declared: this.declarationField.value,
      weightKg: Number(this.weightField.value),
    });
    if (!result.ok) {
      this.message(result.reason);
      const field = this.formField(result.field);
      if (field && typeof field.focus === "function") {
        field.focus();
      }
      return;
    }
    if (this.form && typeof this.form.reset === "function") {
      this.form.reset();
    }
    this.message(`Added ${result.parcel.id} for ${result.parcel.recipient}.`);
  }

  /**
   * Find the form field a refusal is about.
   */
  formField(field) {
    if (field === "recipient") return this.recipientField;
    if (field === "declared") return this.declarationField;
    if (field === "weightKg") return this.weightField;
    return null;
  }

  /**
   * Handle the page's Run guardrail button.
   */
  onRoute() {
    const result = this.routeBatch();
    if (!result.ok) {
      this.message(result.reason);
      return;
    }
    this.message(`Guardrail ran: ${result.summary.routed} routed, ${result.summary.held} held.`);
  }

  /**
   * Handle the page's Commit batch button, using the batch version the visitor sees.
   */
  onCommit() {
    const result = this.commitBatch({ expectedVersion: this.version });
    if (!result.ok) {
      this.message(result.reason);
      return;
    }
    this.message(`Committed ${result.commit.batchRef}.`);
  }

  /**
   * Handle the page's New batch button.
   */
  onReset() {
    const result = this.resetBatch();
    this.message(`Started a fresh batch (v${result.version}).`);
  }

  /**
   * Connect the page's own buttons and form.
   */
  start() {
    this.rulesList.replaceChildren();
    for (const rule of App.RULES) {
      this.rulesList.append(App.element("li", rule));
    }
    this.servicesList.replaceChildren();
    for (const service of App.SERVICES) {
      const card = App.element("article", undefined, "service");
      card.append(App.element("h3", service.name), App.element("p", service.note));
      this.servicesList.append(card);
    }
    this.render();
    this.form.addEventListener("submit", this.onSubmit.bind(this));
    this.routeButton.addEventListener("click", this.onRoute.bind(this));
    this.commitButton.addEventListener("click", this.onCommit.bind(this));
    this.resetButton.addEventListener("click", this.onReset.bind(this));
  }
}

// Start only on the site's page. Tests import this module without calling start().
if (typeof document !== "undefined" && document.getElementById("parcel-rows")) {
  App.page = new App();
  App.page.start();
}

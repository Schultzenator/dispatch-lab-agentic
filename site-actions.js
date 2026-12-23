// Registers Dispatch Lab's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
//
// Each action wraps a method of the running page (App.page). The business rules live in
// script.js, so the page's own buttons and the assistant share one set of rules.
import { App } from "./script.js";

/**
 * Describes Dispatch Lab's operations as actions the agents can call.
 */
class SiteActions {
  /**
   * Register every site action with the runtime.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.addParcelAction());
    actions.register(SiteActions.removeParcelAction());
    actions.register(SiteActions.routeBatchAction());
    actions.register(SiteActions.commitBatchAction());
  }

  /**
   * Read the batch: services, rules, limits, every parcel and the latest commit.
   */
  static readStateAction() {
    return {
      name: "get_dispatch_state",
      description: "Read the current Dispatch Lab batch: the handling services, the guardrail rules and limits, every parcel with its status, and the latest committed batch. Call it before answering anything about the batch, and again in every turn that needs a current version.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: SiteActions.readState,
    };
  }

  /**
   * Return a fresh copy of the page state.
   */
  static readState() {
    return App.page.getState();
  }

  /**
   * Add a parcel to the visible batch.
   */
  static addParcelAction() {
    return {
      name: "add_parcel",
      description: "Call it only when the visitor asks to add a parcel, with the recipient's name, the label's handling declaration and the weight in kilograms. The parcel starts queued; it is routed only when website_route_batch runs. The site refuses a committed batch, an empty or too-long name, an unknown declaration, or a weight outside the limits. Returns the new parcel and the batch version.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["recipient", "declared", "weightKg"],
        properties: {
          recipient: {
            type: "string",
            maxLength: App.LIMITS.maxRecipientChars,
            description: "The recipient's name as the visitor gave it.",
          },
          declared: {
            type: "string",
            enum: App.DECLARATIONS,
            description: "The handling declaration on the parcel's label. Use none when the label has no declaration.",
          },
          weightKg: {
            type: "number",
            minimum: 0.1,
            maximum: App.LIMITS.maxInputKg,
            description: "The parcel weight in kilograms.",
          },
        },
      },
      execute: SiteActions.addParcel,
    };
  }

  /**
   * Add the parcel through the page's own operation.
   */
  static addParcel(args) {
    return App.page.addParcel(args);
  }

  /**
   * Remove a queued parcel from the visible batch.
   */
  static removeParcelAction() {
    return {
      name: "remove_parcel",
      description: "Call it only when the visitor asks to remove a parcel, with an id from website_get_dispatch_state. It removes the parcel and returns it with the new batch version. The site refuses an unknown id or a committed batch. It does not route or commit anything.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id"],
        properties: {
          id: {
            type: "string",
            description: "The parcel id from website_get_dispatch_state, such as P-104.",
          },
        },
      },
      execute: SiteActions.removeParcel,
    };
  }

  /**
   * Remove the parcel through the page's own operation.
   */
  static removeParcel(args) {
    return App.page.removeParcel(args.id);
  }

  /**
   * Run the guardrail over the batch.
   */
  static routeBatchAction() {
    return {
      name: "route_batch",
      description: "Call it only when the visitor asks to run the guardrail on the batch. It routes parcels with a chill, protect or standard declaration and weight at most 25 kg, and holds parcels with declaration none or over the limit. It changes parcel statuses; call website_get_dispatch_state again before reporting counts. The site refuses a committed or empty batch. It does not commit the batch.",
      effect: "write",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: SiteActions.routeBatch,
    };
  }

  /**
   * Run the guardrail through the page's own operation.
   */
  static routeBatch() {
    return App.page.routeBatch();
  }

  /**
   * Commit the routed batch. Irreversible: the browser asks the visitor to confirm.
   */
  static commitBatchAction() {
    return {
      name: "commit_batch",
      description: "Commit the routed batch and record its receipt. Call it only when the visitor asks to commit, and only after website_route_batch and a fresh website_get_dispatch_state in the same turn: it needs the current batch version and every parcel must be routed or held. The browser asks the visitor to confirm. The site refuses a stale expectedVersion, a queued or missing parcel, or an already committed batch. After a commit the assistant cannot change the batch; starting a new batch is done on the page.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["expectedVersion"],
        properties: {
          expectedVersion: {
            type: "integer",
            minimum: 0,
            description: "The latest batch version from website_get_dispatch_state in this turn, after the last change.",
          },
        },
      },
      execute: SiteActions.commitBatch,
    };
  }

  /**
   * Commit the batch through the page's own operation.
   */
  static commitBatch(args) {
    return App.page.commitBatch(args);
  }
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;

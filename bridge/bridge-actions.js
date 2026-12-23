// The read actions this site shares with other agent sites, through its action bridge.
// bridge/agent-manifest.json loads this module in the bridge frame, which has no page.
// It returns the published, fresh-batch demo state: the services, rules and seed parcels.
import { App } from "../script.js";

/**
 * Shares Dispatch Lab's fresh demo batch with other agent sites.
 *
 * The bridge frame has no page, so this returns the published seed state, not what a
 * visitor changed on the site's own page. Only public demo facts are shared.
 */
class BridgeActions {
  /**
   * Every site on the web may read this public demo state.
   */
  static EVERY_SITE = ["*"];

  /**
   * Register the shared read with the bridge's registry.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(BridgeActions.readStateAction());
  }

  /**
   * Describe the shared read of the fresh demo batch, with the same name as the page's
   * own read action so the network's instructions fit both.
   *
   * :return: The action definition.
   */
  static readStateAction() {
    return {
      name: "get_dispatch_state",
      description: "Read the published Dispatch Lab demo batch: the handling services, the guardrail rules and limits, and the seed parcels with their starting statuses. This is the site's fresh public demo state, not a change a visitor made on its page. Changes nothing. Call it before answering about the demo batch, its rules or its services.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: BridgeActions.readState,
    };
  }

  /**
   * Return the published fresh demo state.
   */
  static readState() {
    return App.freshState();
  }
}

// The bridge calls the module's registerActions export.
export const registerActions = BridgeActions.registerActions;

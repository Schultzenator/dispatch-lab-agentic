// Guardrail vs naive routing on the published demo batch. Deterministic, no LLM.
// Run: node benchmark.mjs
const SERVICES = ["chill", "protect", "standard"];
const DECLARATIONS = ["chill", "protect", "standard", "none"];
const MAX_KG = 25;

// Seed batch from script.js, plus a deterministic 100-parcel sample.
const seed = [
  ["Anna Kowalska", "chill", 4.2], ["Marek Nowak", "protect", 11.5],
  ["Ewa Wiśniewska", "standard", 2.8], ["Jan Kowalczyk", "none", 3.1],
  ["Zofia Lewandowska", "chill", 1.7], ["Piotr Zieliński", "standard", 28.0],
];
const sample = [...seed];
let s = 1234567;
const rnd = () => (s = (1103515245 * s + 12345) % 2147483648) / 2147483648;
for (let i = seed.length; i < 100; i += 1) {
  const declared = DECLARATIONS[Math.floor(rnd() * DECLARATIONS.length)];
  const weight = Math.round((0.2 + rnd() * 30) * 10) / 10;
  sample.push([`Synthetic ${i + 1}`, declared, weight]);
}

function guardrail([, declared, weight]) {
  if (declared === "none") return { status: "held", service: null, reason: "no declaration" };
  if (weight > MAX_KG) return { status: "held", service: null, reason: "over limit" };
  return { status: "routed", service: declared, reason: null };
}
// The baseline the guardrail replaces: assume standard handling when nothing is declared.
function naive([, declared, weight]) {
  if (weight > MAX_KG) return { status: "held", service: null, reason: "over limit" };
  return { status: "routed", service: declared === "none" ? "standard" : declared, reason: null };
}

function evaluate(rule, parcels) {
  let routed = 0, held = 0, wrongService = 0, undeclaredRouted = 0;
  for (const parcel of parcels) {
    const out = rule(parcel);
    if (out.status === "routed") {
      routed += 1;
      if (parcel[1] === "none") undeclaredRouted += 1;
      if (out.service !== parcel[1]) wrongService += 1;
    } else held += 1;
  }
  return { total: parcels.length, routed, held, wrongService, undeclaredRouted };
}

const results = {
  sampleSize: sample.length,
  maxKg: MAX_KG,
  seed: { guardrail: evaluate(guardrail, seed), naive: evaluate(naive, seed) },
  synthetic100: { guardrail: evaluate(guardrail, sample), naive: evaluate(naive, sample) },
};
console.log(JSON.stringify(results, null, 2));

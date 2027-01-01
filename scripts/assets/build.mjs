import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { resolve, join } from "node:path";
import { readdir, access, readFile } from "node:fs/promises";
import { batches } from "./config.mjs";
import { processLote01 } from "./process.mjs";
import { processLote02 } from "./lote-02.mjs";
import { publish, writeMetrics } from "./publish.mjs";
import { contacts } from "./contacts.mjs";
import { contactsLote02 } from "./contacts-lote-02.mjs";
import { report } from "./report.mjs";
import { reportLote02 } from "./report-lote-02.mjs";

// How each batch is processed, shown and reported, and how its manifest names
// the outputs it asks for.
const STEPS = {
  "lote-01": {
    process: processLote01,
    contacts,
    report,
    // one table row per output, with its group
    manifestIds: (manifest) =>
      [...manifest.matchAll(/^\| `([^`]+)` \| (?:palco|ferragens|molas|materiais|efeitos|entrada) \|/gm)]
        .map((match) => match[1])
        .sort(),
  },
  "lote-02": {
    process: processLote02,
    contacts: contactsLote02,
    report: reportLote02,
    // the IDs are named in tables and in lists: every source must be in one
    manifestIds: (manifest, batch) => batch.sourceIds.filter((id) => manifest.includes(`\`${id}\``)),
  },
};

const root = fileURLToPath(new URL("../../", import.meta.url));
const { values } = parseArgs({ options: { "out-dir": { type: "string" } } });
const destination = values["out-dir"] ? resolve(values["out-dir"]) : root;

// Refuse to silently omit a newly added batch or an unconfigured master.
for (const entry of await readdir(join(root, "art/source"), { withFileTypes: true })) {
  if (!entry.isDirectory() || !entry.name.startsWith("lote-")) continue;
  await access(join(root, "art/source", entry.name, "asset-manifest.md"));
  if (!batches.some((batch) => batch.id === entry.name))
    throw new Error(`Configure the new batch before building: ${entry.name}`);
}
for (const batch of batches) {
  const files = (await readdir(join(root, "art/source", batch.id)))
    .filter((name) => name.endsWith(".png"))
    .map((name) => name.slice(0, -4))
    .sort();
  if (JSON.stringify(files) !== JSON.stringify(batch.sourceIds))
    throw new Error(`${batch.id}: PNG inventory differs from config.mjs`);
  const manifest = await readFile(join(root, "art/source", batch.id, "asset-manifest.md"), "utf8");
  const ids = STEPS[batch.id].manifestIds(manifest, batch);
  if (JSON.stringify(ids) !== JSON.stringify(batch.sourceIds))
    throw new Error(`${batch.id}: manifest IDs differ from config.mjs`);
}
const ids = batches.flatMap((batch) => batch.outputs.map((output) => output.id));
if (new Set(ids).size !== ids.length) throw new Error("Two batches publish the same ID");

const prepared = [];
for (const batch of batches) {
  prepared.push({ batch, items: await STEPS[batch.id].process(root, batch) });
}
await publish(
  prepared.flatMap((entry) => entry.items),
  destination,
);
for (const { batch, items } of prepared) {
  const metrics = await writeMetrics(batch, items, destination);
  const sheets = await STEPS[batch.id].contacts(items, destination, batch);
  await STEPS[batch.id].report(metrics, sheets, destination, items);
}
console.log(`Processed ${ids.length} outputs in ${batches.length} batches.`);

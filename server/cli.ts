import { importDump, importLatestDump } from "./importer.js";
const arg=process.argv[2];
try {
  const result=arg ? await importDump(arg) : await importLatestDump();
  process.stdout.write(JSON.stringify(result,null,2)+"\n");
} catch(error) {
  process.stderr.write((error instanceof Error?error.message:String(error))+"\n");
  process.exitCode=1;
}

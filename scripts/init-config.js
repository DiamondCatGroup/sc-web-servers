import { writeJson, readJson } from "../src/utils/fs.js";

async function InitConfig() {
    await writeJson("config.json", await readJson("example.config.json"))
}

InitConfig()
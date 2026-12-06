import { writeJson, readJson } from "../src/utils/fs.js";
import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

async function InitConfig() {
    await writeJson("config.json", await readJson("example.config.json"));
    const rl = readline.createInterface({ input, output });

    const password = await rl.question('password: ');

    let cnf = await readJson("config.json");
    cnf.serverPass = password;
    await writeJson("config.json", await readJson("config.json"));

    rl.close();
}

InitConfig()
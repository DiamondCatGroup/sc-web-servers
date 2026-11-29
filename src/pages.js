import conf from "./config.json" with { type: "json" } 
import crypto from "node:crypto"

const htmlDef = {
    "/": `
    <html>
        <head>
            <title>SosirsCraft Server | Homepage</title>
        </head>
        <body>
            <h1>SosirsCraft Server</h1>
            <p>Useful links:</p>
            <ul>
                <li><a href="https://github.com/DiamondCatGroup/sc-web-servers/">Source code</a></li>
                <li><a href="https://github.com/DiamondCatGroup/sc-web-servers/blob/main/README.md">Documentation</a></li>
                <li><a href="https://github.com/DiamondCatGroup/sc-web-servers/issues">Bugs</a></li>
                <li><a href="/console/">Console</a></li>
            </ul>
        </body>
    </html>
    `,
    "/console/": `
    <html>
        <head>
            <title>SosirsCraft Server | Console</title>
            <style>
                .text {
                    color: white
                }

                .green {
                    color: green
                }

                .blue {
                    color: blue
                }

                .error {
                    color: red
                }

                .warn {
                    color: orange
                }
            </style>
        </head>
        <body>
            <h1>SosirsCraft Server Console</h1>
            <div id="consoleUI" style="background-color:black"></div>
            <p style="background-color:black"><span class="blue">${process.cwd().replaceAll("\\", "/")}</span><span class="green">$</span><input id="consoleInput"><span id="consoleSend" class="text">Send</span></p>
            <script>
                document.getElementById("consoleSend").onclick = async () => {
                    const ui = document.getElementById("consoleUI")
                    const input = document.getElementById("consoleInput")
                    ui.innerHTML += \`<span class="blue">${process.cwd().replaceAll("\\", "/")}</span><span class="green">$</span> <span class="text">$\{input.value\}</span><br>\`
                    try {
                        const fet = await fetch("/console/", {
                            method: "POST",
                            body: JSON.stringify({ command: input.value }),
                            headers: {
                                'Content-Type': 'application/json'
                            }
                        })
                        const req = await fet.json()
                        switch (req.type) {
                            case "error":
                                ui.innerHTML += \`<span class="error">$\{req.text\}</span><br>\`
                                break
                            case "warn":
                                ui.innerHTML += \`<span class="warn">$\{req.text\}</span><br>\`
                                break
                            case "blueText":
                                ui.innerHTML += \`<span class="blue">$\{req.text\}</span><br>\`
                                break
                            case "success":
                                ui.innerHTML += \`<span class="green">$\{req.text\}</span><br>\`
                                break
                            case "alert":
                                alert(req.text)
                                break
                            default:
                                ui.innerHTML += \`<span class="text">$\{req.text\}</span><br>\`
                        }
                    } catch (error) {
                        ui.innerHTML += \`<span class="error">Error: $\{error.message\}</span>\`
                    }
                }
            </script>
        </body>
    </html>
    `,
    "/admin-panel/": `
    <html>
        <head>
            <title>Admin panel</title>
        </head>
        <script>
            const url = new URL(window.location)
            const sp = url.searchParams
            const user = sp.get("user")
            const ifPassword = ${conf.serverPass ? true : false}
            const passwordHash = ${crypto.createHash('sha256').update(conf.serverPass).digest('hex')}
            const checkPass = async (pass) => {
                async sha256(text) {
                    text = text.text
                    const val = new TextEncoder().encode(text)
                    const hashBuffer = await crypto.subtle.digest('SHA-256', val)
                    const arr = new Uint8Array(hashBuffer)
                    return arr.reduce((a, b) => a + b.toString(16).padStart(2, '0'), '')
                }
                const hashPass = sha256(pass)
                return hashPass === passwordHash
            }
        </script>
        <body>
            <h1>In dev</h1>
        </body>
    </html>
    `
}

export default htmlDef
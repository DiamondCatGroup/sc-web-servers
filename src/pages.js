import conf from "../config.json" with { type: "json" } 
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
                <li><a href="/admin-panel/">Admin panel</a></li>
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
            Password: <input id="pass"><br>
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
                            body: JSON.stringify({ command: input.value, password: document.getElementById("pass").value }),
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
        <body>
            <div id="ui">
                <h1>Admin panel</h1>
                <h2><span id="user">user</span>@${conf.title}</h2>
                <input id="pass"><button onclick="login()">login</button>
            </div>
        </body>
        <script>
            const url = new URL(window.location)
            const sp = url.searchParams
            const user = sp.get("user")
            document.getElementById("user").textContent = user
            const checkPass = async (pass) => {
                const req = await fetch("/admin-panel/login/", {
                    method: "POST",
                    body: JSON.stringify({ password: pass }),
                    headers: {
                        'Content-Type': 'application/json'
                    }
                })
                const req2 = await req.text()
                return req2
            }
            const login = async () => {
                window.pass = document.getElementById("pass").value
                const isOkPass = await checkPass(pass)
                if (Boolean(isOkPass)) {
                    document.getElementById("ui").innerHTML = \`
                        <h1>Admin panel</h1>
                        <h2>$\{user\}@${conf.title}</h2>
                    \`
                } else {
                    alert("Wrong password!")
                }
            }
        </script>
    </html>
    `
}

export default htmlDef

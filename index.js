import { app } from "./app.cjs";
import defaultWorld from "./world.json" with { type: "json" } 
import conf from "./config.json" with { type: "json" } 
import htmlDef from "./src/pages.js";
import crypto from "node:crypto"

const { env } = conf
const version = 2.0
let info = {
    world: defaultWorld,
    inventory: {},
    pos: {},
    
    metadataSRV: {
        userLimit: conf.userLimit|| 20,
        title: conf.title || "Name is missing",
        description: conf.description|| "Desc missing",
        serverVersion: version,
        currentUsers: 0,
        admins: ["User123"],
        banned: [],
        clientipban: [],
        whitelist: [],
        chatmuted: [],
        whitelistRequired: false
    }
}

const securityCheck = (req, res, next) => {
    if (!conf) return res.status(500).json({ ok: false, error: "config.json missing" })
    if (!conf.bannedIps) return res.status(500).json({ ok: false, error: "bannedIps missing from config.json" })
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress
    if (conf.bannedIps.includes(ip)) {
        return res.status(403).json({ ok: false, error: "banned ip" })
    }
    return next()
}

const securityCheckWs = (ws, req) => {
    const sEnd = (t) => {
        ws.send((typeof t === "object") ? JSON.stringify(t) : t)
    }
    if (!conf) return sEnd({ ok: false, error: "config.json missing" })
    if (!conf.bannedIps) return sEnd({ ok: false, error: "bannedIps missing from config.json" })
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress
    if (conf.bannedIps.includes(ip)) {
        return sEnd({ ok: false, error: "banned ip" })
    }
}

app.use(function (req, res, next) {
    console.log('middleware')
    return next()
})

app.get('/', securityCheck, (req, res) => {
    return res.status(200).send(htmlDef["/"])
})

app.get('/console/', securityCheck, (req, res) => {
    return res.status(200).send(htmlDef["/console/"])
})

app.get('/admin-panel/', securityCheck, (req, res) => {
    if (!req.query["user"]) { return res.status(400).json({ ok: false, statuscode: 400, error: "user parameter missing" }) }
    if (info.metadataSRV.banned.includes(req.query["user"])) { return res.status(403).json({ ok: false, statuscode: 403, error: "Banned user" }) }
    if (!info.metadataSRV.admins.includes(req.query["user"])) { return res.status(403).json({ ok: false, statuscode: 403, error: "User not a admin" }) }
    return res.status(200).send(htmlDef["/admin-panel/"])
})

app.get(['/metainfo', '/metadata'], securityCheck, (req, res) => {
    return res.status(200).json(info.metadataSRV)
})

app.post('/admin-panel/login/', securityCheck, (req, res) => {
    if (!req.body) return res.status(400).send(false)
    if (!req.body.password) return res.status(400).send(false)
    return res.status(200).send(crypto.createHash('sha256').update(conf.serverPass).digest('hex') === crypto.createHash('sha256').update(req.body.password).digest('hex'))
})

app.post('/console/', securityCheck, (req, res) => {
    const cmd = req.body.command
    const pass = req.body.password
    if (!cmd) return res.status(400).json({ type: "error", text: "command not specified" })
    if (!pass) return res.status(400).json({ type: "error", text: "password not specified" })
    if (crypto.createHash('sha256').update(conf.serverPass).digest('hex') !== crypto.createHash('sha256').update(pass).digest('hex')) return res.status(400).json({ type: "error", text: "invalid password" })
    if (cmd === "help") {
        return res.status(200).json({ type: "log", text: "SC Web Server Console (version 1.1)<br>server.metadata - get metadata<br>server.version - get version" })
    } else if (cmd === "server.metadata") {
        return res.status(200).json({ type: "log", text: JSON.stringify(info.metadataSRV) })
    }else if (cmd === "server.version") {
        return res.status(200).json({ type: "log", text: version })
    }
})

app.ws('/ws', function(ws, req) {
    console.log('socket')
    securityCheckWs(ws, req)
    ws.on('message', function(msg) {
        try {
            if (msg === "ping") {
                ws.send("pong")
            } else if (JSON.parse(msg).type === "world-get") {
                ws.send(JSON.stringify(info.world.blocks))
            } else if (JSON.parse(msg).type === "world-set") {
                info.world.blocks = JSON.parse(msg).world
            } else if (JSON.parse(msg).type === "metadata-get") {
                ws.send(JSON.stringify(info.metadataSRV))
            } else if (JSON.parse(msg).type === "admin-add") {
                if (!info.metadataSRV.admins.includes(JSON.parse(msg).user)) info.metadataSRV.admins.push(JSON.parse(msg).user)
                else throw new Error("User is already an admin")
            } else if (JSON.parse(msg).type === "admin-delete") {
                if (info.metadataSRV.admins.includes(JSON.parse(msg).user)) info.metadataSRV.admins.splice(info.metadataSRV.admins.indexOf(JSON.parse(msg).user), 1)
                else throw new Error("User is not an admin")
            } else if (JSON.parse(msg).type === "user-ban") {
                if (!info.metadataSRV.banned.includes(JSON.parse(msg).user)) info.metadataSRV.banned.push(JSON.parse(msg).user)
                else throw new Error("User is already banned")
            } else if (JSON.parse(msg).type === "user-unban") {
                if (info.metadataSRV.banned.includes(JSON.parse(msg).user)) info.metadataSRV.banned.splice(info.metadataSRV.banned.indexOf(JSON.parse(msg).user), 1)
                else throw new Error("User is not banned")
            } else if (JSON.parse(msg).type === "kick") {
                if (!info.metadataSRV.banned.includes(JSON.parse(msg).user)) info.metadataSRV.banned.push(JSON.parse(msg).user)
                else if (info.metadataSRV.banned.includes(JSON.parse(msg).user)) info.metadataSRV.banned.splice(info.metadataSRV.banned.indexOf(JSON.parse(msg).user), 1)    
            } else if (JSON.parse(msg).type === "set-inventory") {
                info.inventory[JSON.parse(msg).user] = JSON.parse(msg).inventory
            } else if (JSON.parse(msg).type === "get-inventory") {
                ws.send(info.inventory[JSON.parse(msg).user])
            } else if (JSON.parse(msg).type === "set-pos") {
                info.pos[JSON.parse(msg).user] = JSON.parse(msg).pos
            } else if (JSON.parse(msg).type === "get-pos") {
                ws.send(info.pos[JSON.parse(msg).user])
            }
        } catch (e) {
            console.error(`Error: ${e.message}`)
            ws.send(`Error: ${e.message}`)
        }
    })
})

app.listen(env.PORT || 3000);

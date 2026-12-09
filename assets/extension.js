class ScWebServers {
    constructor () {
        this.server = undefined
        this.lastmsg = undefined
        this.newMsgs = false
    }

    getInfo() {
        return {
            id: 'scwebserver',
            name: 'SC Web Server Api [1.1]',
            color: '#7b4700',
            blocks: [
                {
                    opcode: "_connect",
                    blockType: Scratch.BlockType.COMMAND,
                    text: "connect to server [URL]",
                    arguments: {
                        URL: {
                            type: Scratch.ArgumentType.STRING,
                            defaultValue: "ws://localhost:3000/ws"
                        }
                    }
                },
                {
                    opcode: "onMessage",
                    blockType: Scratch.BlockType.COMMAND,
                    text: "receive message",
                },
                {
                    opcode: "ping",
                    blockType: Scratch.BlockType.COMMAND,
                    text: "server ping"
                },
                {
                    opcode: "latestMessage",
                    blockType: Scratch.BlockType.REPORTER,
                    text: "get latest message"
                },
                {
                    opcode: "isNewMessages",
                    blockType: Scratch.BlockType.BOOLEAN,
                    text: "new messages received?"
                },
                {
                    opcode: "readMsg",
                    blockType: Scratch.BlockType.COMMAND,
                    text: "read message"
                },
                {
                    opcode: "getWorld",
                    blockType: Scratch.BlockType.COMMAND,
                    text: "get world"
                },
                {
                    opcode: "setWorld",
                    blockType: Scratch.BlockType.COMMAND,
                    text: "set world [WORLD]",
                    arguments: {
                        WORLD: {
                            type: Scratch.ArgumentType.STRING,
                            defaultValue: []
                        }
                    }
                },
                {
                    opcode: "servermetadata",
                    blockType: Scratch.BlockType.COMMAND,
                    text: "get server metadata"
                },
                {
                    opcode: "disconnect",
                    blockType: Scratch.BlockType.COMMAND,
                    text: "disconnect"
                },
                {
                    opcode: "userAct",
                    blockType: Scratch.BlockType.COMMAND,
                    text: "perform [ACTION] [USER]",
                    arguments: {
                        USER: {
                            type: Scratch.ArgumentType.STRING,
                            defaultValue: "User123"
                        },
                        ACTION: {
                            type: Scratch.ArgumentType.STRING,
                            menu: "USER_ACT"
                        }
                    }
                },
                {
                    opcode: "userSetInventoryPos",
                    blockType: Scratch.BlockType.COMMAND,
                    text: "set [ACTION] of [USER] to [DATA]",
                    arguments: {
                        USER: {
                            type: Scratch.ArgumentType.STRING,
                            defaultValue: "User123"
                        },
                        ACTION: {
                            type: Scratch.ArgumentType.STRING,
                            menu: "USER_SET_ACT"
                        },
                        DATA: {
                            type: Scratch.ArgumentType.STRING,
                            defaultValue: ""
                        },
                    }
                },
                {
                    opcode: "userGetInventoryPos",
                    blockType: Scratch.BlockType.COMMAND,
                    text: "get [ACTION] of [USER]",
                    arguments: {
                        USER: {
                            type: Scratch.ArgumentType.STRING,
                            defaultValue: "User123"
                        },
                        ACTION: {
                            type: Scratch.ArgumentType.STRING,
                            menu: "USER_SET_ACT"
                        }
                    }
                },
                {
                    opcode: "getInfoOfServer",
                    blockType: Scratch.BlockType.REPORTER,
                    text: "info of server [URL]",
                    arguments: {
                        URL: {
                            type: Scratch.ArgumentType.STRING,
                            defaultValue: "http://localhost:3000/"
                        }
                    }
                }
            ],
            menus: {
                USER_ACT: {
                    acceptReporters: true,
                    items: [
                        'ban',
                        'unban',
                        'kick',
                        'admin',
                        'unadmin',
                        'mute',
                        'unmute',
                        'whitelist',
                        'unwhitelist',
                    ]},
                IP_ACT: {
                    acceptReporters: true,
                    items: [
                        'ban',
                        'unban',
                    ]
                },
                USER_SET_ACT: {
                    acceptReporters: true,
                    items: [
                        'inventory',
                        'pos',
                        'prefixes',
                        'current prefix'
                    ]
                }
            }
        };
    }

    _connect (args) {
        this.server = new WebSocket(
            args.URL,
            "protocolOne",
        )
    }

    onMessage () {
        this.server.onmessage = (event) => {
            this.lastmsg = event.data
            this.newMsgs = true
        }
    }

    ping () {
        this.server.send("ping")
    }

    latestMessage () {
        return this.lastmsg
    }

    readMsg () {
        this.newMsgs = false
    }

    isNewMessages () {
        return this.newMsgs
    }

    getWorld () {
        this.server.send(JSON.stringify({ type: "world-get" }))
    }

    setWorld (args) {
        this.server.send(JSON.stringify({ type: "world-set", world: args.WORLD }))
    }

    servermetadata () {
        this.server.send(JSON.stringify({ type: "metadata-get" }))
    }

    adminAct (args) {
        switch (args.ACTION) {
            case "add":
                this.server.send(JSON.stringify({ type: "admin-add", user: args.ADMIN }))
                break
            case "delete":
                this.server.send(JSON.stringify({ type: "admin-delete", user: args.ADMIN }))
        }
    }
    
    disconnect () {
        this.server.close()
    }

    userAct (args) {
        switch (args.ACTION) {
            case "ban":
                this.server.send(JSON.stringify({ type: "user-ban", user: args.USER }))
                break
            case "unban":
                this.server.send(JSON.stringify({ type: "user-unban", user: args.USER }))
                break
            case "admin":
                this.server.send(JSON.stringify({ type: "admin-add", user: args.USER }))
                break
            case "unadmin":
                this.server.send(JSON.stringify({ type: "admin-delete", user: args.USER }))
                break
            case "kick":
                this.server.send(JSON.stringify({ type: "kick", user: args.USER }))
                break
        }
    }

    userSetInventoryPos (args) {
        switch (args.ACTION) {
            case "inventory":
                this.server.send(JSON.stringify({ type: "set-inventory", user: args.USER, inventory: args.data }))
                break
            case "pos":
                this.server.send(JSON.stringify({ type: "set-pos", user: args.USER, pos: args.data }))
                break
        }
    }

    userGetInventoryPos (args) {
        switch (args.ACTION) {
            case "inventory":
                this.server.send(JSON.stringify({ type: "get-inventory", user: args.USER, inventory: args.data }))
                break
            case "pos":
                this.server.send(JSON.stringify({ type: "get-pos", user: args.USER, pos: args.data }))
                break
        }
    }

    async getInfoOfServer (args) {
        const req = await (await fetch(`${args.URL}metainfo`)).json()
        return req
    }
}

Scratch.extensions.register(new ScWebServers())

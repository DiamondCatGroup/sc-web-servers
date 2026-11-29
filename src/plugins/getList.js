import fs from "../utils/fs.js"

const getList = async () => {
    const path = "./assets/plugins.json"
    const content = await fs.readJson(path)
    return content
}

export default getList
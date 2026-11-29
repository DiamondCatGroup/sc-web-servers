import dataPlug from "./data.js"
import getList from "./getList.js"
import loadPlug from "./load.js"
import PlugObj from "./use.js"

const plugins = {
    getList,
    load: loadPlug,
    getObj: PlugObj,
    data: dataPlug,
    init: async (obj, info, dat = {}) => {
        const pl = await loadPlug(obj.path)
        const data = dataPlug(dat, obj, info)
        const plug = PlugObj(pl, data)
        return plug
    }
}

export default plugins
import conf from "../../config.json" with { type: "JSON" }

const dataPlug = (data, plug, info) => {
    return {
        ...data,
        my: plug,
        info,
        config: conf
    }
}

export default dataPlug
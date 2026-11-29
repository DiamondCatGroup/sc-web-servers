const loadPlug = async (path) => {
    const plugin = await import(path)
    return plugin
}

export default loadPlug
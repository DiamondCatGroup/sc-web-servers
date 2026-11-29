const PlugObj = (plugclass, data) => {
    const plugin = new plugclass(data)
    return plugin
}

export default PlugObj
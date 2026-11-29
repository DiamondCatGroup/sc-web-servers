import fsPromises from "fs/promises";

const read = async (filePath) => {
	const content = await fsPromises.readFile(filePath, "utf8");
	return content;
};

const write = async (filePath, data) =>
	fsPromises.writeFile(filePath, data, "utf8");

const readJson = async (filePath) => {
	const content = await fsPromises.readFile(filePath, "utf8");
	return JSON.parse(content);
};

const writeJson = async (filePath, data) =>
	fsPromises.writeFile(filePath, JSON.stringify(data), "utf8");

const fs = {
    read,
    write,
    readJson,
    writeJson
}

export {
    read,
    write,
    readJson,
    writeJson,
    fs as default
}
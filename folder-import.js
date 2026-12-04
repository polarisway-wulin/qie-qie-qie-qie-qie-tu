async function collectFolderImages(directory, isImageFile, files, prefix = "") {
  const path = `${prefix}${directory.name}/`;
  for await (const entry of directory.values()) {
    if (entry.kind === "directory") {
      await collectFolderImages(entry, isImageFile, files, path);
    } else if (entry.kind === "file") {
      const file = await entry.getFile();
      if (isImageFile(file)) {
        Object.defineProperty(file, "relativePath", { value: path + file.name });
        files.push(file);
      }
    }
  }
}

function bindFolderImport(button, input, isImageFile, loadFiles) {
  function importImages(files) {
    if (!files.length) {
      alert("这个文件夹里没有可导入的图片。");
      return;
    }
    return loadFiles(files);
  }

  button.addEventListener("click", async (event) => {
    event.stopPropagation();
    if (typeof window.showDirectoryPicker !== "function") {
      input.click();
      return;
    }

    button.disabled = true;
    try {
      const directory = await window.showDirectoryPicker({ mode: "read", id: "slicer-import" });
      const files = [];
      await collectFolderImages(directory, isImageFile, files);
      files.sort((a, b) => a.relativePath.localeCompare(b.relativePath, undefined, { numeric: true }));
      await importImages(files);
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error(error);
        alert("文件夹读取失败，请重新选择或把文件夹拖入导入区。");
      }
    } finally {
      button.disabled = false;
    }
  });

  input.addEventListener("change", () => {
    const files = Array.from(input.files).filter(isImageFile);
    input.value = "";
    importImages(files);
  });
}

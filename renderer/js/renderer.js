const form = document.querySelector("#img-form");
const img = document.querySelector("#img");
const outputPath = document.querySelector("#output-path");
const filename = document.querySelector("#filename");
const heightInput = document.querySelector("#height");
const widthInput = document.querySelector("#width");

img.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!isFileImage(file)) {
    alertError("Please select an image file");
    return;
  }

  const image = new Image();
  image.src = URL.createObjectURL(file);
  image.onload = function () {
    widthInput.value = this.width;
    heightInput.value = this.height;
  };

  form.style.display = "block";
  filename.value = file.name;
  outputPath.innerText = path.join(os.homedir(), "imageresizer");
});

function isFileImage(file) {
  const acceptedImageTypes = ["image/gif", "image/jpeg", "image/png"];
  return file && acceptedImageTypes.includes(file["type"]);
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  if (!img.files[0]) {
    alertError("Please upload an image");
    return;
  }

  const width = widthInput.value;
  const height = heightInput.value;
  const imgPath = img.files[0].path;
  const outputFilename = filename.value;

  if (!width || !height) {
    alertError("Please fill in width and height");
    return;
  }

  ipcRenderer.send("image:resize", {
    imgPath,
    width,
    height,
    outputFilename,
  });
});

ipcRenderer.on("image:done", () => {
  alertSuccess(`Image resized to ${widthInput.value} x ${heightInput.value}`);
});

function alertError(message) {
  Toastify.toast({
    text: message,
    duration: 5000,
    close: false,
    style: {
      background: "red",
      color: "white",
      textAlign: "center",
    },
  });
}

function alertSuccess(message) {
  Toastify.toast({
    text: message,
    duration: 3000,
    close: false,
    style: {
      background: "green",
      color: "white",
      textAlign: "center",
    },
  });
}

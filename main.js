const { app, BrowserWindow, Menu, ipcMain, shell } = require("electron/main");
const path = require("path");
const os = require("os");
const fs = require("fs");
const resizeImg = require("resize-img");

const isDev = process.env.NODE_ENV !== "production";
const isMac = process.platform === "darwin";

let mainWindow;
function createMainWindow() {
  mainWindow = new BrowserWindow({
    title: "Image Resizer",
    // width: isDev ? 1200 : 800,
    width: 800,
    height: 600,
    icon: `${__dirname}/assets/icons/Icon_256x256.png`,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: true,
      preload: path.join(__dirname, "preload.js"),
    },
  });

  // if (isDev) {
  //   mainWindow.webContents.openDevTools();
  // }

  mainWindow.loadFile(path.join(__dirname, "renderer", "index.html"));
}

function createAboutWindow() {
  const window = new BrowserWindow({
    title: "About Image Resizer",
    width: 300,
    height: 300,
    icon: `${__dirname}/assets/icons/Icon_256x256.png`,
  });

  window.loadFile(path.join(__dirname, "renderer", "about.html"));
}

// Menu template
const menu = [
  ...(isMac
    ? [
        {
          label: app.name,
          submenu: [{ label: "About", click: createAboutWindow }],
        },
      ]
    : []),
  // {
  //   label: "File",
  //   submenu: [
  //     { label: "Quit", click: () => app.quit(), accelerator: "CmdOrCtrl+W" },
  //   ],
  // },
  { role: "fileMenu" },
  ...(!isMac
    ? [
        {
          label: "Help",
          submenu: [{ label: "About", click: createAboutWindow }],
        },
      ]
    : []),
  ...(isDev
    ? [
        {
          label: "Developer",
          submenu: [
            { role: "reload" },
            { role: "forcereload" },
            { type: "separator" },
            { role: "toggledevtools" },
          ],
        },
      ]
    : []),
];

app.whenReady().then(() => {
  createMainWindow();

  const mainMenu = Menu.buildFromTemplate(menu);
  Menu.setApplicationMenu(mainMenu);

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
});

// Respond to resize:image event
ipcMain.on("image:resize", (e, options) => {
  options.dest = path.join(os.homedir(), "imageresizer");
  resizeImage(options);
});

async function resizeImage({ dest, imgPath, width, height, outputFilename }) {
  try {
    const resizedImg = await resizeImg(fs.readFileSync(imgPath), {
      width: +width,
      height: +height,
    });

    // const filename = path.basename(imgPath);

    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest);
    }
    fs.writeFileSync(path.join(dest, outputFilename), resizedImg);

    mainWindow.webContents.send("image:done");

    shell.openPath(dest);
  } catch (err) {
    console.error(err);
  }
}

// Quit when all windows are closed
app.on("window-all-closed", () => {
  if (!isMac) {
    app.quit();
  }
});

// Open a window if none are open (macOS)
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
});

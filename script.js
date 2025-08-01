const topTextInput = document.getElementById("topText");
const bottomTextInput = document.getElementById("bottomText");
const textColorInput = document.getElementById("textColor");
const fontSelect = document.getElementById("fontSelect");
const imageInput = document.getElementById("imageInput");
const downloadBtn = document.getElementById("downloadBtn");
const canvas = document.getElementById("memeCanvas");
const ctx = canvas.getContext("2d");
const gallery = document.getElementById("galleryImages");

let img = null;
let imgX = 0, imgY = 0;
let scale = 1;
let isDragging = false;
let startX = 0, startY = 0;

// Text position
let topTextPos = { x: canvas.width / 2, y: 40 };
let bottomTextPos = { x: canvas.width / 2, y: canvas.height - 20 };
let draggingText = null;

// principal draw 
function drawImage() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (img) {
    ctx.drawImage(img, imgX, imgY, img.width * scale, img.height * scale);
  }

  ctx.fillStyle = textColorInput.value;
  ctx.strokeStyle = "black";
  ctx.lineWidth = 3;
  ctx.textAlign = "center";
  ctx.font = `bold 30px ${fontSelect.value}`;

  drawWrappedText(topTextInput.value.toUpperCase(), topTextPos.x, topTextPos.y);
  drawWrappedText(bottomTextInput.value.toUpperCase(), bottomTextPos.x, bottomTextPos.y);
}

function drawWrappedText(text, x, y) {
  const words = text.split(' ');
  const lines = [];
  let line = '';

  ctx.font = `bold 30px ${fontSelect.value}`;
  for (let word of words) {
    const testLine = line + word + ' ';
    const testWidth = ctx.measureText(testLine).width;
    if (testWidth > canvas.width - 40) {
      lines.push(line);
      line = word + ' ';
    } else {
      line = testLine;
    }
  }
  lines.push(line);

  lines.forEach((l, i) => {
    const lineY = y + i * 35;
    ctx.strokeText(l.trim(), x, lineY);
    ctx.fillText(l.trim(), x, lineY);
  });
}

// load image 
imageInput.addEventListener("change", function () {
  const file = this.files[0];
  const reader = new FileReader();

  reader.onload = function (e) {
    img = new Image();
    img.onload = function () {
      scale = Math.min(canvas.width / img.width, canvas.height / img.height);
      imgX = (canvas.width - img.width * scale) / 2;
      imgY = (canvas.height - img.height * scale) / 2;
      drawImage();
    };
    img.src = e.target.result;
  };
  if (file) reader.readAsDataURL(file);
});

// image mouvement 
canvas.addEventListener("mousedown", (e) => {
  const mx = e.offsetX, my = e.offsetY;
  if (isOnText(mx, my, topTextPos)) {
    draggingText = topTextPos;
  } else if (isOnText(mx, my, bottomTextPos)) {
    draggingText = bottomTextPos;
  } else {
    isDragging = true;
    startX = mx;
    startY = my;
  }
  canvas.style.cursor = "grabbing";
});

canvas.addEventListener("mousemove", (e) => {
  const mx = e.offsetX, my = e.offsetY;
  if (draggingText) {
    draggingText.x = mx;
    draggingText.y = my;
    drawImage();
  } else if (isDragging && img) {
    const dx = mx - startX;
    const dy = my - startY;
    imgX += dx;
    imgY += dy;
    startX = mx;
    startY = my;
    drawImage();
  }
});

canvas.addEventListener("mouseup", () => {
  isDragging = false;
  draggingText = null;
  canvas.style.cursor = "grab";
});
canvas.addEventListener("mouseleave", () => {
  isDragging = false;
  draggingText = null;
  canvas.style.cursor = "grab";
});

// Zoom
canvas.addEventListener("wheel", (e) => {
  if (!img) return;
  e.preventDefault();
  const zoom = e.deltaY < 0 ? 0.05 : -0.05;
  const prevScale = scale;
  scale = Math.max(0.1, scale + zoom);

  const mx = e.offsetX, my = e.offsetY;
  imgX = mx - ((mx - imgX) * (scale / prevScale));
  imgY = my - ((my - imgY) * (scale / prevScale));

  drawImage();
});

// Check if click on text
function isOnText(x, y, textPos) {
  return (
    Math.abs(x - textPos.x) < 150 &&
    Math.abs(y - textPos.y) < 30
  );
}

// save on the galery 
downloadBtn.addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "meme.png";
  link.href = canvas.toDataURL();
  link.click();

  const imgEl = document.createElement("img");
  imgEl.src = canvas.toDataURL();
  imgEl.title = "Cliquez pour supprimer";
  imgEl.addEventListener("click", () => {
    if (confirm("Supprimer cette image ?")) {
      imgEl.remove();
    }
  });
  gallery.prepend(imgEl);
});

// events for text and style 
[topTextInput, bottomTextInput, textColorInput, fontSelect].forEach(el => {
  el.addEventListener("input", drawImage);
});

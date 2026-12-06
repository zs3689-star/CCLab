let poem = [];
let streams = [];
let snow = [];
let img;

let showFirst = true;
let showSecond = false;
let showThird = false;
let thirdStartFrame = 0;

let firstCount = 0;
let firstTarget = 9000;
let secondCount = 0;
let secondTarget = 15000;

let beepOsc;
let dataHum;
let geMusic;
let sadMusic;

let poemLines = [
  "君不見黃河之水天上來",
  "奔流到海不復回",
  "君不見高堂明鏡悲白髮",
  "朝如青絲暮成雪",
  "人生得意須盡歡",
  "莫使金樽空對月",
  "天生我材必有用",
  "千金散盡還復來",
  "烹羊宰牛且為樂",
  "會須一飲三百杯",
  "岑夫子丹丘生",
  "將進酒杯莫停",
  "與君歌一曲",
  "請君為我傾耳聽",
  "鐘鼓饌玉不足貴",
  "但願長醉不願醒"
];
let endQuotes = [
  "In the future, will our cultural memory blur until it ceases to exist?",
  "在未来，我们的文化记忆是否会逐渐模糊，直至不复存在？",
];

async function setup() {
  createCanvas(600, 600);
  textFont("serif");
  pixelDensity(1);

  img = await loadImage("shuimo.jpg");
  img.resize(width, height);

  geMusic = new Audio("ge.mp3");
  geMusic.loop = true;
  geMusic.volume = 0;

  sadMusic = new Audio("sadmusic.mp3");
  sadMusic.loop = true;
  sadMusic.volume = 0;

  let chars = poemLines.join("");
  let rows = 16;
  let cols = ceil(chars.length / rows);
  let startX = (width - cols * 43) / 2;

  for (let i = 0; i < chars.length; i++) {
    poem.push({
      char: chars[i],
      x: startX + floor(i / rows) * 43,
      y: 75 + (i % rows) * 29
    });
  }

  for (let i = 0; i < 45; i++) {
    streams.push(new DataStream());
  }

  userStartAudio();
  beepOsc = new p5.Oscillator('square');
  beepOsc.freq(1800);
  beepOsc.amp(0);
  beepOsc.start();

  dataHum = new p5.Noise('pink');
  dataHum.amp(0);
  dataHum.start();
}

class DataStream {
  constructor() {
    this.x = random(-900, 900);
    this.y = random(30, height - 30);
    this.speed = 3.5;
    this.offset = random(1000);
    this.binary = "";
    for (let i = 0; i < 45; i++) {
      this.binary += floor(random(2));
    }
  }

  update() {
    this.x += this.speed;
    if (this.x > width + 500) {
      this.x = -500;
    }
  }

  display(size) {
    textSize(size);
    textAlign(CENTER, CENTER);
    noStroke();
    fill(30, 140, 255, 160);

    for (let i = 0; i < this.binary.length; i++) {
      let x = this.x + i * size * 0.7;
      let n = noise(this.offset + i * 0.025, frameCount * 0.008);
      let y = this.y + (n - 0.5) * 100;
      text(this.binary[i], x, y);
    }
  }
}

class SnowCircle {
  constructor(x, y, col) {
    this.x = x;
    this.y = y;
    this.col = col;
    this.size = 20;
    this.vy = random(1, 3);
    this.alpha = 255;
  }

  update() {
    this.x += sin(frameCount * 0.05 + this.y * 0.02) * 1.2;
    this.y += this.vy;
    this.alpha -= 2;
  }

  display() {
    noStroke();
    fill(red(this.col), green(this.col), blue(this.col), this.alpha);
    circle(this.x, this.y, this.size);
  }
}

function draw() {
  let t = millis();

  if (t <= 16500) {
    let pulseVol = map(t, 0, 15000, 0.02, 0.095, true);
    let humVol = map(t, 0, 15000, 0.003, 0.018, true);

    if (frameCount % 16 < 3) {
      if (frameCount % 16 === 0) {
        beepOsc.freq(random([1800, 2400]));
      }
      beepOsc.amp(pulseVol, 0.005);
    } else {
      beepOsc.amp(0, 0.01);
    }
    dataHum.amp(humVol, 0.05);
    return renderIntro(t);
  } else if (beepOsc) {
    beepOsc.stop();
    beepOsc = null;
    dataHum.stop();
    dataHum = null;
  }

  if ((showFirst || showSecond) && geMusic) {
    if (geMusic.paused) {
      geMusic.play().catch(() => { });
    }
    if (geMusic.volume < 0.32) {
      geMusic.volume = min(0.32, geMusic.volume + 0.005);
    }
  }

  if (showFirst) {
    if (mouseX > 0 && mouseY > 0 && (mouseX !== pmouseX || mouseY !== pmouseY)) {
      for (let i = 0; i < 20; i++) {
        let x = mouseX + random(-45, 45);
        let y = mouseY + random(-45, 45);
        noStroke();
        fill(img.get(x, y));
        circle(x, y, random(12, 32));
        firstCount++;
      }
    }

    fill(3, 5, 14, 180);
    noStroke();
    rect(15, 35, 570, 58);

    textAlign(LEFT, TOP);
    textSize(20);
    fill(225, 220, 204);
    text("Move your mouse to uncover what has been forgotten.", 22, 42);

    if (firstCount >= firstTarget) {
      fill(255, 235, 160);
      text("Click anywhere for a clearer mosaic view.", 22, 66);
    } else {
      fill(160, 160, 155);
      text("Keep moving... (" + floor((firstCount / firstTarget) * 100) + "%)", 22, 66);
    }

  } else if (showSecond) {
    if (mouseX > 0 && mouseY > 0 && (mouseX !== pmouseX || mouseY !== pmouseY)) {
      let tile = 10;
      for (let dx = -3; dx <= 3; dx++) {
        for (let dy = -3; dy <= 3; dy++) {
          if (dx * dx + dy * dy <= 9) {
            let gx = floor(mouseX / tile) * tile + dx * tile;
            let gy = floor(mouseY / tile) * tile + dy * tile;
            noStroke();
            fill(img.get(gx + 5, gy + 5));
            rect(gx, gy, tile, tile);
            secondCount++;
          }
        }
      }
    }

    fill(3, 5, 14, 180);
    noStroke();
    rect(15, 15, 570, 75);

    textAlign(LEFT, TOP);
    textSize(20);
    fill(225, 220, 204);
    text("Look closer. Can you still recognize it?", 22, 20);

    if (secondCount >= secondTarget) {
      fill(255, 235, 160);
      text("Click anywhere once more to witness the full image.", 22, 62);
    } else {
      fill(160, 160, 155);
      text("Keep moving... (" + floor((secondCount / secondTarget) * 100) + "%)", 22, 62);
    }

  } else if (showThird) {
    let f = frameCount - thirdStartFrame;

    if (geMusic && !geMusic.paused) {
      if (f < 180) {
        geMusic.volume = map(f, 0, 180, 0.32, 0, true);
      } else {
        geMusic.volume = 0;
        geMusic.pause();
      }
    }

    if (f > 130 && sadMusic) {
      if (sadMusic.paused) {
        sadMusic.play().catch(() => { });
      }
      if (sadMusic.volume < 0.8) {
        sadMusic.volume = min(0.8, sadMusic.volume + 0.006);
      }
    }

    if (f < 90) {
      image(img, 0, 0, width, height);
    } else {
      background(3, 5, 14);
      for (let s of snow) {
        s.update();
        s.display();
      }

      if (f > 170) {
        fill(225, 0, 0);
        textAlign(CENTER, CENTER);
        textSize(14);

        let lineHeight = 36;
        let totalHeight = (endQuotes.length - 1) * lineHeight;
        let startY = height / 2 - totalHeight / 2;

        for (let i = 0; i < endQuotes.length; i++) {
          text(endQuotes[i], width / 2, startY + i * lineHeight);
        }
      }
    }
  }
}

function renderIntro(t) {
  if (t <= 15000) {
    background(3, 5, 14);

    stroke(20, 90, 160, 22);
    for (let x = 0; x < width; x += 30) line(x, 0, x, height);
    for (let y = 0; y < height; y += 30) line(0, y, width, y);
    noStroke();

    let count = floor((t / 15000) * streams.length) + 1;
    let baseSize = 10 + (t / 15000) * 12;
    for (let i = 0; i < count; i++) {
      streams[i].update();
      streams[i].display(baseSize + i * 0.25);
    }

    let poemAlpha = 255;
    if (t > 9000) {
      poemAlpha = 255 * (1 - (t - 9000) / 6000);
    }
    textAlign(CENTER, CENTER);
    textSize(22);
    fill(225, 220, 205, poemAlpha);
    for (let p of poem) {
      text(p.char, p.x, p.y);
    }
  } else {
    noStroke();
    fill(3, 5, 14, 35);
    rect(0, 0, width, height);
  }
}

function mouseMoved() {
  userStartAudio();
}

function mousePressed() {
  userStartAudio();
  if (millis() < 16500) return;

  if (showFirst && firstCount >= firstTarget) {
    showFirst = false;
    showSecond = true;
    background(3, 5, 14);
  } else if (showSecond && secondCount >= secondTarget) {
    showSecond = false;
    showThird = true;
    thirdStartFrame = frameCount;

    for (let y = 8; y < height; y += 16) {
      for (let x = 8; x < width; x += 16) {
        snow.push(new SnowCircle(x, y, img.get(x, y)));
      }
    }
  }
}


let poem = [], streams = [], snow = [], img;
let stage = 0, thirdStart = 0;
let brushCircleCount = 0, brushCircleTarget = 9000;
let pixelGridCount = 0, pixelGridTarget = 15000;

let ctx, osc, oscGain, noiseNode, noiseGain;
let geMusic, sadMusic;

let poemLines = [
  "君不見黃河之水天上來", "奔流到海不復回",
  "君不見高堂明鏡悲白髮", "朝如青絲暮成雪",
  "人生得意須盡歡", "莫使金樽空對月",
  "天生我材必有用", "千金散盡還復來",
  "烹羊宰牛且為樂", "會須一飲三百杯",
  "岑夫子丹丘生", "將進酒杯莫停",
  "與君歌一曲", "請君為我傾耳聽",
  "鐘鼓饌玉不足貴", "但願長醉不願醒"
];

let endQuotes = [
  "In the future, will our cultural memory blur until it ceases to exist?",
  "在未来，我们的文化记忆是否会逐渐模糊，直至不复存在？"
];

function setupAudio() {
  if (ctx) return;

  ctx = new AudioContext();

  osc = ctx.createOscillator();
  oscGain = ctx.createGain();

  osc.type = "square";
  oscGain.gain.value = 0;

  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start();

  let buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  let data = buf.getChannelData(0);

  let b0 = 0, b1 = 0, b2 = 0;

  for (let i = 0; i < data.length; i++) {
    let w = Math.random() * 2 - 1;

    b0 = 0.997 * b0 + w * 0.029;
    b1 = 0.985 * b1 + w * 0.032;
    b2 = 0.950 * b2 + w * 0.048;

    data[i] = (b0 + b1 + b2 + w * 0.18) * 0.25;
  }

  noiseNode = ctx.createBufferSource();
  noiseNode.buffer = buf;
  noiseNode.loop = true;

  noiseGain = ctx.createGain();
  noiseGain.gain.value = 0;

  noiseNode.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noiseNode.start();
}

function resumeAudio() {
  setupAudio();

  if (ctx.state === "suspended") {
    ctx.resume();
  }
}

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
  let cols = ceil(chars.length / 16);
  let startX = (width - cols * 43) / 2;

  for (let i = 0; i < chars.length; i++) {
    let x = startX + floor(i / 16) * 43;
    let y = 75 + (i % 16) * 29;

    poem.push({
      char: chars[i],
      x: x,
      y: y
    });
  }

  for (let i = 0; i < 45; i++) {
    streams.push(new DataStream());
  }

  setupAudio();
}

class DataStream {
  constructor() {
    this.x = random(-900, 900);
    this.y = random(30, height - 30);
    this.offset = random(1000);
    this.bits = "";

    for (let i = 0; i < 45; i++) {
      this.bits += floor(random(2));
    }
  }

  draw(size) {
    this.x += 3.5;

    if (this.x > width + 500) {
      this.x = -500;
    }

    textSize(size);
    textAlign(CENTER, CENTER);
    noStroke();
    fill(30, 140, 255, 160);

    for (let i = 0; i < this.bits.length; i++) {
      let y = this.y +
        (noise(this.offset + i * 0.025, frameCount * 0.008) - 0.5) * 100;

      text(this.bits[i], this.x + i * size * 0.7, y);
    }
  }
}

class SnowCircle {
  constructor(x, y, col) {
    this.x = x;
    this.y = y;
    this.col = col;
    this.vy = random(1, 3);
    this.alpha = 255;
  }

  draw() {
    this.x += sin(frameCount * 0.05 + this.y * 0.02) * 1.2;
    this.y += this.vy;
    this.alpha -= 2;

    noStroke();
    fill(
      red(this.col),
      green(this.col),
      blue(this.col),
      this.alpha
    );

    circle(this.x, this.y, 20);
  }
}

function drawHint(y, h, title, count, target, readyText) {
  fill(3, 5, 14, 180);
  noStroke();
  rect(15, y, 570, h);

  textAlign(LEFT, TOP);
  textSize(20);
  fill(225, 220, 204);
  text(title, 22, y + 6);

  if (count >= target) {
    fill(255, 235, 160);
    text(readyText, 22, y + h - 26);
  } else {
    fill(160, 160, 155);
    let percent = floor(count / target * 100);
    text("Keep moving... (" + percent + "%)", 22, y + h - 26);
  }
}

function draw() {
  let t = millis();

  if (t <= 16500) {

    if (ctx.state === "running") {
      if (t < 14000) {

        if (frameCount % 16 === 0) {
          osc.frequency.setValueAtTime(
            random([1800, 2400]),
            ctx.currentTime
          );
        }

        if (frameCount % 16 < 3) {
          oscGain.gain.setTargetAtTime(
            map(t, 0, 14000, 0.02, 0.09, true),
            ctx.currentTime,
            0.008
          );
        } else {
          oscGain.gain.setTargetAtTime(
            0,
            ctx.currentTime,
            0.008
          );
        }

        noiseGain.gain.setTargetAtTime(
          map(t, 0, 14000, 0.02, 0.14, true),
          ctx.currentTime,
          0.05
        );

      } else {
        osc.type = "sine";

        osc.frequency.setTargetAtTime(
          1050,
          ctx.currentTime,
          0.01
        );

        oscGain.gain.setTargetAtTime(
          map(t, 14000, 16500, 0.065, 0, true),
          ctx.currentTime,
          0.02
        );

        noiseGain.gain.setTargetAtTime(
          map(t, 14000, 16500, 0.14, 0, true),
          ctx.currentTime,
          0.03
        );
      }
    }

    if (t <= 15000) {
      background(3, 5, 14);

      stroke(20, 90, 160, 22);

      for (let i = 0; i < width; i += 30) {
        line(i, 0, i, height);
        line(0, i, width, i);
      }

      noStroke();

      let count = floor(t / 15000 * streams.length) + 1;
      let baseSize = 10 + t / 15000 * 12;

      for (let i = 0; i < count; i++) {
        streams[i].draw(baseSize + i * 0.25);
      }

      let a = 255;

      if (t > 9000) {
        a = 255 * (1 - (t - 9000) / 6000);
      }

      textAlign(CENTER, CENTER);
      textSize(22);
      fill(225, 220, 205, a);

      for (let p of poem) {
        text(p.char, p.x, p.y);
      }

    } else {
      noStroke();
      fill(3, 5, 14, 35);
      rect(0, 0, width, height);
    }

    if (ctx.state !== "running") {
      fill(120, 170, 220, 180);
      noStroke();
      textSize(12);
      textAlign(CENTER, BOTTOM);
      text("Click anywhere to enable audio", width / 2, height - 15);
    }

    return;
  }

  if (osc) {
    osc.stop();
    noiseNode.stop();
    osc = null;
  }

  let moved = mouseX > 0 && mouseY > 0 &&
    (mouseX !== pmouseX || mouseY !== pmouseY);

  if (stage < 2) {
    if (geMusic.paused) {
      geMusic.volume = 0.01;
      geMusic.play().catch(() => { });
    }

    let targetVol = 0.32;

    if (stage === 1 && pixelGridCount > pixelGridTarget * 0.4) {
      targetVol = map(
        pixelGridCount,
        pixelGridTarget * 0.4,
        pixelGridTarget,
        0.32,
        0.06,
        true
      );
    }

    geMusic.volume += constrain(
      targetVol - geMusic.volume,
      -0.004,
      0.0035
    );
  }

  if (stage === 0) {

    if (moved) {
      noStroke();

      for (let i = 0; i < 20; i++) {
        let x = mouseX + random(-45, 45);
        let y = mouseY + random(-45, 45);

        fill(img.get(x, y));
        circle(x, y, random(12, 32));

        brushCircleCount++;
      }
    }

    drawHint(
      35,
      58,
      "Move your mouse to uncover what has been forgotten.",
      brushCircleCount,
      brushCircleTarget,
      "Click anywhere for a clearer mosaic view."
    );

  } else if (stage === 1) {

    if (moved) {
      noStroke();

      for (let dx = -3; dx <= 3; dx++) {
        for (let dy = -3; dy <= 3; dy++) {

          if (dx * dx + dy * dy <= 9) {
            let gx = (floor(mouseX / 10) + dx) * 10;
            let gy = (floor(mouseY / 10) + dy) * 10;

            fill(img.get(gx + 5, gy + 5));
            rect(gx, gy, 10, 10);

            pixelGridCount++;
          }
        }
      }
    }

    drawHint(
      15,
      75,
      "Look closer. Can you still recognize it?",
      pixelGridCount,
      pixelGridTarget,
      "Click anywhere once more to witness the full image."
    );

  } else {

    let f = frameCount - thirdStart;

    if (!geMusic.paused) {
      geMusic.volume = max(0, geMusic.volume - 0.002);

      if (geMusic.volume === 0) {
        geMusic.pause();
      }
    }

    if (f > 110) {
      if (sadMusic.paused) {
        sadMusic.volume = 0.005;
        sadMusic.play().catch(() => { });
      }

      sadMusic.volume = min(0.28, sadMusic.volume + 0.0012);
    }

    if (f < 90) {
      image(img, 0, 0, width, height);

    } else {
      background(3, 5, 14);

      for (let s of snow) {
        s.draw();
      }

      if (f > 170) {
        fill(225, 0, 0);
        textAlign(CENTER, CENTER);
        textSize(18);

        let startY = height / 2 -
          ((endQuotes.length - 1) * 46) / 2;

        for (let i = 0; i < endQuotes.length; i++) {
          text(
            endQuotes[i],
            width / 2,
            startY + i * 46
          );
        }
      }
    }
  }
}

function mouseMoved() {
  resumeAudio();
}

function mousePressed() {
  resumeAudio();

  if (millis() < 16500) {
    return;
  }

  if (stage === 0 && brushCircleCount >= brushCircleTarget) {
    stage = 1;
    background(3, 5, 14);

  } else if (stage === 1 && pixelGridCount >= pixelGridTarget) {
    stage = 2;
    thirdStart = frameCount;

    for (let y = 8; y < height; y += 16) {
      for (let x = 8; x < width; x += 16) {
        snow.push(new SnowCircle(x, y, img.get(x, y)));
      }
    }
  }
}
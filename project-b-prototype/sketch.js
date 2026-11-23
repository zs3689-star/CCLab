let poem = [];
let dataStreams = [];

let amplitude = 50;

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
function setup() {
  createCanvas(1000, 600);

  createCanvas(900, 600);
  textFont("serif");
  pixelDensity(1);


  let allChars = poemLines.join("");
  let columnHeight = 16;
  let columnGap = 43;
  let rowGap = 29;

  let totalColumns = ceil(
    allChars.length / columnHeight
  );

  let startX = (width -
    totalColumns * columnGap) / 2;

  for (let i = 0; i < allChars.length; i++) {
    let column = floor(i / columnHeight);
    let row = i % columnHeight;

    poem.push({
      char: allChars[i],
      x: startX + column * columnGap,
      y: 75 + row * rowGap
    });
  }


  for (let i = 0; i < 30; i++) {
    dataStreams.push(new DataStream());
  }
}


class DataStream {
  constructor() {
    this.x = random(-900, 900);
    this.y = random(30, height - 30);
    this.speed = random(2, 5);
    this.offset = random(1000);

    this.binary = "";

    for (let i = 0; i < 45; i++) {
      this.binary += floor(random(2));
    }
  }

  update() {
    this.x += this.speed;

    if (this.x > width + 500) {
      this.x = random(-700, -200);
      this.y = random(30, height - 30);
    }
  }

  display(size, opacity) {
    let spacing = size * 0.7;
    let t = frameCount * 0.008;

    textSize(size);
    textAlign(CENTER, CENTER);
    noStroke();

    for (let i = 0; i < this.binary.length; i++) {
      let x = this.x + i * spacing;

      let n = noise(
        this.offset + i * 0.025,
        t
      );

      let y = this.y +
        (n - 0.5) * 2 * amplitude;

      fill(30, 140, 255, opacity);

      text(
        this.binary[i],
        x,
        y
      );
    }
  }
}


function draw() {
  background(220);

  background(3, 5, 14);

  let elapsed = millis();

  // Blue background grid
  stroke(20, 90, 160, 22);

  for (let x = 0; x < width; x += 30) {
    line(x, 0, x, height);
  }

  for (let y = 0; y < height; y += 30) {
    line(0, y, width, y);
  }

  noStroke();

  // Digital streams gradually increase
  let progress = constrain(
    elapsed / 7000,
    0,
    1
  );

  let count = floor(
    map(progress, 0, 1, 5, 30)
  );

  let size = map(
    progress,
    0,
    1,
    10,
    19
  );

  let opacity = map(
    progress,
    0,
    1,
    70,
    200
  );


  for (let i = 0; i < dataStreams.length; i++) {
    let d = dataStreams[i];

    d.update();

    if (i < count) {
      d.display(size, opacity);
    }
  }



  let fadeProgress = constrain(
    map(elapsed, 9000, 15000, 0, 1),
    0,
    1
  );

  let poemOpacity = 255 * (1 - fadeProgress);

  textAlign(CENTER, CENTER);
  textSize(22);
  fill(225, 220, 205, poemOpacity);

  for (let p of poem) {
    text(p.char, p.x, p.y);
  }
}



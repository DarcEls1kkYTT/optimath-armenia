document.addEventListener("DOMContentLoaded", () => {

  // 1. Բջջային ցանկ
  const menuButton = document.getElementById("menuToggle");
  const navigation = document.getElementById("mainNav");

  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      navigation.classList.toggle("open");
      menuButton.textContent =
        navigation.classList.contains("open") ? "✕" : "☰";
    });

    navigation.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        navigation.classList.remove("open");
        menuButton.textContent = "☰";
      });
    });
  }

  // 2. Ստորին հատվածի տարեթիվ
  const year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // 3. Գլխավոր էջի շարժվող մաթեմատիկական օրինակներ
  const animatedNumber = document.getElementById("animatedNumber");

  const mathExamples = [
    "1 + 1 = 2",
    "3² = 9",
    "√16 = 4",
    "2 × 5 = 10",
    "π ≈ 3.14",
    "5² = 25",
    "10 ÷ 2 = 5",
    "4³ = 64"
  ];

  let currentExample = 0;

  if (animatedNumber) {
    setInterval(() => {
      currentExample = (currentExample + 1) % mathExamples.length;

      animatedNumber.style.opacity = "0";

      setTimeout(() => {
        animatedNumber.textContent = mathExamples[currentExample];
        animatedNumber.style.opacity = "1";
      }, 250);
    }, 2500);

    animatedNumber.style.transition = "opacity .25s";
  }

  // 4. Առաջադրանքների պատասխանների ստուգում

  const correctAnswers = {
    2: ["243"],
    3: ["10"],
    4: ["-5"],
    5: ["5"],
    6: ["2"],
    7: ["0"]
  };

  function normalizeAnswer(value) {
    return value
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "")
      .replace(/−/g, "-")
      .replace(/,/g, ".");
  }

  document.querySelectorAll(".check-button").forEach(button => {
    button.addEventListener("click", () => {
      const task = button.dataset.task;
      const input = document.getElementById("answer" + task);
      const feedback = document.getElementById("feedback" + task);

      if (!input || !feedback) return;

      const userAnswer = normalizeAnswer(input.value);

      if (!userAnswer) {
        feedback.textContent = "Խնդրում ենք նախ մուտքագրել պատասխանը։";
        feedback.className = "feedback incorrect";
        return;
      }

      let isCorrect = false;

      // Առաջին առաջադրանքում անհրաժեշտ է ստուգել երկու թիվը
      if (task === "1") {
        const parts = userAnswer
          .split(/[; ]+/)
          .filter(Boolean)
          .sort();

        const expected = ["3", "7/3"].sort();

        isCorrect =
          parts.length === expected.length &&
          parts.every((part, index) => part === expected[index]);
      } else {
        isCorrect = correctAnswers[task].includes(userAnswer);
      }

      if (isCorrect) {
        feedback.textContent = "Ճիշտ է։ Շարունակիր այդպես։";
        feedback.className = "feedback correct";
      } else {
        feedback.textContent =
          "Այս պատասխանը ճիշտ չէ։ Կրկին փորձիր՝ ուսումնասիրելով օրինակը։";
        feedback.className = "feedback incorrect";
      }
    });
  });

  // 5. Նախագծերի QR կոդեր
  function createQRCodes() {
    if (typeof QRCode === "undefined") return;

    document.querySelectorAll(".qr-code").forEach(container => {
      if (container.dataset.created === "true") return;

      const url = container.dataset.url;
      if (!url) return;

      container.dataset.created = "true";

      new QRCode(container, {
        text: url,
        width: 100,
        height: 100,
        colorDark: "#285e83",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
      });
    });
  }

  if (typeof QRCode !== "undefined") {
    createQRCodes();
  } else {
    const qrScript = document.createElement("script");

    qrScript.src =
      "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";

    qrScript.onload = createQRCodes;

    qrScript.onerror = () => {
      document.querySelectorAll(".qr-code").forEach(container => {
        container.textContent = "QR կոդը հասանելի չէ։ Օգտագործիր հղումը։";
      });
    };

    document.head.appendChild(qrScript);
  }

  // 6. Գրաֆիկների լաբորատորիա
  const canvas = document.getElementById("functionCanvas");
  const functionSelect = document.getElementById("functionSelect");
  const xMinInput = document.getElementById("xMin");
  const xMaxInput = document.getElementById("xMax");
  const plotButton = document.getElementById("plotButton");
  const graphMessage = document.getElementById("graphMessage");

  if (!canvas || !functionSelect || !xMinInput || !xMaxInput) return;

  const ctx = canvas.getContext("2d");

  function showMessage(message, error = false) {
    if (!graphMessage) return;

    graphMessage.textContent = message;
    graphMessage.style.color = error ? "#c45d4b" : "#397ca8";
  }

  function niceStep(value) {
    if (!Number.isFinite(value) || value <= 0) return 1;

    const power = Math.pow(10, Math.floor(Math.log10(value)));
    const normalized = value / power;

    let step;

    if (normalized <= 1) step = 1;
    else if (normalized <= 2) step = 2;
    else if (normalized <= 5) step = 5;
    else step = 10;

    return step * power;
  }

  function drawGraph() {
    const expression = functionSelect.value;
    const xMin = Number(xMinInput.value);
    const xMax = Number(xMaxInput.value);

    if (!Number.isFinite(xMin) || !Number.isFinite(xMax) || xMin >= xMax) {
      showMessage("Ստուգիր x-ի նվազագույն և առավելագույն արժեքները։", true);
      return;
    }

    if (xMax - xMin > 1000) {
      showMessage("Ընտրիր ավելի փոքր միջակայք։", true);
      return;
    }

    if (typeof math === "undefined") {
      showMessage("Մաթեմատիկական գրադարանը չի բեռնվել։ Ստուգիր ինտերնետային կապը։", true);
      return;
    }

    let compiled;

    try {
      compiled = math.compile(expression);
    } catch (error) {
      showMessage("Ֆունկցիայի բանաձևը հնարավոր չէ մշակել։", true);
      return;
    }

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    if (!width || !height) return;

    const pixelRatio = window.devicePixelRatio || 1;

    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);

    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const margin = {
      left: 45,
      right: 18,
      top: 20,
      bottom: 35
    };

    const graphWidth = width - margin.left - margin.right;
    const graphHeight = height - margin.top - margin.bottom;

    if (graphWidth <= 0 || graphHeight <= 0) return;

    const samples = [];
    const sampleCount = Math.max(350, Math.floor(graphWidth * 2));

    let yMin = Infinity;
    let yMax = -Infinity;

    // Ֆունկցիայի արժեքների հաշվարկ
    for (let i = 0; i <= sampleCount; i++) {
      const x = xMin + (xMax - xMin) * i / sampleCount;

      let y = NaN;

      try {
        const result = compiled.evaluate({ x });

        if (typeof result === "number" && Number.isFinite(result)) {
          y = result;
        }
      } catch (error) {
        y = NaN;
      }

      samples.push({ x, y });

      if (Number.isFinite(y) && Math.abs(y) < 1e7) {
        yMin = Math.min(yMin, y);
        yMax = Math.max(yMax, y);
      }
    }

    if (!Number.isFinite(yMin) || !Number.isFinite(yMax)) {
      showMessage("Ընտրված միջակայքում գրաֆիկը կառուցել հնարավոր չէ։", true);
      return;
    }

    if (yMin === yMax) {
      yMin -= 1;
      yMax += 1;
    }

    const padding = (yMax - yMin) * 0.12;

    yMin -= padding;
    yMax += padding;

    function screenX(x) {
      return margin.left + (x - xMin) / (xMax - xMin) * graphWidth;
    }

    function screenY(y) {
      return margin.top + (yMax - y) / (yMax - yMin) * graphHeight;
    }

    // Կոորդինատային ցանց
    ctx.strokeStyle = "#e3edf5";
    ctx.lineWidth = 1;

    const xStep = niceStep((xMax - xMin) / 10);
    const yStep = niceStep((yMax - yMin) / 8);

    for (
      let x = Math.ceil(xMin / xStep) * xStep;
      x <= xMax;
      x += xStep
    ) {
      const px = screenX(x);

      ctx.beginPath();
      ctx.moveTo(px, margin.top);
      ctx.lineTo(px, height - margin.bottom);
      ctx.stroke();
    }

    for (
      let y = Math.ceil(yMin / yStep) * yStep;
      y <= yMax;
      y += yStep
    ) {
      const py = screenY(y);

      ctx.beginPath();
      ctx.moveTo(margin.left, py);
      ctx.lineTo(width - margin.right, py);
      ctx.stroke();
    }

    // Կոորդինատային առանցքներ
    ctx.strokeStyle = "#526e84";
    ctx.lineWidth = 1.7;

    if (xMin <= 0 && xMax >= 0) {
      const zeroX = screenX(0);

      ctx.beginPath();
      ctx.moveTo(zeroX, margin.top);
      ctx.lineTo(zeroX, height - margin.bottom);
      ctx.stroke();
    }

    if (yMin <= 0 && yMax >= 0) {
      const zeroY = screenY(0);

      ctx.beginPath();
      ctx.moveTo(margin.left, zeroY);
      ctx.lineTo(width - margin.right, zeroY);
      ctx.stroke();
    }

    // Թվային նշումներ
    ctx.fillStyle = "#536d81";
    ctx.font = "11px Arial";

    for (
      let x = Math.ceil(xMin / xStep) * xStep;
      x <= xMax;
      x += xStep
    ) {
      const px = screenX(x);
      const zeroY = yMin <= 0 && yMax >= 0
        ? screenY(0)
        : height - margin.bottom;

      ctx.fillText(
        Number(x.toPrecision(4)).toString(),
        px - 7,
        zeroY + 15
      );
    }

    for (
      let y = Math.ceil(yMin / yStep) * yStep;
      y <= yMax;
      y += yStep
    ) {
      const py = screenY(y);
      const zeroX = xMin <= 0 && xMax >= 0
        ? screenX(0)
        : margin.left;

      ctx.fillText(
        Number(y.toPrecision(4)).toString(),
        zeroX + 6,
        py - 5
      );
    }

    // Ֆունկցիայի գրաֆիկ
    ctx.save();

    ctx.beginPath();
    ctx.rect(margin.left, margin.top, graphWidth, graphHeight);
    ctx.clip();

    ctx.beginPath();
    ctx.strokeStyle = "#318bd1";
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";

    let drawing = false;
    let previousY = null;

    samples.forEach(point => {
      if (!Number.isFinite(point.y) || Math.abs(point.y) > 1e7) {
        drawing = false;
        previousY = null;
        return;
      }

      const px = screenX(point.x);
      const py = screenY(point.y);

      if (
        !Number.isFinite(py) ||
        py < margin.top - graphHeight * 3 ||
        py > height - margin.bottom + graphHeight * 3
      ) {
        drawing = false;
        previousY = null;
        return;
      }

      // Կանխում է գրաֆիկի սխալ միացումը խզման կետերում
      if (
        previousY !== null &&
        Math.abs(py - previousY) > graphHeight * 0.7
      ) {
        drawing = false;
      }

      if (!drawing) {
        ctx.moveTo(px, py);
        drawing = true;
      } else {
        ctx.lineTo(px, py);
      }

      previousY = py;
    });

    ctx.stroke();
    ctx.restore();

    showMessage("Գրաֆիկը հաջողությամբ կառուցվեց։");
  }

  // Ընտրացանկից ֆունկցիա ընտրելիս կառուցել գրաֆիկը
  functionSelect.addEventListener("change", drawGraph);

  if (plotButton) {
    plotButton.addEventListener("click", drawGraph);
  }

  xMinInput.addEventListener("change", drawGraph);
  xMaxInput.addEventListener("change", drawGraph);

  // Էկրանի չափի փոփոխության դեպքում նորից կառուցել
  let resizeTimeout;

  window.addEventListener("resize", () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(drawGraph, 150);
  });

  // Սկզբնական գրաֆիկ
  drawGraph();

  // 7. Ցանկում ընթացիկ բաժնի նշում
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll("#mainNav a");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        navLinks.forEach(link => {
          const active =
            link.getAttribute("href") === "#" + entry.target.id;

          link.classList.toggle("active", active);
        });
      });
    }, {
      rootMargin: "-25% 0px -60% 0px"
    });

    sections.forEach(section => observer.observe(section));
  }

});

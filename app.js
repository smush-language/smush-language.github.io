const githubUrl = "https://github.com/smush-language/smush";
const githubReleasesUrl = `${githubUrl}/releases`;

for (const anchor of document.querySelectorAll(".github-link")) {
  anchor.href = githubUrl;
}

for (const anchor of document.querySelectorAll(".releases-link")) {
  anchor.href = githubReleasesUrl;
}

async function loadSplash() {
  const target = document.getElementById("splash-logo");
  if (!target) {
    return;
  }

  try {
    const response = await fetch("./splash.bbcode");
    const source = await response.text();
    renderBbcodeSplash(target, source);
  } catch {
    target.textContent = ".smush";
  }
}

function stripMarkupForMeasure(line) {
  return line
    .replace(/\[size=[^\]]+\]/gi, "")
    .replace(/\[\/size\]/gi, "")
    .replace(/\[font=[^\]]+\]/gi, "")
    .replace(/\[\/font\]/gi, "")
    .replace(/\[color=[^\]]+\]/gi, "")
    .replace(/\[\/color\]/gi, "")
    .replace(/<span[^>]*>/gi, "")
    .replace(/<\/span>/gi, "");
}

function isVisuallyBlank(line) {
  return stripMarkupForMeasure(line).replace(/\u00a0/g, " ").trim() === "";
}

function trimVisibleIndent(line, indent) {
  let remaining = indent;
  let result = "";

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];

    if (char === "[") {
      const end = line.indexOf("]", index);
      if (end !== -1) {
        result += line.slice(index, end + 1);
        index = end;
        continue;
      }
    }

    if (char === "<") {
      const end = line.indexOf(">", index);
      if (end !== -1) {
        result += line.slice(index, end + 1);
        index = end;
        continue;
      }
    }

    if (remaining > 0 && (char === " " || char === "\u00a0" || char === "\t")) {
      remaining -= 1;
      continue;
    }

    result += char;
  }

  return result;
}

function normalizeBbcodeSource(source) {
  const lines = source.replace(/\r/g, "").split("\n");

  while (lines.length > 0 && isVisuallyBlank(lines[0])) {
    lines.shift();
  }

  while (lines.length > 0 && isVisuallyBlank(lines[lines.length - 1])) {
    lines.pop();
  }

  let minIndent = null;
  for (const line of lines) {
    if (isVisuallyBlank(line)) {
      continue;
    }
    const visible = stripMarkupForMeasure(line);
    const indent = (visible.match(/^[ \t\u00a0]*/) || [""])[0].length;
    if (minIndent === null || indent < minIndent) {
      minIndent = indent;
    }
  }

  if (minIndent && minIndent > 0) {
    return lines.map((line) => trimVisibleIndent(line, minIndent)).join("\n");
  }

  return lines.join("\n");
}

function renderBbcodeSplash(target, source) {
  const normalized = normalizeBbcodeSource(source);
  const cleaned = normalized
    .replace(/\[size=[^\]]+\]/gi, "")
    .replace(/\[\/size\]/gi, "")
    .replace(/\[font=[^\]]+\]/gi, "")
    .replace(/\[\/font\]/gi, "")
    .replace(/<span[^>]*>/gi, "")
    .replace(/<\/span>/gi, "")
    .replace(/\[color=([^\]]+)\]/gi, (_, color) => `<span style="color:${color}">`)
    .replace(/\[\/color\]/gi, "</span>");

  target.innerHTML = cleaned;
}

loadSplash();

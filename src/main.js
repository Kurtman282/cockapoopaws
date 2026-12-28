import litter from "./data/litter.json";
import {
  availabilitySentence,
  coatColors,
  countdownParts,
  formatPrice,
  contactPhones,
  isRealEmail,
  isRealPhone,
  mediaUrl,
  phoneTelHref,
  parseHomeDate,
  sexInfo,
  statusInfo,
} from "./model.js";

const GALLERY_FOLDER = "litter";

function el(tag, options = {}) {
  const node = document.createElement(tag);
  if (options.class) node.className = options.class;
  if (options.text != null) node.textContent = options.text;
  if (options.attrs) {
    for (const [key, value] of Object.entries(options.attrs)) {
      if (value === true) node.setAttribute(key, "");
      else if (value !== false && value != null) node.setAttribute(key, String(value));
    }
  }
  for (const child of options.children || []) {
    if (child != null) node.append(child);
  }
  return node;
}

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

function lilyMark() {
  const svg = svgEl("svg", { viewBox: "0 0 88 64", class: "sketch lily-mark", "aria-hidden": "true" });
  svg.append(
    svgEl("path", {
      d: "M10,28 C10,6 74,2 78,26 C82,50 54,62 44,52 C30,62 4,48 10,28 Z",
      fill: "#1f9a4e",
    }),
    svgEl("path", {
      d: "M44,22 C44,34 43,44 42,52",
      fill: "none",
      stroke: "#146b34",
      "stroke-width": "2",
      "stroke-linecap": "round",
    }),
    svgEl("circle", { cx: "30", cy: "20", r: "5", fill: "#f7b7c8" }),
    svgEl("circle", { cx: "42", cy: "14", r: "5", fill: "#f6c9d8" }),
    svgEl("circle", { cx: "54", cy: "20", r: "5", fill: "#f7b7c8" }),
    svgEl("circle", { cx: "42", cy: "22", r: "3.4", fill: "#ffe08a" }),
  );
  return svg;
}

function puppySketch(id) {
  const [fluff, ear, face] = coatColors(id);
  const svg = svgEl("svg", { viewBox: "0 0 200 150", class: "sketch", "aria-hidden": "true" });
  const parts = [
    svgEl("ellipse", { cx: "46", cy: "84", rx: "26", ry: "34", fill: ear }),
    svgEl("ellipse", { cx: "154", cy: "84", rx: "26", ry: "34", fill: ear }),
    svgEl("circle", { cx: "68", cy: "48", r: "22", fill: fluff }),
    svgEl("circle", { cx: "100", cy: "36", r: "24", fill: fluff }),
    svgEl("circle", { cx: "132", cy: "48", r: "22", fill: fluff }),
    svgEl("circle", { cx: "58", cy: "82", r: "26", fill: fluff }),
    svgEl("circle", { cx: "142", cy: "82", r: "26", fill: fluff }),
    svgEl("circle", { cx: "100", cy: "80", r: "40", fill: face }),
    svgEl("circle", { cx: "86", cy: "76", r: "4.2", fill: "#2c3338" }),
    svgEl("circle", { cx: "114", cy: "76", r: "4.2", fill: "#2c3338" }),
    svgEl("ellipse", { cx: "100", cy: "90", rx: "6.5", ry: "4.5", fill: "#2c3338" }),
  ];
  for (const part of parts) svg.append(part);
  const smile = svgEl("path", {
    d: "M88 98 Q100 108 112 98",
    fill: "none",
    stroke: "#2c3338",
    "stroke-width": "2.2",
    "stroke-linecap": "round",
  });
  svg.append(smile);
  return svg;
}

function placeholderFlag() {
  return el("span", { class: "ph-flag", text: "Placeholder" });
}

function showPlaceholder(frame, kind, label, id, emptyTitle) {
  frame.classList.add("is-placeholder");
  frame.classList.remove("has-media");
  frame.replaceChildren();
  frame.setAttribute("role", "img");
  frame.setAttribute("aria-label", `${kind === "video" ? "Video" : "Photo"} placeholder for ${label}`);
  frame.append(placeholderFlag());
  if (kind === "video") {
    frame.append(
      el("div", {
        class: "video-row",
        children: [
          el("span", {
            class: "play-wrap",
            attrs: { "aria-hidden": "true" },
            children: [el("span", { class: "play-triangle" })],
          }),
          el("span", {
            children: [
              el("strong", { class: "ph-title", text: "Video coming soon" }),
              el("small", { class: "ph-sub", text: "A clip will play here." }),
            ],
          }),
        ],
      }),
    );
    return;
  }
  frame.append(
    el("div", {
      class: "ph-stack",
      children: [
        id ? puppySketch(id) : lilyMark(),
        el("p", { class: "ph-title", text: emptyTitle || "Photo coming soon" }),
      ],
    }),
  );
}

function photoFrame({ folder, file, label, tint, sketchId, emptyTitle, className }) {
  const frame = el("div", { class: `frame frame-photo${className ? ` ${className}` : ""}` });
  if (tint) frame.style.setProperty("--tint", tint);
  const src = mediaUrl(folder, file);
  if (!src) {
    showPlaceholder(frame, "photo", label, sketchId, emptyTitle);
    return frame;
  }
  const image = el("img", {
    attrs: { alt: label, src, loading: "lazy", decoding: "async" },
  });
  image.addEventListener("error", () => {
    showPlaceholder(frame, "photo", label, sketchId, emptyTitle);
    const extra = el("p", { class: "ph-sub", text: "That photo file did not load." });
    frame.querySelector(".ph-stack")?.append(extra);
  });
  frame.classList.add("has-media");
  frame.append(image);
  return frame;
}

function videoFrame({ folder, file, label }) {
  const frame = el("div", { class: "frame frame-video" });
  const src = mediaUrl(folder, file);
  if (!src) {
    showPlaceholder(frame, "video", label);
    return frame;
  }
  const video = el("video", {
    attrs: { controls: true, playsinline: true, muted: true, preload: "metadata" },
  });
  video.muted = true;
  video.setAttribute("aria-label", `${label} video`);
  video.src = src;
  video.addEventListener("loadedmetadata", () => {
    if (video.videoWidth > 0 && video.videoHeight > 0) {
      frame.style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`;
    }
  });
  video.addEventListener("error", () => {
    showPlaceholder(frame, "video", label);
    const sub = frame.querySelector(".ph-sub");
    if (sub) sub.textContent = "That video file did not play. An MP4 usually works best.";
  });
  frame.classList.add("has-media");
  frame.append(video);
  return frame;
}

function renderLitterIntro() {
  const box = document.querySelector("#litter-intro");
  if (!box) return;
  const paragraphs = (Array.isArray(litter.litterIntro) ? litter.litterIntro : [])
    .map((paragraph) => String(paragraph || "").trim())
    .filter(Boolean);
  box.replaceChildren(...paragraphs.map((paragraph) => el("p", { text: paragraph })));
}

function renderPuppies(puppies) {
  const grid = document.querySelector("#puppy-grid");
  const lead = document.querySelector("#litter-lead");
  if (lead) lead.textContent = availabilitySentence(puppies);
  if (!grid) return;
  grid.replaceChildren();
  for (const puppy of puppies) {
    const name = String(puppy.name || "Puppy").trim();
    const sex = sexInfo(puppy.sex);
    const status = statusInfo(puppy.status);
    const [, , face] = coatColors(puppy.id);
    const photoFiles =
      Array.isArray(puppy.photos) && puppy.photos.length ? puppy.photos : [puppy.photo];
    const photoLabels = Array.isArray(puppy.photoLabels) ? puppy.photoLabels : [];
    const puppyPhotos = photoFiles
      .map((file, index) => ({
        src: mediaUrl(puppy.id, file),
        alt: `${name}, a cockapoo puppy`,
        label: String(photoLabels[index] || "").trim(),
      }))
      .filter((photo) => photo.src);
    const photoCarousel = puppyPhotos.length
      ? mediaCarousel({
          photos: puppyPhotos,
          name,
          startIndex: puppyPhotos.length - 1,
          variant: "puppy",
        })
      : photoFrame({
          folder: puppy.id,
          file: "",
          label: `${name}, a cockapoo puppy`,
          tint: face,
          sketchId: puppy.id,
        });
    const reserved = String(puppy.status || "").trim().toLowerCase() === "reserved";
    if (reserved) {
      const stage = photoCarousel.querySelector(".media-carousel-stage") || photoCarousel;
      stage.append(
        el("span", {
          class: "reserved-badge",
          text: "Reserved",
          attrs: { "aria-label": name + " is reserved" },
        }),
      );
    }
    const card = el("article", {
      class: "puppy",
      attrs: { id: `puppy-${puppy.id}` },
      children: [
        photoCarousel,
        videoFrame({
          folder: puppy.id,
          file: puppy.video,
          label: name,
        }),
        el("div", {
          class: "puppy-body",
          children: [
            el("h3", { text: name, attrs: { translate: "no" } }),
            el("div", {
              class: "meta",
              children: [
                el("span", { class: `pill ${sex.className}`, text: sex.label }),
                el("span", { class: `pill ${status.className}`, text: status.label }),
              ],
            }),
            String(puppy.blurb || "").trim()
              ? el("p", { class: "blurb", text: String(puppy.blurb).trim() })
              : null,
            el("a", {
              class: "ask",
              text: `Inquire about ${name}`,
              attrs: { href: "#inquire" },
            }),
          ],
        }),
      ],
    });
    card.querySelector(".ask").addEventListener("click", () => {
      const select = document.querySelector("#puppy");
      const option = select ? [...select.options].find((item) => item.value === String(puppy.id)) : null;
      if (select) select.value = option && !option.disabled ? String(puppy.id) : "";
    });
    grid.append(card);
  }
}

function rolePillClass(role) {
  const value = String(role || "").trim().toLowerCase();
  if (value === "mom" || value === "girl") return "sex-girl";
  if (value === "dad" || value === "boy") return "sex-boy";
  return "sex-unknown";
}

function parentPhotoList(parent) {
  return (Array.isArray(parent.photos) ? parent.photos : [])
    .map((photo) => ({
      src: mediaUrl(parent.folder, photo?.file),
      alt: String(photo?.alt || "").trim(),
    }))
    .filter((photo) => photo.src);
}

function emptyParentPhoto(folder, label) {
  return photoFrame({
    folder,
    file: "",
    label,
    tint: "#f6e2d2",
    emptyTitle: "Photo coming soon",
    className: "frame-parent",
  });
}

function renderParentsFeature() {
  const slot = document.querySelector("#parents-feature");
  if (!slot) return;
  const feature = litter.parentsFeature || {};
  const caption = String(feature.caption || "").trim();
  const photos =
    Array.isArray(feature.photos) && feature.photos.length
      ? feature.photos
      : [{ file: feature.file, alt: feature.alt, width: 768, height: 1024 }];
  const figure = el("figure", { class: "parents-feature" });
  const row = el("div", { class: "parents-feature-photos" });
  for (const photo of photos) {
    const alt = String(photo?.alt || feature.alt || "Lola and Jude").trim();
    const src = mediaUrl(feature.folder, photo?.file);
    if (!src) {
      row.append(emptyParentPhoto(feature.folder, alt));
      continue;
    }
    const attrs = { alt, src, decoding: "async" };
    if (photo?.width) attrs.width = String(photo.width);
    if (photo?.height) attrs.height = String(photo.height);
    const image = el("img", { attrs });
    image.addEventListener("error", () => {
      image.replaceWith(emptyParentPhoto(feature.folder, alt));
    });
    row.append(image);
  }
  figure.append(row);
  if (caption) figure.append(el("figcaption", { text: caption }));
  slot.replaceChildren(figure);
}

function renderParents(parents) {
  const grid = document.querySelector("#parent-grid");
  if (!grid) return;
  grid.replaceChildren();
  for (const parent of parents || []) {
    const name = String(parent.name || "Parent").trim();
    const heading = String(parent.heading || `Meet ${name}`).trim();
    const role = String(parent.role || "").trim();
    const weight = String(parent.weight || "").trim();
    const photos = parentPhotoList(parent);
    const photoSlot = el("div", { class: "parent-photo" });
    const thumbs = el("div", { class: "parent-thumbs" });

    const showMain = (index) => {
      const photo = photos[index];
      if (!photo) {
        photoSlot.replaceChildren(emptyParentPhoto(parent.folder, name));
        return;
      }
      const image = el("img", {
        attrs: {
          alt: photo.alt || name,
          src: photo.src,
          width: "768",
          height: "1024",
          decoding: "async",
        },
      });
      image.addEventListener("error", () => {
        photoSlot.replaceChildren(emptyParentPhoto(parent.folder, photo.alt || name));
        const extra = el("p", { class: "ph-sub", text: "That photo file did not load." });
        photoSlot.querySelector(".ph-stack")?.append(extra);
      });
      photoSlot.replaceChildren(image);
      thumbs.querySelectorAll(".parent-thumb").forEach((button, buttonIndex) => {
        const selected = buttonIndex === index;
        button.classList.toggle("is-selected", selected);
        button.setAttribute("aria-pressed", String(selected));
      });
    };

    if (photos.length > 1) {
      photos.forEach((photo, index) => {
        const button = el("button", {
          class: "parent-thumb",
          attrs: {
            type: "button",
            "aria-pressed": "false",
            "aria-label": `Show photo ${index + 1} of ${name}`,
          },
          children: [el("img", { attrs: { src: photo.src, alt: "", width: "72", height: "96" } })],
        });
        button.addEventListener("click", () => showMain(index));
        thumbs.append(button);
      });
    }

    const stats = [];
    if (role) stats.push(el("span", { class: `pill ${rolePillClass(role)}`, text: role }));
    if (weight) {
      stats.push(
        el("span", {
          class: "pill weight-pill",
          children: [
            el("span", { class: "weight-kicker", text: "Weight" }),
            el("span", { text: weight }),
          ],
        }),
      );
    }

    const paragraphs = (Array.isArray(parent.paragraphs) ? parent.paragraphs : [])
      .map((paragraph) => String(paragraph || "").trim())
      .filter(Boolean)
      .map((paragraph) => el("p", { text: paragraph }));
    const id = String(parent.id || "")
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "");
    const card = el("article", {
      class: "parent-card",
      attrs: id ? { id: `parent-${id}` } : {},
      children: [
        photoSlot,
        photos.length > 1 ? thumbs : null,
        videoFrame({ folder: parent.videoFolder || parent.folder, file: parent.video, label: name }),
        el("div", {
          class: "parent-body",
          children: [
            el("h3", { text: heading, attrs: { translate: "no" } }),
            stats.length ? el("div", { class: "meta", children: stats }) : null,
            ...paragraphs,
          ],
        }),
      ],
    });
    showMain(0);
    grid.append(card);
  }
}

function renderFamilyPhoto() {
  const slot = document.querySelector("#family-photo");
  if (!slot) return;
  const alt = "The Lindmark Family";
  const src = mediaUrl("family", litter.familyPhoto);
  const showFallback = () => {
    slot.replaceChildren(
      photoFrame({
        folder: "family",
        file: "",
        label: alt,
        tint: "#e7f4ea",
        sketchId: "",
        emptyTitle: "Family photo coming soon",
        className: "frame-family",
      }),
    );
  };
  if (!src) {
    showFallback();
    return;
  }
  const image = el("img", {
    class: "family-photo",
    attrs: {
      alt,
      src,
      width: "499",
      height: "550",
      decoding: "async",
    },
  });
  image.addEventListener("error", showFallback);
  slot.replaceChildren(image);
}

function mediaCarousel({ photos, name, startIndex = 0, variant = "gallery" }) {
  const root = el("div", {
    class: `media-carousel media-carousel-${variant}`,
    attrs: {
      role: "region",
      "aria-roledescription": "carousel",
      "aria-label": `${name} photos`,
    },
  });
  if (!photos.length) return root;

  let index = Math.min(Math.max(startIndex, 0), photos.length - 1);
  const stage = el("div", { class: "media-carousel-stage" });
  const viewport = el("div", { class: "media-carousel-viewport" });
  const image = el("img", {
    attrs: { alt: photos[index].alt || name, decoding: "async", draggable: "false" },
  });
  const video = el("video", {
    attrs: { controls: true, playsinline: true, muted: true, preload: "metadata" },
  });
  video.muted = true;
  video.hidden = true;
  const caption = el("p", { class: "media-carousel-caption" });
  const status = el("p", {
    class: "media-carousel-status",
    attrs: { "aria-live": "polite" },
  });
  viewport.append(image, video);
  stage.append(viewport);

  const prev = el("button", {
    class: "media-carousel-nav media-carousel-prev",
    text: "‹",
    attrs: { type: "button", "aria-label": `Previous ${name} photo` },
  });
  const next = el("button", {
    class: "media-carousel-nav media-carousel-next",
    text: "›",
    attrs: { type: "button", "aria-label": `Next ${name} photo` },
  });
  if (photos.length > 1) stage.append(prev, next);

  const dots = el("div", { class: "media-carousel-dots", attrs: { role: "tablist", "aria-label": `${name} photo choices` } });
  const thumbs = el("div", { class: "media-carousel-thumbs" });

  const show = (nextIndex) => {
    index = (nextIndex + photos.length) % photos.length;
    const photo = photos[index];
    if (!video.paused) video.pause();
    if (photo.kind === "video") {
      image.hidden = true;
      video.hidden = false;
      if (video.getAttribute("src") !== photo.src) video.src = photo.src;
      video.muted = true;
      video.setAttribute("aria-label", photo.alt || `${name} video`);
    } else {
      video.hidden = true;
      video.removeAttribute("src");
      image.hidden = false;
      image.src = photo.src;
      image.alt = photo.alt || name;
    }
    const label = photo.label || "";
    caption.textContent = label;
    caption.hidden = !label;
    status.textContent = `${label ? `${label}, ` : ""}photo ${index + 1} of ${photos.length}`;
    dots.querySelectorAll("button").forEach((button, buttonIndex) => {
      const selected = buttonIndex === index;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-selected", String(selected));
    });
    thumbs.querySelectorAll("button").forEach((button, buttonIndex) => {
      const selected = buttonIndex === index;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  };

  if (photos.length > 1) {
    photos.forEach((photo, photoIndex) => {
      const dot = el("button", {
        class: "media-carousel-dot",
        attrs: {
          type: "button",
          role: "tab",
          "aria-label": photo.label ? `Show ${photo.label}` : `Show photo ${photoIndex + 1} of ${name}`,
          "aria-selected": "false",
        },
      });
      dot.addEventListener("click", () => show(photoIndex));
      dots.append(dot);

      const thumbLabel = photo.label || `photo ${photoIndex + 1}`;
      const thumb = el("button", {
        class: "media-carousel-thumb",
        attrs: {
          type: "button",
          "aria-pressed": "false",
          "aria-label": `Show ${thumbLabel} of ${name}`,
        },
        children: [
          photo.kind === "video"
            ? el("video", {
                attrs: {
                  src: photo.src,
                  muted: true,
                  playsinline: true,
                  preload: "metadata",
                  "aria-hidden": "true",
                },
              })
            : el("img", {
                attrs: { src: photo.src, alt: "", loading: "lazy", decoding: "async", draggable: "false" },
              }),
        ],
      });
      thumb.addEventListener("click", () => show(photoIndex));
      thumbs.append(thumb);
    });
    prev.addEventListener("click", () => show(index - 1));
    next.addEventListener("click", () => show(index + 1));
  }

  let startX = 0;
  let startY = 0;
  let tracking = false;
  viewport.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (photos[index]?.kind === "video") {
      const rect = viewport.getBoundingClientRect();
      if (event.clientY > rect.bottom - 56) return;
    }
    tracking = true;
    startX = event.clientX;
    startY = event.clientY;
  });
  viewport.addEventListener("pointerup", (event) => {
    if (!tracking || photos.length < 2) {
      tracking = false;
      return;
    }
    tracking = false;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    show(dx < 0 ? index + 1 : index - 1);
  });
  viewport.addEventListener("pointercancel", () => {
    tracking = false;
  });

  root.tabIndex = 0;
  root.addEventListener("keydown", (event) => {
    if (photos.length < 2) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      show(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      show(index + 1);
    }
  });

  root.append(stage, caption, status);
  if (photos.length > 1) root.append(dots, thumbs);
  show(index);
  return root;
}

function renderAlbum({ titleId, photosId, group, folder, fallbackTitle, fallbackAlt }) {
  const title = document.querySelector(titleId);
  const photos = document.querySelector(photosId);
  if (title) title.textContent = String(group?.title || fallbackTitle).trim() || fallbackTitle;
  if (!photos) return;
  const mediaFolder = String(group?.folder || folder);
  const items = Array.isArray(group?.photos) ? group.photos : [];
  const albumPhotos = items
    .map((photo) => ({
      src: mediaUrl(mediaFolder, photo?.file),
      alt: String(photo?.alt || fallbackAlt).trim(),
      label: "",
    }))
    .filter((photo) => photo.src);
  photos.replaceChildren();
  if (!albumPhotos.length) return;
  photos.append(
    mediaCarousel({
      photos: albumPhotos,
      name: String(group?.title || fallbackTitle).trim() || fallbackTitle,
      startIndex: 0,
      variant: "gallery",
    }),
  );
}

function renderWholeLitter(group) {
  renderAlbum({
    titleId: "#whole-litter-title",
    photosId: "#whole-litter-photos",
    group,
    folder: GALLERY_FOLDER,
    fallbackTitle: "The Whole Litter",
    fallbackAlt: "The whole litter snuggled together in a holiday basket",
  });
}

function renderQuietCuddles(group) {
  renderAlbum({
    titleId: "#quiet-cuddles-title",
    photosId: "#quiet-cuddles-photos",
    group,
    folder: "gallery/quiet-cuddles",
    fallbackTitle: "Quiet Cuddles",
    fallbackAlt: "Puppies cuddled together",
  });
}

function renderBestFace(group) {
  renderAlbum({
    titleId: "#best-face-title",
    photosId: "#best-face-photos",
    group,
    folder: "gallery/best-face",
    fallbackTitle: "Best Face",
    fallbackAlt: "A puppy portrait",
  });
}

function renderDayInTheLife(group) {
  const title = document.querySelector("#a-day-in-the-life-title");
  const box = document.querySelector("#a-day-in-the-life-videos");
  if (title) title.textContent = String(group?.title || "A Day in the Life").trim() || "A Day in the Life";
  if (!box) return;
  const folder = String(group?.folder || "gallery/a-day-in-the-life");
  const items = Array.isArray(group?.videos) ? group.videos : [];
  const videos = items
    .map((item, itemIndex) => ({
      src: mediaUrl(folder, item?.file),
      alt: String(item?.label || "A Day in the Life").trim() || "A Day in the Life",
      label: items.length > 1 ? `Video ${itemIndex + 1}` : "",
      kind: "video",
    }))
    .filter((item) => item.src);
  box.replaceChildren();
  if (!videos.length) return;
  if (videos.length === 1) {
    box.append(videoFrame({ folder, file: items[0]?.file, label: videos[0].alt }));
    return;
  }
  box.append(
    mediaCarousel({
      photos: videos,
      name: String(group?.title || "A Day in the Life").trim() || "A Day in the Life",
      startIndex: 0,
      variant: "gallery",
    }),
  );
}

function renderGallery(items) {
  const grid = document.querySelector("#gallery-grid");
  if (!grid) return;
  grid.replaceChildren();
  if (!Array.isArray(items) || items.length === 0) {
    grid.remove();
    return;
  }
  items.forEach((item, index) => {
    const caption = String(item.caption || `Litter ${item.type || "photo"}`).trim();
    const kind = String(item.type || "photo").toLowerCase() === "video" ? "video" : "photo";
    const frame =
      kind === "video"
        ? videoFrame({ folder: GALLERY_FOLDER, file: item.file, label: caption })
        : photoFrame({
            folder: GALLERY_FOLDER,
            file: item.file,
            label: caption,
            tint: "#e7f4ea",
            sketchId: "",
          });
    const figure = el("figure", {
      class: "shot",
      children: [frame, el("figcaption", { text: caption })],
    });
    figure.style.animationDelay = `${index * 40}ms`;
    grid.append(figure);
  });
}

function renderFacts() {
  const price = formatPrice(litter.price) || "Price to be announced";
  const ready = Boolean(parseHomeDate(litter.goHomeDate));
  const priceNode = document.querySelector("#price-value");
  const dateNode = document.querySelector("#date-value");
  const factPrice = document.querySelector("#fact-price");
  const factDate = document.querySelector("#fact-date");
  const factLabel = document.querySelector("#fact-label");
  const factLitter = document.querySelector("#fact-litter");
  const sentence = document.querySelector("#home-sentence");
  const footerNote = document.querySelector("#footer-note");
  if (priceNode) priceNode.textContent = price;
  if (dateNode) dateNode.textContent = ready ? "Ready on Valentine's Day, February 14, 2027" : "Date to be announced";
  if (factPrice) factPrice.textContent = price;
  if (factDate) factDate.textContent = ready ? "Valentine's Day, February 14, 2027" : "Date to be announced";
  if (factLabel) factLabel.textContent = "Ready";
  const girls = litter.puppies.filter((puppy) => sexInfo(puppy.sex).label === "Girl").length;
  const boys = litter.puppies.filter((puppy) => sexInfo(puppy.sex).label === "Boy").length;
  if (factLitter) factLitter.textContent = `${girls} girls, ${boys} boys`;
  if (sentence) {
    sentence.textContent = ready
      ? `They will be ready on Valentine's Day, February 14, 2027. Each puppy is ${price}.`
      : `The ready date isn't set yet. Each puppy is ${price}.`;
  }
  if (footerNote) {
    footerNote.textContent = ready
      ? "Five cockapoos. Ready on Valentine's Day, February 14, 2027."
      : "Five cockapoos. The ready date isn't set yet.";
  }
}

function startCountdown() {
  const days = document.querySelector("#cd-days");
  const hours = document.querySelector("#cd-hours");
  const minutes = document.querySelector("#cd-minutes");
  const seconds = document.querySelector("#cd-seconds");
  const kicker = document.querySelector("#cd-kicker");
  const note = document.querySelector("#cd-note");
  const live = document.querySelector("#cd-live");
  const ticks = document.querySelector("#cd-ticks");
  const target = parseHomeDate(litter.goHomeDate);
  let lastSpokenMinute = null;

  if (!target) {
    if (ticks) ticks.hidden = true;
    if (kicker) kicker.textContent = "Ready date";
    if (note) note.textContent = "The ready date isn't set yet.";
    return;
  }

  const tick = () => {
    const parts = countdownParts(target, new Date());
    if (parts.done) {
      if (ticks) ticks.hidden = true;
      if (kicker) kicker.textContent = "Ready on Valentine's Day";
      if (note) note.textContent = "These puppies are ready for their new homes.";
      if (live) live.textContent = "Ready on Valentine's Day. These puppies are ready for their new homes.";
      return;
    }
    if (days) days.textContent = String(parts.days);
    if (hours) hours.textContent = String(parts.hours).padStart(2, "0");
    if (minutes) minutes.textContent = String(parts.minutes).padStart(2, "0");
    if (seconds) seconds.textContent = String(parts.seconds).padStart(2, "0");
    if (note) note.textContent = "Ready on Valentine's Day, February 14, 2027. The clock uses your time zone.";
    if (live && parts.minutes !== lastSpokenMinute) {
      lastSpokenMinute = parts.minutes;
      live.textContent = `${parts.days} days, ${parts.hours} hours, and ${parts.minutes} minutes until they are ready on Valentine's Day, February 14, 2027.`;
    }
  };

  tick();
  window.setInterval(tick, 1000);
}

function placeholderValue(kind, value) {
  const row = el("div", { class: "contact-row" });
  row.append(el("span", { class: "contact-label", text: kind }));
  row.append(el("span", { class: "ph-chip", text: "Placeholder" }));
  row.append(el("span", { class: "ph-value", text: String(value), attrs: { translate: "no" } }));
  return row;
}

function phoneContact(phones) {
  const real = phones.filter((phone) => isRealPhone(phone));
  if (!real.length) return placeholderValue("Phone", phones[0] || "[your phone number]");
  const row = el("div", { class: "contact-row" });
  row.append(el("span", { class: "contact-label", text: "Phone" }));
  for (const phone of real) {
    row.append(
      el("a", {
        class: "real-value",
        text: phone,
        attrs: { href: phoneTelHref(phone) },
      }),
    );
  }
  return row;
}

function emailContact(email) {
  if (!isRealEmail(email)) return placeholderValue("Email", email || "[your email address]");
  const row = el("div", { class: "contact-row" });
  row.append(el("span", { class: "contact-label", text: "Email" }));
  row.append(
    el("a", {
      class: "real-value",
      text: email,
      attrs: { href: `mailto:${email}` },
    }),
  );
  return row;
}

function renderFooterContact(phones, email) {
  const slot = document.querySelector("#footer-contact");
  if (!slot) return;
  const links = [];
  for (const phone of phones.filter((item) => isRealPhone(item))) {
    links.push(el("a", { text: phone, attrs: { href: phoneTelHref(phone) } }));
  }
  if (isRealEmail(email)) {
    links.push(el("a", { text: email, attrs: { href: `mailto:${email}` } }));
  }
  slot.replaceChildren(...links);
}

function renderContact() {
  const card = document.querySelector("#contact-card");
  const lead = document.querySelector("#inquire-lead");
  const phones = contactPhones(litter.contact);
  const email = String(litter.contact?.email ?? "").trim();
  const phoneReal = phones.some((phone) => isRealPhone(phone));
  const emailReal = isRealEmail(email);
  if (lead) {
    lead.textContent = "Send a note and it is emailed to the family. Nothing is stored on this website.";
  }
  renderFooterContact(phones, email);
  if (!card) return;
  let note = "Call, text, or send a note. The family can write back.";
  if (!phoneReal && !emailReal) note = "These are placeholders, not a working phone or email yet.";
  else if (!emailReal) note = "The email is still a placeholder. Please call or text.";
  else if (!phoneReal) note = "The phone number is still a placeholder.";
  card.replaceChildren(
    el("h3", { text: "Phone and email" }),
    el("p", { class: "contact-note", text: note }),
    phoneContact(phones),
    emailContact(email),
  );
}

function fillPuppySelect(puppies) {
  const select = document.querySelector("#puppy");
  if (!select) return;
  const current = select.value;
  select.replaceChildren(el("option", { text: "Not sure yet", attrs: { value: "" } }));
  for (const puppy of puppies) {
    const state = String(puppy.status || "").trim().toLowerCase();
    const label = String(puppy.name || puppy.id);
    const taken = state === "reserved" || state === "sold";
    select.append(
      el("option", {
        text: state === "reserved" ? label + " (Reserved)" : state === "sold" ? label + " (Sold)" : label,
        attrs: { value: String(puppy.id), disabled: taken },
      }),
    );
  }
  if ([...select.options].some((option) => option.value === current && !option.disabled)) select.value = current;
}

function puppyLabel(id) {
  const puppy = litter.puppies.find((item) => String(item.id) === id);
  return puppy ? String(puppy.name) : "Not sure yet";
}

function showErrors(errors) {
  const box = document.querySelector("#inquiry-errors");
  if (!box) return;
  box.replaceChildren();
  if (!errors.length) {
    box.hidden = true;
    return;
  }
  box.hidden = false;
  const list = el("ul");
  for (const error of errors) list.append(el("li", { text: error }));
  box.append(el("p", { text: "A few things are still needed:" }), list);
}

function showInquirySuccess() {
  const result = document.querySelector("#inquiry-result");
  if (!result) return;
  result.replaceChildren(
    el("p", {
      class: "form-success",
      text: "Thank you! Your inquiry was sent. We'll reach out soon to set up a call.",
    }),
  );
}

function showInquiryFailure() {
  const result = document.querySelector("#inquiry-result");
  if (!result) return;
  result.replaceChildren(
    el("p", {
      class: "form-errors",
      children: [
        "That note didn't send. Please call ",
        el("a", { text: "(405) 318-4907", attrs: { href: "tel:+14053184907" } }),
        " / ",
        el("a", { text: "(405) 416-4048", attrs: { href: "tel:+14054164048" } }),
        " or email ",
        el("a", {
          text: "aubrey@lindmarkcompanies.com",
          attrs: { href: "mailto:aubrey@lindmarkcompanies.com" },
        }),
        " directly.",
      ],
    }),
  );
}

function inquiryAccepted(data) {
  return data?.success === true || data?.success === "true";
}

function renderCallSlots() {
  const note = document.querySelector("#call-note");
  const box = document.querySelector("#call-slots");
  if (!box) return;
  const zone = String(litter.callTimezone || "").trim();
  if (note) {
    const open = "These are the times the family has open.";
    note.textContent = zone ? `${open} Times are ${zone}.` : open;
  }
  const slots = (Array.isArray(litter.callSlots) ? litter.callSlots : [])
    .map((slot) => String(slot || "").trim())
    .filter(Boolean);
  const choices = [...slots, "Another time works better"];
  box.replaceChildren();
  choices.forEach((label, index) => {
    const id = `call-slot-${index}`;
    const input = el("input", {
      attrs: { type: "radio", name: "callTime", id, value: label },
    });
    if (index === 0) input.required = true;
    box.append(
      el("label", {
        class: "call-slot",
        attrs: { for: id },
        children: [input, el("span", { text: label })],
      }),
    );
  });
}

function setupForm() {
  const form = document.querySelector("#inquiry");
  if (!form) return;
  let sending = false;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending) return;
    const name = form.visitorName.value.trim();
    const email = form.visitorEmail.value.trim();
    const phone = form.visitorPhone.value.trim();
    const puppyId = form.puppy.value;
    const callTime = String(form.callTime?.value || "").trim();
    const message = form.visitorMessage.value.trim();
    const errors = [];
    if (!name) errors.push("Please add your name.");
    if (!email) errors.push("Please add your email.");
    else if (!isRealEmail(email)) errors.push("That email doesn't look complete.");
    if (!callTime) errors.push("Please choose a time for a quick call.");
    if (!message) errors.push("Please write a short message.");
    showErrors(errors);
    if (errors.length) {
      document.querySelector("#inquiry-result")?.replaceChildren();
      return;
    }
    const puppy = puppyLabel(puppyId);
    const submit = form.querySelector("button[type='submit']");
    sending = true;
    if (submit) submit.disabled = true;
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: "037707df-073a-4a23-a27b-7ab45f276c50",
          subject: `Cockapoo Paws inquiry - ${puppy}`,
          from_name: "Cockapoo Paws Website",
          replyto: email,
          name,
          email,
          phone,
          puppy,
          "preferred call time": callTime,
          message,
          botcheck: Boolean(form.querySelector("[name='_honey']")?.value),
        }),
      });
      const data = await response.json().catch(() => null);
      if (response.ok && inquiryAccepted(data)) {
        showInquirySuccess();
      } else {
        throw new Error("Inquiry was not accepted.");
      }
    } catch {
      showInquiryFailure();
    } finally {
      sending = false;
      if (submit) submit.disabled = false;
    }
  });
}

function setupNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#nav");
  if (!toggle || !nav) return;
  const close = () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = "Menu";
  };
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Menu";
  });
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) close();
  });
  document.addEventListener("click", (event) => {
    if (!nav.classList.contains("is-open")) return;
    if (event.target.closest("#nav") || event.target.closest(".nav-toggle")) return;
    close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });
}

renderFacts();
renderLitterIntro();
renderPuppies(litter.puppies);
renderFamilyPhoto();
renderParentsFeature();
renderParents(litter.parents);
renderWholeLitter(litter.wholeLitter);
renderQuietCuddles(litter.quietCuddles);
renderDayInTheLife(litter.aDayInTheLife);
renderBestFace(litter.bestFace);
renderGallery(litter.gallery);
renderContact();
fillPuppySelect(litter.puppies);
renderCallSlots();
setupForm();
setupNav();
startCountdown();

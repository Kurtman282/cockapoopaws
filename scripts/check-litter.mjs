import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  isRealEmail,
  isRealPhone,
  parseHomeDate,
  safeFile,
  safeFolder,
  safeFolderPath,
} from "../src/model.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataPath = path.join(root, "src", "data", "litter.json");
const errors = [];
const notes = [];

function readJson() {
  let text;
  try {
    text = fs.readFileSync(dataPath, "utf8");
  } catch {
    errors.push("Could not find src/data/litter.json.");
    return null;
  }
  try {
    return JSON.parse(text);
  } catch (error) {
    errors.push(
      `src/data/litter.json is not valid. Look for a missing comma or a quote that was left open. ${error.message}`,
    );
    return null;
  }
}

function checkMedia(kind, folder, file, label) {
  if (typeof file !== "string") {
    errors.push(`${label} ${kind} must be a file name inside quotes, or "" for a placeholder.`);
    return;
  }
  if (!file.trim()) return;
  if (!safeFile(file)) {
    errors.push(
      `${label} ${kind} should be only the file name, like liv.jpg. It cannot include a folder or "..".`,
    );
    return;
  }
  const full = path.join(root, "public", "media", folder, file);
  if (!fs.existsSync(full)) {
    notes.push(`${label}: public/media/${folder}/${file} is not in the folder yet, so the placeholder will show.`);
  }
}

const data = readJson();

if (data) {
  if (typeof data.price !== "number" || !Number.isFinite(data.price) || data.price < 0) {
    errors.push('price must be a number without a dollar sign, such as 6000.');
  }
  if (!parseHomeDate(data.goHomeDate)) {
    errors.push('goHomeDate must be a real day written as year-month-day, such as "2027-02-14".');
  }
  if (typeof data.goHomeLabel !== "string" || !data.goHomeLabel.trim()) {
    errors.push("goHomeLabel needs a short name for the day, such as \"Valentine's Day\".");
  }

  const phones = Array.isArray(data.contact?.phones)
    ? data.contact.phones
    : typeof data.contact?.phone === "string"
      ? [data.contact.phone]
      : [];
  const email = data.contact?.email;
  if (phones.length === 0) {
    errors.push('contact.phones needs at least one number, such as "(405) 318-4907".');
  } else {
    phones.forEach((phone, index) => {
      if (typeof phone !== "string" || !phone.trim()) {
        errors.push(`Phone ${index + 1} needs the number inside quotes.`);
      } else if (!isRealPhone(phone)) {
        notes.push(`Phone ${index + 1} is still a placeholder, so the page will mark it that way.`);
      }
    });
  }
  if (typeof email !== "string" || !email.trim()) {
    errors.push('contact.email is missing. Use "[your email address]" until you have one.');
  } else if (!isRealEmail(email)) {
    notes.push("Email is still a placeholder, so the page will mark it that way.");
  }

  if (data.callTimezone != null && typeof data.callTimezone !== "string") {
    errors.push('callTimezone should be words in quotes, such as "Mountain Time", or "".');
  }
  if (!Array.isArray(data.callSlots) || data.callSlots.length === 0) {
    errors.push("callSlots needs at least one time the family is free for a quick call.");
  } else {
    data.callSlots.forEach((slot, index) => {
      if (typeof slot !== "string" || !slot.trim()) {
        errors.push(`Call time ${index + 1} needs words inside quotes.`);
      }
    });
  }

  if (typeof data.familyPhoto !== "string") {
    errors.push('familyPhoto must be a file name inside quotes, or "" until the About us picture is ready.');
  } else {
    const familyDir = path.join(root, "public", "media", "family");
    if (!fs.existsSync(familyDir)) notes.push("Create public/media/family/ for the About us photo.");
    checkMedia("photo", "family", data.familyPhoto, "Family photo");
  }

  const feature = data.parentsFeature;
  if (!feature || typeof feature !== "object" || Array.isArray(feature)) {
    errors.push("parentsFeature needs the shared photo of the parents, with folder, file, alt, and caption.");
  } else {
    const featureFolder = safeFolderPath(feature.folder);
    if (!featureFolder) {
      errors.push('parentsFeature.folder should be a folder such as "parents", with no ".." .');
    }
    if (typeof feature.file !== "string") {
      errors.push('parentsFeature.file must be a file name inside quotes, or "" until that photo is ready.');
    } else if (feature.file.trim()) {
      if (typeof feature.alt !== "string" || !feature.alt.trim()) {
        errors.push("parentsFeature needs alt text describing the photo.");
      }
      if (featureFolder) checkMedia("photo", featureFolder, feature.file, "Lola and Jude");
    }
    if (typeof feature.caption !== "string") {
      errors.push("parentsFeature needs a caption inside quotes. Use \"\" if you do not want one.");
    }
    if (feature.photos != null) {
      if (!Array.isArray(feature.photos) || feature.photos.length === 0) {
        errors.push("parentsFeature.photos needs the together photos, each with a file and alt text.");
      } else {
        feature.photos.forEach((photo, index) => {
          const label = `Lola and Jude photo ${index + 1}`;
          if (typeof photo?.alt !== "string" || !photo.alt.trim()) {
            errors.push(`${label} needs alt text inside quotes.`);
          }
          if (featureFolder) checkMedia("photo", featureFolder, photo?.file, label);
        });
      }
    }
  }

  if (!Array.isArray(data.parents)) {
    errors.push("parents must be a list. Lola and Jude each get one block.");
  } else {
    const seenParents = new Set();
    for (const parent of data.parents) {
      const name = typeof parent?.name === "string" && parent.name.trim() ? parent.name.trim() : "A parent";
      const folder = safeFolderPath(parent?.folder);
      const id = safeFolder(parent?.id);
      if (!id) {
        errors.push(`${name} needs an id made of letters, numbers, or dashes.`);
      } else if (seenParents.has(id)) {
        errors.push(`Two parents use the id "${id}". Each id has to be different.`);
      } else {
        seenParents.add(id);
      }
      if (!folder) {
        errors.push(`${name} needs a folder such as parents/lola. It cannot include "..".`);
      } else if (!fs.existsSync(path.join(root, "public", "media", folder))) {
        notes.push(`Create the folder public/media/${folder}/ before adding ${name}'s photos.`);
      }
      if (typeof parent?.heading !== "string" || !parent.heading.trim()) {
        errors.push(`${name} needs a heading, such as "Meet ${name}".`);
      }
      if (typeof parent?.role !== "string") errors.push(`${name} needs a role inside quotes, such as "Mom" or "Dad".`);
      if (parent?.weight != null && typeof parent.weight !== "string") {
        errors.push(`${name} weight should be words in quotes, such as "20-25 lbs", or "".`);
      }
      if (!Array.isArray(parent?.paragraphs) || parent.paragraphs.length === 0) {
        errors.push(`${name} needs a paragraphs list, one string for each paragraph.`);
      } else {
        parent.paragraphs.forEach((paragraph, index) => {
          if (typeof paragraph !== "string" || !paragraph.trim()) {
            errors.push(`${name} paragraph ${index + 1} needs words inside quotes.`);
          }
        });
      }
      if (!Array.isArray(parent?.photos)) {
        errors.push(`${name} needs a photos list. The first photo is the large one. Use [] for a placeholder.`);
      } else if (folder) {
        parent.photos.forEach((photo, index) => {
          const label = `${name} photo ${index + 1}`;
          if (!photo || typeof photo !== "object" || typeof photo.file !== "string") {
            errors.push(`${label} needs a file name inside quotes.`);
            return;
          }
          if (!photo.file.trim()) {
            errors.push(`${label} needs a file name, or remove that photo from the list.`);
            return;
          }
          if (typeof photo.alt !== "string" || !photo.alt.trim()) {
            errors.push(`${label} needs alt text, a short description of the picture.`);
          }
          checkMedia("photo", folder, photo.file, label);
        });
      }
      let videoFolder = folder;
      if (parent?.videoFolder != null && String(parent.videoFolder).trim()) {
        const custom = safeFolderPath(parent.videoFolder);
        if (!custom) errors.push(`${name}'s videoFolder should be a folder such as "Jude", with no "..".`);
        else videoFolder = custom;
      }
      if (videoFolder) checkMedia("video", videoFolder, parent?.video, name);
    }
  }

  if (!Array.isArray(data.litterIntro) || data.litterIntro.length === 0) {
    errors.push("litterIntro needs the paragraphs shown above the puppy cards, one string for each paragraph.");
  } else {
    data.litterIntro.forEach((paragraph, index) => {
      if (typeof paragraph !== "string" || !paragraph.trim()) {
        errors.push(`Litter intro paragraph ${index + 1} needs words inside quotes.`);
      }
    });
  }

  if (!Array.isArray(data.puppies) || data.puppies.length === 0) {
    errors.push("puppies must be a list with at least one puppy.");
  } else {
    const seen = new Set();
    for (const puppy of data.puppies) {
      const name = typeof puppy.name === "string" && puppy.name.trim() ? puppy.name.trim() : "A puppy";
      const folder = safeFolder(puppy.id);
      if (!folder) {
        errors.push(`${name} needs an id made of letters, numbers, or dashes. That id is also the folder name under public/media/.`);
      } else if (seen.has(folder)) {
        errors.push(`Two puppies use the id "${folder}". Each id has to be different.`);
      } else {
        seen.add(folder);
        const dir = path.join(root, "public", "media", folder);
        if (!fs.existsSync(dir)) {
          notes.push(`Create the folder public/media/${folder}/ before adding ${name}'s photos.`);
        }
      }
      if (typeof puppy.name !== "string" || !puppy.name.trim()) errors.push("Every puppy needs a name.");
      if (typeof puppy.blurb !== "string") errors.push(`${name} needs a blurb inside quotes.`);
      if (typeof puppy.sex !== "string" || !puppy.sex.trim()) errors.push(`${name} needs sex set to "Girl" or "Boy".`);
      if (typeof puppy.status !== "string" || !puppy.status.trim()) {
        errors.push(`${name} needs a status.`);
      } else if (!["available", "reserved", "sold"].includes(puppy.status.trim().toLowerCase())) {
        notes.push(`${name}'s status is "${puppy.status}". Use Available, Reserved, or Sold for the colored label.`);
      }
      if (folder) {
        checkMedia("photo", folder, puppy.photo, name);
        if (puppy.photos != null) {
          if (!Array.isArray(puppy.photos) || puppy.photos.length === 0) {
            errors.push(`${name} photos needs a list of photo file names.`);
          } else {
            puppy.photos.forEach((file, index) => {
              checkMedia("photo", folder, file, `${name} photo ${index + 1}`);
            });
          }
        }
        checkMedia("video", folder, puppy.video, name);
      }
    }
  }

  const wholeLitter = data.wholeLitter;
  if (!wholeLitter || typeof wholeLitter !== "object" || Array.isArray(wholeLitter)) {
    errors.push('wholeLitter needs the heading and photos for "The Whole Litter" in the gallery.');
  } else {
    if (typeof wholeLitter.title !== "string" || !wholeLitter.title.trim()) {
      errors.push('wholeLitter.title needs the heading, such as "The Whole Litter".');
    }
    if (!Array.isArray(wholeLitter.photos) || wholeLitter.photos.length === 0) {
      errors.push("wholeLitter.photos needs the whole-litter pictures.");
    } else {
      wholeLitter.photos.forEach((photo, index) => {
        const label = `Whole litter photo ${index + 1}`;
        if (typeof photo?.alt !== "string" || !photo.alt.trim()) {
          errors.push(`${label} needs alt text inside quotes.`);
        }
        checkMedia("photo", "litter", photo?.file, label);
      });
    }
  }

  const quietCuddles = data.quietCuddles;
  if (!quietCuddles || typeof quietCuddles !== "object" || Array.isArray(quietCuddles)) {
    errors.push('quietCuddles needs the heading and photos for "Quiet Cuddles" in the gallery.');
  } else {
    if (typeof quietCuddles.title !== "string" || !quietCuddles.title.trim()) {
      errors.push('quietCuddles.title needs the heading, such as "Quiet Cuddles".');
    }
    const quietFolder = safeFolderPath(quietCuddles.folder);
    if (!quietFolder) {
      errors.push('quietCuddles.folder should be a folder such as "gallery/quiet-cuddles".');
    }
    if (!Array.isArray(quietCuddles.photos) || quietCuddles.photos.length === 0) {
      errors.push("quietCuddles.photos needs the quiet-cuddles pictures, in order.");
    } else if (quietFolder) {
      quietCuddles.photos.forEach((photo, index) => {
        const label = `Quiet cuddles photo ${index + 1}`;
        if (typeof photo?.alt !== "string" || !photo.alt.trim()) {
          errors.push(`${label} needs alt text inside quotes.`);
        }
        checkMedia("photo", quietFolder, photo?.file, label);
      });
    }
  }

  const dayInTheLife = data.aDayInTheLife;
  if (!dayInTheLife || typeof dayInTheLife !== "object" || Array.isArray(dayInTheLife)) {
    errors.push('aDayInTheLife needs the heading and video for "A Day in the Life" in the gallery.');
  } else {
    if (typeof dayInTheLife.title !== "string" || !dayInTheLife.title.trim()) {
      errors.push('aDayInTheLife.title needs the heading, such as "A Day in the Life".');
    }
    const dayFolder = safeFolderPath(dayInTheLife.folder);
    if (!dayFolder) {
      errors.push('aDayInTheLife.folder should be a folder such as "gallery/a-day-in-the-life".');
    }
    if (!Array.isArray(dayInTheLife.videos) || dayInTheLife.videos.length === 0) {
      errors.push("aDayInTheLife.videos needs the A Day in the Life clip.");
    } else if (dayFolder) {
      dayInTheLife.videos.forEach((item, index) => {
        const label = `A Day in the Life video ${index + 1}`;
        checkMedia("video", dayFolder, item?.file, label);
      });
    }
  }

  const bestFace = data.bestFace;
  if (!bestFace || typeof bestFace !== "object" || Array.isArray(bestFace)) {
    errors.push('bestFace needs the heading and photos for "Best Face" in the gallery.');
  } else {
    if (typeof bestFace.title !== "string" || !bestFace.title.trim()) {
      errors.push('bestFace.title needs the heading, such as "Best Face".');
    }
    const faceFolder = safeFolderPath(bestFace.folder);
    if (!faceFolder) {
      errors.push('bestFace.folder should be a folder such as "gallery/best-face".');
    }
    if (!Array.isArray(bestFace.photos) || bestFace.photos.length === 0) {
      errors.push("bestFace.photos needs the Best Face pictures, in order.");
    } else if (faceFolder) {
      bestFace.photos.forEach((photo, index) => {
        const label = `Best Face photo ${index + 1}`;
        if (typeof photo?.alt !== "string" || !photo.alt.trim()) {
          errors.push(`${label} needs alt text inside quotes.`);
        }
        checkMedia("photo", faceFolder, photo?.file, label);
      });
    }
  }

  if (!Array.isArray(data.gallery)) {
    errors.push("gallery must be a list of photo and video frames.");
  } else {
    data.gallery.forEach((item, index) => {
      const label = `Gallery item ${index + 1}`;
      const type = String(item?.type || "").toLowerCase();
      if (type !== "photo" && type !== "video") {
        errors.push(`${label} needs type "photo" or "video".`);
      }
      if (typeof item?.caption !== "string") errors.push(`${label} needs a caption.`);
      checkMedia(type || "file", "litter", item?.file, label);
    });
  }
}

if (errors.length) {
  console.error("Please fix src/data/litter.json:\n");
  for (const error of errors) console.error(`- ${error}`);
  if (notes.length) {
    console.error("\nNotes:");
    for (const note of notes) console.error(`- ${note}`);
  }
  process.exit(1);
}

console.log("src/data/litter.json looks good.");
if (notes.length) {
  console.log("\nNotes:");
  for (const note of notes) console.log(`- ${note}`);
}

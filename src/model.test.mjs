import assert from "node:assert/strict";
import test from "node:test";
import {
  availabilitySentence,
  countdownParts,
  formatHomeDate,
  formatPrice,
  contactPhones,
  isRealEmail,
  isRealPhone,
  phoneTelHref,
  mediaUrl,
  parseHomeDate,
  safeFile,
  statusInfo,
} from "./model.js";

test("formats the litter price and home date", () => {
  assert.equal(formatPrice(6000), "$6,000");
  const date = parseHomeDate("2027-02-14");
  assert.equal(formatHomeDate(date), "February 14, 2027");
  assert.equal(date.getHours(), 0);
  assert.equal(parseHomeDate("2027-02-31"), null);
  assert.equal(parseHomeDate("02-14-2027"), null);
});

test("keeps media paths inside a puppy folder", () => {
  assert.equal(mediaUrl("Liv", "liv.jpg"), "/media/Liv/liv.jpg");
  assert.equal(mediaUrl("Liv", "my pup.jpg"), "/media/Liv/my%20pup.jpg");
  assert.equal(mediaUrl("Liv", ""), "");
  assert.equal(mediaUrl("Liv", "../secret.jpg"), "");
  assert.equal(mediaUrl("Liv", "folder/liv.jpg"), "");
  assert.equal(mediaUrl("../Liv", "liv.jpg"), "");
  assert.equal(mediaUrl("parents/lola", "lola-2.jpg"), "/media/parents/lola/lola-2.jpg");
  assert.equal(mediaUrl("parents/jude", "jude-3.jpg"), "/media/parents/jude/jude-3.jpg");
  assert.equal(mediaUrl("parents/../lola", "lola.jpg"), "");
  assert.equal(safeFile(".."), "");
});

test("treats bracketed contact details as placeholders", () => {
  assert.equal(isRealEmail("[your email address]"), false);
  assert.equal(isRealEmail("family@example.com"), true);
  assert.equal(isRealEmail("not-an-email"), false);
  assert.equal(isRealPhone("[your phone number]"), false);
  assert.equal(isRealPhone("(555) 010-0199"), true);
  assert.equal(isRealPhone("123"), false);
  assert.equal(phoneTelHref("(405) 318-4907"), "tel:+14053184907");
  assert.equal(phoneTelHref("(405) 416-4048"), "tel:+14054164048");
  assert.equal(phoneTelHref("[your phone number]"), "");
  assert.deepEqual(contactPhones({ phones: ["(405) 318-4907", "(405) 416-4048"] }).length, 2);
});

test("counts down to a fixed moment and stops at home day", () => {
  const target = parseHomeDate("2027-02-14");
  const now = new Date(target.getTime() - ((60 * 86400) + (3 * 3600) + (5 * 60) + 9) * 1000);
  assert.deepEqual(countdownParts(target, now), {
    done: false,
    days: 60,
    hours: 3,
    minutes: 5,
    seconds: 9,
  });
  assert.equal(countdownParts(target, new Date(target.getTime() + 1000)).done, true);
});

test("describes the five available puppies", () => {
  const puppies = ["Liv", "Farrah", "Raife", "River", "Rami"].map((name) => ({
    name,
    status: "Available",
  }));
  assert.equal(
    availabilitySentence(puppies),
    "Liv, Farrah, Raife, River, and Rami are the litter. All five are available.",
  );
  puppies[0].status = "Sold";
  puppies[1].status = "Reserved";
  assert.equal(
    availabilitySentence(puppies),
    "Liv, Farrah, Raife, River, and Rami are the litter. 3 of 5 still available.",
  );
  assert.equal(statusInfo("sold").label, "Sold");
  assert.equal(statusInfo("sold").className, "status-sold");
});

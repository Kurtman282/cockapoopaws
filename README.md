# Cockapoo Paws

A website for one litter of cockapoo puppies. Names, prices, blurbs, and which pictures to show all live in one file:

`src/data/litter.json`

Photos and videos live in folders under `public/media/`.

## Add a puppy's photo

1. Open that puppy's folder. Liv's folder is `public/media/Liv/`. The others are `Farrah`, `Raife`, `River`, and `Rami`.
2. Copy the photo into the folder. Name it something simple, such as `liv.jpg`. Use a jpg, png, or webp.
3. Open `src/data/litter.json` and find that puppy.
4. Change `"photo": ""` to `"photo": "liv.jpg"`. Type the file's exact name, including the letters after the dot.
5. Save, then refresh the site. The "Photo coming soon" box becomes the picture.
6. To show the placeholder again, change it back to `"photo": ""`.

Write only the file name. Do not write the folder. `liv.jpg` is right. `public/media/Liv/liv.jpg` is not.

## Add a puppy's video

Use the same folder. An mp4 works best. Change `"video": ""` to `"video": "liv.mp4"`. Leave the quotes empty to keep the "Video coming soon" box.

## Change the words, or mark a puppy reserved or sold

Still in `src/data/litter.json`, on that puppy:

- `blurb` is the short sentence on the card.
- `status` is `Available`, `Reserved`, or `Sold`.

`litterIntro` is the list of paragraphs above the puppy cards. Each line in that list is one plain paragraph. Do not add stars or other marks for bold or italics. The page shows the words as written.

Keep the quotes. Keep a comma after every line except the last line inside a block. If your sentence needs a quotation mark, use a single quote like `she's` rather than a double quote.

## Gallery

The frames in the gallery are the `gallery` list in `src/data/litter.json`. Put those files in `public/media/litter/`.

`wholeLitter` is the pair of pictures under the heading "The Whole Litter". Each photo has a `file` name in `public/media/litter/` and `alt` text. The page shows each picture at its own shape, without cropping it.

`quietCuddles` is the pictures under the heading "Quiet Cuddles", after The Whole Litter. The files live in the folder named by `folder`, such as `public/media/gallery/quiet-cuddles/`. Keep them in numbered order. The page shows each picture at its own shape, without cropping it.

`aDayInTheLife` is the clip under the heading "A Day in the Life". The file lives in the folder named by `folder`, such as `public/media/gallery/a-day-in-the-life/`. The page plays it muted, with controls, at its own shape.

`bestFace` is the pictures under the heading "Best Face", after A Day in the Life. The files live in the folder named by `folder`, such as `public/media/gallery/best-face/`. Keep them in numbered order. The page shows each picture at its own shape, without cropping it.

Each item has:

- `type`: `photo` or `video`
- `file`: the file name, or `""` for a placeholder
- `caption`: the words under the frame

To add another frame, copy one block, paste it after the previous one, and put a comma between them.

## Add the family photo on About us

The About us photo is `public/media/family/lindmark-family.jpg`. The page shows it at its real size, no wider than the file itself.

To use a different picture, put the new file in `public/media/family/` and change `familyPhoto` in `src/data/litter.json` to that file name. Set `familyPhoto` back to `""` to show the "Family photo coming soon" placeholder.

The About us words are in `index.html`, in the section with the heading "Meet the Lindmark Family".

## Meet the Parents

Lola and Jude are the `parents` list in `src/data/litter.json`. The photo of them together is `parentsFeature` in that same file.

The together photo is `public/media/parents/lola-and-jude.jpg`. To use a different one, put the new file in `public/media/parents/` and change `parentsFeature.file` to that file name. `parentsFeature.alt` is the description of the picture. `parentsFeature.caption` is the short line under it, currently `Lola & Jude`.

Each parent has a folder:

- Lola's files live in `public/media/parents/lola/`.
- Jude's files live in `public/media/parents/jude/`.

`photos` is the list of pictures for that parent. The first one is the large photo. Each photo after that is a small picture underneath. A visitor can tap a small picture to see it large. To add another, copy one photo block, paste it after the last one, and put a comma between them. Put the file in that parent's folder. Write only the file name.

Each photo has:

- `file` — the file name, such as `lola-2.jpg`
- `alt` — a short description, such as `Lola, the puppies' mom`

`video` works the same way as a puppy video. An mp4 works best. Leave it as `""` to keep the "Video coming soon" box.

`heading` is the title on the card, such as `Meet Lola`. `paragraphs` are the words under that title, one paragraph per line in the list. `role` is `Mom` or `Dad`. `weight` is the small weight line on the card, such as `20-25 lbs`. Leave `weight` as `""` to hide that line.

## Phone, email, price, and the home date

These are in the same file, near the top.

- `contact.phones` — the phone numbers, one per line in the list. The page turns each one into a tap-to-call link.
- `contact.email` — the address that receives inquiries. The page also shows it as a mail link.
- `price` — dollars for one puppy, with no dollar sign. `6000` means $6,000.
- `goHomeDate` — the day the puppies are ready, as year-month-day. `2027-02-14` is February 14, 2027.
- `goHomeLabel` — the short public name for that day. It is currently `Valentine's Day`.

The inquiry form emails the note to aubrey@lindmarkcompanies.com. The website does not store inquiries.

## Call times

The inquire form shows when you can take a short call. Those openings are the `callSlots` list in `src/data/litter.json`. Weekdays are `Weekdays (Mon-Fri), 11 am - 2 pm MST`. The weekend lines stay, and each one should end with `MST`. Keep the quotes, and keep a comma between each time.

`callTimezone` is the note under those times. It is `Mountain Standard Time (MST)`. The choice "Another time works better" is added by the page, so you do not put it in this list.

## See the site on your computer

Install [Node.js](https://nodejs.org), then in this folder run:

```
npm install
npm run dev
```

Open the address it prints, usually http://127.0.0.1:5173.

If the page breaks after an edit, run:

```
npm run check
```

It will point out a missing comma, a status it does not recognize, or a file name that includes a folder.

To update the live site, save these files and publish the app again the same way it was published the first time.

## Site name and slogan

The name Cockapoo Paws and the line "Raised with love. Blessed with purpose." are written in `index.html`, under the hero and again in the footer.

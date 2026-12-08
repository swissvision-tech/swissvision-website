# Photography: what's needed

The site has **9 photo slots**. Until a file exists, each slot shows a dark blue placeholder labelled with its name.

**To add a photo:** save it as `public/images/<slot-name>.jpg` (`.webp` or `.png` also work), then rebuild or redeploy. No code changes are needed.

- Export at about **2400 px on the long edge**, JPG quality 80–85. Next.js resizes and optimises the image for each device.
- Crop to the aspect ratio listed. Small differences are fine because the image is cropped to fill its frame.

---

## Shared style (append to every prompt)

> Editorial luxury healthcare photography, shot on a full-frame camera with a 50mm lens at f/2. Soft natural window light, warm neutral tones with deep navy accents. Calm, discreet and premium, in the style of a high-end private clinic or a five-star hotel brochure. Realistic skin texture. Black Nigerian subjects, contemporary Lagos/Abuja upscale setting. No text, no logos, no watermarks. Clinician in a well-fitted navy or charcoal tunic or a smart shirt, not a white lab coat.

If your generator has a negative-prompt field, add: `cartoon, illustration, oversaturated, stock-photo smile, harsh flash, cluttered background, distorted hands, extra fingers, text, logo`.

---

| # | File name | Ratio | Where it appears |
|---|---|---|---|
| 1 | `hero.jpg` | 4:5 portrait | Home page, top right (first impression) |
| 2 | `experience.jpg` | 3:4 portrait | Home, "The visit" section |
| 3 | `frames.jpg` | 4:5 portrait | Home, "From prescription to frame" |
| 4 | `service-home-exam.jpg` | 4:3 landscape | Services grid |
| 5 | `service-family.jpg` | 4:3 landscape | Services grid |
| 6 | `service-corporate.jpg` | 4:3 landscape | Services grid and Corporate section |
| 7 | `service-follow-up.jpg` | 4:3 landscape | Services grid |
| 8 | `cta-banner.jpg` | 21:9 ultra-wide | Closing banner (shown darkened behind text) |
| 9 | `clinician-hero.jpg` | 4:5 portrait | Invite-only doctor registration page |

### 1. `hero.jpg` (4:5)
A Nigerian female optometrist in her 30s gently examines the eyes of a well-dressed Nigerian man in his 50s, using a handheld ophthalmoscope. He sits in a designer armchair in a spacious, elegant living room in an upscale Lagos residence. Floor-to-ceiling windows with soft daylight, a cream and walnut interior, and a tasteful plant. Intimate, reassuring and unhurried. Shot from a slight side angle, both faces visible, with a shallow depth of field.

### 2. `experience.jpg` (3:4)
A Nigerian male eye doctor in his 40s steps through the front door of a modern luxury home, carrying a structured dark leather equipment case. A housekeeper or the homeowner welcomes him in. Polished marble entryway and warm evening light. Professional and discreet. Shot from inside the home looking toward the door.

### 3. `frames.jpg` (4:5)
A stylish Nigerian woman in her 40s tries on elegant designer eyeglass frames at home. She looks at herself in a hand mirror while a velvet tray of curated frames rests on a coffee table beside her. Refined living room, soft window light, a relaxed and confident expression. Fashion-editorial feel.

### 4. `service-home-exam.jpg` (4:3)
Close-up of an eye examination at home. A clinician's hands hold a portable slit lamp or retinoscope near a patient's eye, with the patient's face in soft focus. Warm home interior blurred in the background. Precise, clinical and calm.

### 5. `service-family.jpg` (4:3)
A Nigerian family (mother, father and two children aged about 7 and 12) relaxing on a large sofa in their elegant home while a friendly optometrist kneels to check the younger child's vision with a small handheld eye chart. Warm, joyful but understated. Bright, airy room.

### 6. `service-corporate.jpg` (4:3)
A modern corporate office in Lagos with glass walls and city views. In a quiet meeting room, an optometrist conducts an eye screening for a Nigerian professional woman in business attire. Colleagues are visible, softly blurred, working at desks in the background. Clean and contemporary, with cool daylight balanced by warm accents.

### 7. `service-follow-up.jpg` (4:3)
A Nigerian eye doctor sits beside an older Nigerian woman (60s) at a dining table in her home, showing her results on a tablet. She wears new elegant glasses and smiles slightly. Warm afternoon light. Trusting, personal and continuous care.

### 8. `cta-banner.jpg` (21:9)
A still life: a pair of premium tortoiseshell eyeglasses resting on an open hardcover book on a marble side table, beside a cup of tea, in soft morning window light with long shadows. Minimal, serene, with lots of negative space on the **right** side. Muted cream and deep navy palette.

### 9. `clinician-hero.jpg` (4:5)
An editorial portrait of a confident Nigerian eye care professional (choose any gender, late 30s) in a tailored navy tunic, arms relaxed, standing in a bright modern clinic corridor with soft blurred background lights. Direct, warm eye contact. Premium and aspirational.

---

### Tips
- Generate 3–4 variations of each and choose the most natural ones. Check hands and eyes closely, because AI images often get these wrong.
- Keep the same "clinician" look (outfit colour, styling) across images 1, 2, 4, 5, 6 and 7 so the brand feels consistent.
- **Real photography is better for launch.** A half-day shoot with the actual SwissVision team in a client's home would be more convincing for high-profile clients. Use these prompts as the shot list.

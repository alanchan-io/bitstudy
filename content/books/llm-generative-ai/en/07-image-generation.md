---
title: 'Text to Image: How Diffusion Models Draw a Picture'
order: 7
level: 2
minutes: 22
summary: 'Type a sentence and seconds later you get a picture — how does text-to-image actually work? This chapter introduces diffusion models in plain language: adding noise and then learning to remove it, steering the content with text conditioning, and using prompts, seeds and common tools. It ends with the controversies around copyright, deepfakes and bias.'
---

:::note[📌 Chapter overview]
The main technology behind text-to-image tools (such as Midjourney, DALL·E and Stable Diffusion) is the **diffusion model**. Its idea can be stated in one sentence: **first teach the model to turn an image from noise back into a clear picture, then let it do so "following a piece of text".** This chapter explains how images are represented as numbers, how diffusion models are trained and how they generate, how to use prompts and control tools, and the limitations and controversies this technology brings.
:::

## 7-1 The basics: from text to image

### An image as a computer sees it

To a computer, an image is a matrix of numbers:

- Each pixel is represented by colour, for example the three RGB values (0–255).
- A 1024×1024 image has more than 1 million pixels.
- A generative model is "guessing" what to put into this huge matrix of numbers.

### A brief history of image generation methods

| Method | Idea | Characteristics |
| --- | --- | --- |
| GAN (generative adversarial network) | A "painter" and an "appraiser" compete against each other | Fast and sharp, but unstable to train |
| VAE (variational autoencoder) | Learn a "compressed space" for images, then decode | Good for representation, but details are often blurry |
| Diffusion model | Learn to turn noise into an image | High quality, good text control, currently mainstream |
| Autoregressive model (generating image tokens) | Predict image tokens the way text is predicted | A direction that has gained ground in recent years |

Modern text-to-image tools mostly take the **diffusion model** as their core, combined with a text encoder and various control techniques.

:::tip[💡 Tip]
When you see an "AI image" tool, first ask: what features does it support (text-to-image, image-to-image, local edits, upscaling)? Does it impose limits on commercial use and content? These affect whether you can use it more than "which generation of model it is".
:::

:::warning[⚠️ Common mistakes]
"AI-generated images are just existing pictures grabbed from the internet" — most generative models learn "what an image looks like" from training data and then "paint" a new image starting from random noise; they are not search engines. But what a model has learnt can also be very close to some images in the training data (see Section 7-4).
:::

:::example[📝 Example 1: What does an image look like inside a computer?]
**Task**: How many pixels does an 800×600 colour image have? If each pixel is represented by 3 numbers (RGB), how many numbers is that in total?

**Steps**:

1. 800 × 600 = 480,000 pixels.
2. 3 numbers per pixel → 480,000 × 3 = 1,440,000 numbers.

**Answer**: 480,000 pixels, about 1.44 million numbers — that is the scale a generative model has to "guess".
:::

:::example[📝 Example 2: Which method is not a diffusion model?]
**Task**: Which of the following is a characteristic of diffusion models? ① Generating images through a process of adding noise and removing it ② Searching the internet for images with keywords ③ Splitting an image into many small files to compress it.

**Steps**:

1. ① is the core concept of the diffusion model.
2. ② is search, not generation.
3. ③ is compression, not generation.

**Answer**: ①.
:::

:::quiz[🧠 Quiz 7-1]
**1. In what form is an image usually represented in a computer?**
- [x] A matrix of numbers made up of pixels (such as RGB values)
- [ ] A string of musical notes
- [ ] A web address

> Explanation: An image is a matrix of pixels, each represented by colour values (for example RGB).

**2. What is the most common technology in modern text-to-image tools?**
- [x] Diffusion models
- [ ] Database search
- [ ] Spreadsheet formulas

> Explanation: Today's mainstream text-to-image systems are built around diffusion models.

**3. What is a characteristic of GANs?**
- [x] They are trained by pitting a generator against a discriminator
- [ ] They are trained on text data
- [ ] They do not need neural networks

> Explanation: In a GAN the generator and discriminator compete; training is unstable, but it can produce sharp images.

**4. How does AI image generation basically work?**
- [x] It starts from noise and gradually removes it to create a new image
- [ ] It downloads images directly from a search engine
- [ ] It turns text into 3D

> Explanation: A diffusion model starts from random noise and produces an image through many denoising steps.
:::

## 7-2 Diffusion models: add noise, then learn to remove it

### The forward process: turning an image into noise

Imagine a clear photo of a cat, with random noise gradually added:

```text
第 0 步：清楚的圖片
第 200 步：有點模糊
第 500 步：看不清楚了
第 1000 步：純粹的噪聲
```

The forward process is a **fixed mathematical formula** and needs no training. The important part is the next step.

### The reverse process: learning to remove noise step by step

What the model has to learn is: **give it an image with noise added, and have it guess what the noise looks like**, then subtract the noise. Repeat this many times, and a clear image can be recovered from pure noise.

For training, you only need to take lots of images, add random noise, and ask the model to predict "which parts are noise" — no manual labelling is needed, so the data is easy to prepare.

### Why add "conditioning"?

If a model only "removes noise", it produces random images, not necessarily the one you want. Text-to-image has to do one more thing: **tell the model "when removing noise, head in the direction of 'an orange cat sitting by the window'"**.

The approach in brief:

1. Use a text encoder (for example CLIP or T5) to turn the prompt into a vector.
2. Add the text vector to the input of the denoising model (for example through cross-attention).
3. The model refers to this text vector at every denoising step.

### Guidance strength (guidance)

Tools often let users set a "guidance strength" (for example CFG scale):

- Too low: the image is very free, but may not match the prompt.
- Too high: it is very obedient, but colours may be oversaturated and the composition stiff.
- Usually a middle value gives the balance.

:::tip[💡 Tip]
A diffusion model starts each generation from **random noise**, so the same prompt gives different images. This starting noise is determined by the "seed"; note down the same seed and the same settings and you can usually reproduce almost the same image.
:::

:::warning[⚠️ Common mistakes]
"One round of denoising finishes it" — a real diffusion model needs **many steps** (for example 20–50, or even more) to turn noise into a clear image; each step only makes a small correction.
:::

:::example[📝 Example 1: What does the denoising model learn?]
**Task**: What is the training objective of a diffusion model?

**Steps**:

1. Take a clear, definite image.
2. Add random noise and record how much was added.
3. Ask the model to predict "what noise has been added to this image".
4. The model gets better and better at guessing, and can later recover an image step by step from noise.

**Answer**: The model learns to predict (and remove) the noise in an image; at generation time it starts from pure noise and removes it step by step.
:::

:::example[📝 Example 2: How does the text affect the image?]
**Task**: With the same denoising model, why do the inputs "an orange cat" and "a snowman" produce different images?

**Steps**:

1. The text is encoded into a vector and given to the model at every denoising step.
2. The vectors for "orange cat" and "snowman" differ, so they steer the denoising in different directions.
3. The final generated image therefore matches the meaning of the text.

**Answer**: The text vector acts as conditioning that guides the denoising process, steering the result towards the content of the prompt.
:::

:::quiz[🧠 Quiz 7-2]
**1. Where does a diffusion model start when it generates an image?**
- [x] From random noise
- [ ] From an existing image
- [ ] From a text file

> Explanation: Generation starts from pure noise and forms an image through many denoising steps.

**2. What is the forward process of a diffusion model?**
- [x] Gradually adding noise to an image
- [ ] Gradually saving the image to disk
- [ ] Turning text into an image

> Explanation: The forward process is a fixed noise-adding formula; what the model is trained on is reverse denoising.

**3. What does the seed do?**
- [x] It determines the initial noise so that the same settings reproduce a similar image
- [ ] It stores the image in the cloud
- [ ] It determines the illustration's resolution

> Explanation: The seed controls the starting random noise; the same seed and settings usually reproduce the result.

**4. What may happen if the guidance scale is too high?**
- [x] The image follows the prompt strictly, but may look stiff or have oversaturated colours
- [ ] The image turns completely black
- [ ] The image becomes a video

> Explanation: The higher the guidance strength, the more closely it follows the prompt, but naturalness may suffer.
:::

## 7-3 Prompts, tools and control

### Writing image prompts

Prompts for text-to-image are similar to those for text models, but place more emphasis on "visual description":

| Element | Example |
| --- | --- |
| Subject | An orange tabby cat |
| Action and scene | Sitting on a desk by the window, watching the rain outside |
| Style | Watercolour painting, flat illustration, photographic style |
| Lighting and tone | Warm morning light, soft shadows |
| Composition and lens | Close-up, top-down view, 35mm lens |
| Detail and quality | Highly detailed, sharp focus |

Many tools also support a **negative prompt**, used to rule out content you do not want, such as `blurry, extra fingers, text`.

### Other common tools

| Feature | Description | Use |
| --- | --- | --- |
| Image-to-image | Give an image and let the AI modify it | Change the style, add detail |
| Inpainting | Repaint only the selected area | Remove passers-by, change clothes |
| Outpainting | Extend the canvas outwards | Expand the background |
| ControlNet and similar | Use skeletons, edges or depth maps to control the composition | Pose and layout control |
| Upscaling and restoration | Increase the resolution | Printing, posters |
| Multiple reference images (character consistency) | Keep a person's or object's features | Comic panels |

### Suggested workflow

1. Start with a short prompt to set the general direction (subject + style).
2. Then gradually add details and constraints.
3. Fix the seed when debugging; adjust the guidance strength and the number of steps.
4. When precise composition is needed, use ControlNet, reference images or inpainting.
5. Finish with image-editing tools (such as background removal or colour grading).

:::tip[💡 Tip]
Text-to-image prompts are a little different from chat prompts: they are more like "a brief for a painter", using concrete visual words (colour, material, light, composition) rather than long explanations.
:::

:::warning[⚠️ Common mistakes]
"Keep changing the prompt and all problems will be solved" — some limitations (such as hand structure, or spelling in text inside the image) are weaknesses of the model. Switching tools, using inpainting or touching up afterwards is more effective than rewording the prompt over and over.
:::

:::example[📝 Example 1: Write a complete image prompt]
**Task**: Write a prompt for "a lighthouse by the sea" that includes a subject, scene, style and lighting.

**Steps**:

1. Subject: a white lighthouse.
2. Scene: the seaside at dusk, a rocky shore, waves.
3. Style: photographic, realistic.
4. Lighting: warm orange sunset, long shadows.

**Answer**: For example, "At dusk, a white lighthouse stands on a rocky shore, waves lapping gently, warm orange sunset light, realistic photographic style, wide-angle composition".
:::

:::example[📝 Example 2: When do you need inpainting?]
**Task**: You made a promotional image with text-to-image, but there is an unwanted logo in one corner. You do not want to redo the whole image. What should you do?

**Steps**:

1. Use inpainting to select that corner.
2. Give a prompt describing what should appear there (for example "blue sky").
3. The AI regenerates only that area and keeps the rest.

**Answer**: Use inpainting to repaint only the area you want to change.
:::

:::quiz[🧠 Quiz 7-3]
**1. What is a negative prompt used for?**
- [x] Specifying content you do not want to appear
- [ ] Making the model answer negative questions
- [ ] Shortening generation time

> Explanation: A negative prompt is used to exclude unwanted elements such as blur, extra fingers or text.

**2. What is inpainting?**
- [x] Regenerating only a selected area of an image
- [ ] Cropping an image into small pictures
- [ ] Turning an image into black and white

> Explanation: Inpainting lets you edit part of an image while leaving the rest unchanged.

**3. What do tools such as ControlNet do?**
- [x] They use conditions such as skeletons and edges to control the image's composition
- [ ] They compress image files
- [ ] They translate text in an image

> Explanation: Techniques such as ControlNet guide the composition using pose skeletons, edge maps and so on.

**4. Which kind of vocabulary matters especially in a text-to-image prompt?**
- [x] Concrete visual description (colour, lighting, composition, style)
- [ ] Passwords and account names
- [ ] Code indentation

> Explanation: Image generation needs visual description, not abstract explanation.
:::

## 7-4 Limitations, controversies and responsible use

### Technical limitations

| Limitation | Example |
| --- | --- |
| Text spelling | Signs and poster text in images often come out as gibberish |
| Hands and details | Finger counts and body structure are occasionally odd |
| Physical plausibility | Shadow direction, reflections and front-to-back order may be inconsistent |
| Instruction following | Multiple objects, exact counts and relative positions are often hard to control precisely |

### Copyright and data sources

- Models are trained on huge numbers of images from the internet; where they come from and how they are licensed has caused many disputes and lawsuits.
- Whether a model's output corresponds to a training image and whether it infringes copyright depends on the law and case law in each place.
- When using these tools, check their terms of service: is commercial use allowed? Is attribution required?

### Deepfakes and trust issues

Text-to-image combined with face-swapping and voice-cloning techniques can produce very convincing fake photos, videos and voices. The risks include:

- Fake news and scams (for example impersonating a relative)
- Smearing a particular person
- Abuse for pornographic content

Many jurisdictions are legislating to require AI-generated content to carry **labelling (watermarks, metadata)**; tools generally also prohibit generating inappropriate content about real people.

### Bias

Bias in the training data shows up in the output:

- Stereotypes linking occupations with gender or ethnicity (for example, "engineers" all look a certain way).
- Uneven representation of cultures and regions.

### Responsible use

- Do not create content that misleads others (especially impersonating real people).
- State that the content was AI-generated (where this is allowed).
- Respect copyright and personality rights.
- Be extra careful with images that have legal or medical implications.

:::tip[💡 Tip]
If you are going to use an AI image in formal material (such as a website cover or a textbook illustration), check three things first: whether the tool's licence allows commercial use, whether the image contains anything inappropriate or wrong, and whether it needs to be labelled as AI-generated.
:::

:::warning[⚠️ Common mistakes]
"An AI-generated image is fine — it's not real anyway" — using one to pass as a real photo or to deceive (for example fake news or a fake alibi) may amount to fraud, defamation or an offence. You still bear legal and ethical responsibility for generated content.
:::

:::example[📝 Example 1: Clues for spotting an AI image]
**Task**: You receive an image of "a celebrity saying something". What clues could make you suspect it was AI-generated?

**Steps**:

1. The text in the image may be misspelled or blurred.
2. Hands, jewellery or background details may look unnatural.
3. The source is unknown, and there is no original video or official source.
4. The content is especially inflammatory or happens to suit a particular stance.

**Answer**: When text looks wrong, details are unnatural, the source is unclear or the content is inflammatory, suspect AI generation and check it out.
:::

:::example[📝 Example 2: An example of bias]
**Task**: If most of the "doctor" photos in the training data show men, what might the model do when generating "a doctor"? What effect does that have?

**Steps**:

1. The model learns an association between "doctor" and male features.
2. Most results are male doctors, ignoring the existence of female doctors.
3. This reinforces stereotypes and makes the generated content unrepresentative.

**Answer**: The model tends to generate male doctors, reflecting the bias in the training data; be aware of this and correct it where appropriate.
:::

:::quiz[🧠 Quiz 7-4]
**1. Text in images often comes out wrong. Why?**
- [x] Image generation models are still weak at handling precise text structure
- [ ] Because the model does not know English
- [ ] Because the image resolution is too high

> Explanation: Generative models are still unstable at the precise control of spelling and structure, so gibberish often appears.

**2. What is a deepfake?**
- [x] A technology that uses AI to forge realistic faces, videos or voices
- [ ] An image with a dark background
- [ ] A file compression format

> Explanation: Deepfakes use generative technology to synthesise realistic images and voices, and can be used for scams and disinformation.

**3. AI images can reflect bias. What is the main source?**
- [x] Imbalance and stereotypes in the training data
- [ ] The user's browser version
- [ ] The image's resolution

> Explanation: Models learn from training data, so bias in the data shows up in the output.

**4. Which of the following is the more responsible way to use AI-generated images?**
- [x] Check licensing and labelling requirements, and do not use them to impersonate real people or mislead others
- [ ] Publish them directly as real photographs
- [ ] Claim you took the photo yourself

> Explanation: Respecting licences, stating the source and avoiding misleading others are the basics of responsible use of generated content.
:::

:::try[🧪 Try it]
Find a text-to-image tool you can try for free. Generate two images from the same prompt (for example "an orange cat sitting by the window watching the rain") and observe the difference between them. Then fix the seed and generate again — can you get a similar image? Write down the results and compare "random" with "fixed seed".
:::

:::challenge[🔥 Challenge]
You are designing a poster to recruit new members for a school club and want to use text-to-image for help. Write: ① a complete image prompt; ② which control tools you would use (such as inpainting or ControlNet); ③ the copyright and labelling issues to watch out for; ④ how you would finally check the image by hand.
:::

:::key[🔑 Key terms]
**Diffusion model**: a model that learns to remove noise step by step in order to generate images. **Noise**: random disturbance, added during the forward process and removed in the reverse process. **Text conditioning**: the mechanism that uses a text vector to steer the direction of denoising. **Guidance scale**: the parameter controlling how strictly the image follows the prompt. **Seed**: the number that determines the initial noise. **Negative prompt**: specifies content you do not want to appear. **Inpainting**: repaint only the selected area. **ControlNet**: a technique that controls composition with conditions such as skeletons and edges. **Deepfake**: an AI-synthesised, realistic image or voice of a person. **Watermark**: a mark indicating that content was generated by AI.
:::

:::exam[🏆 Chapter 7 exam]
**1. Which kind of model does modern text-to-image mainly use?**
- [x] Diffusion models
- [ ] Decision trees
- [ ] Database indexes

> Explanation: Diffusion models are the mainstream technology for text-to-image today.

**2. What is the first step when a diffusion model generates an image?**
- [x] Start from random noise
- [ ] Download an image from the internet
- [ ] Write out the HTML first

> Explanation: Generation sets out from random noise and forms an image through many denoising steps.

**3. What is the training objective of a diffusion model?**
- [x] Predicting the noise in a noisy image
- [ ] Classifying images as animals or plants
- [ ] Turning images into text

> Explanation: The model learns to predict the noise added to an image, so that it can be removed in reverse when generating.

**4. How does text influence the generated image?**
- [x] The text is encoded into a vector that guides the direction of generation during denoising
- [ ] The text is painted directly onto the image
- [ ] The text determines the image file size

> Explanation: A text encoder turns the prompt into a vector, which is fed to the denoising model as conditioning.

**5. What does the seed do?**
- [x] It determines the starting noise, so that the same settings reproduce a similar result
- [ ] It determines the user's login password
- [ ] It stores the image in the cloud

> Explanation: The seed fixes the initial noise, making the result more reproducible.

**6. In what situation is inpainting suitable?**
- [x] Changing only part of an image
- [ ] Regenerating the whole image
- [ ] Enlarging the image into a wallpaper

> Explanation: Inpainting repaints only the selected area and keeps the rest.

**7. What is the function of a negative prompt?**
- [x] It states content that should not appear in the image
- [ ] It lets the user type in negative emotions
- [ ] It switches the model off

> Explanation: A negative prompt can be used to exclude blur, distortion or specific elements.

**8. Which of the following is a common limitation of AI-generated images?**
- [x] Text and hand details in images are prone to errors
- [ ] They can only be black and white
- [ ] They cannot contain people

> Explanation: Spelling and hand structure are still areas where the model is less reliable.

**9. Which statement about the copyright of AI-generated images is correct?**
- [x] The sources of training data and whether output infringes are often disputed; check the tool's terms of service
- [ ] A generated image definitely has no copyright issues
- [ ] As long as you wrote the prompt yourself, the image is certainly original

> Explanation: Both the sources of training data and how similar the output is to training images can be disputed, so pay attention to the law and the tool's terms.

**10. What is the more appropriate response to an image that appears to show "a celebrity's statement" and may have been AI-generated?**
- [x] Check the source and content details; if you are unsure, do not share it
- [ ] Share it directly with everyone
- [ ] Believe the content because the image looks very real

> Explanation: AI-generated images can be hard to tell from real ones; verify the source, note the details and avoid spreading unverified content.
:::

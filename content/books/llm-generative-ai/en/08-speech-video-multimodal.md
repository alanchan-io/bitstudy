---
title: 'Speech, Video and Multimodal Generation'
order: 8
level: 2
minutes: 22
summary: 'Generative AI does more than write text: it can turn speech into text, read text aloud, clone a human voice and even generate video. This chapter looks at how speech and video generation work, how multimodal models handle text, images and audio together, and the risks of misuse and the need for labelling.'
---

:::note[📌 Chapter overview]
The previous chapters dealt with text (and a little with images). This chapter widens the scope: **speech recognition** turns speech into text, **text-to-speech** reads text aloud, **voice cloning** can imitate a particular human voice, and **video generation** extends image generation onto a timeline. Finally, we look at how **multimodal models** handle text, images and sound together, and at the scams and the "real or fake?" problem these technologies bring.
:::

## 8-1 Speech technologies

### Speech recognition (Speech-to-Text, ASR)

The role of **speech recognition** is to turn sound into text. The pipeline is roughly:

1. Cut the audio into short segments (for example, every 20–30 milliseconds).
2. Convert them into spectral features (how the sound wave's frequency and intensity are distributed).
3. Use a neural network to predict the likely phonemes or text.
4. Combine with a language model (which word sequences make sense) to produce the final transcript.

Modern systems (for example speech-to-text tools and phone voice input) are already quite accurate, but they are still affected by accents, background noise and several people talking at once.

### Text-to-speech (Text-to-Speech, TTS)

**Text-to-speech** goes the other way: it turns text into natural-sounding speech. Modern TTS mostly uses neural networks and can control speaking rate, emotion and style. It is used for news reading, audiobooks, voice assistants and accessibility tools.

### Voice cloning

Give a model anywhere from a few seconds to a few minutes of reference audio and it can synthesise speech that sounds very much like the person. The technology has legitimate uses (for example preserving the voice of someone who has lost theirs, or recording audiobooks), but it can also be used for fraud: pretending to be a relative and calling to ask for money.

### How sound is represented digitally

Sound is essentially a series of values that change over time (a waveform):

```text
時間 →  [0.0, 0.12, 0.35, 0.08, -0.21, ...]
```

Models often convert sound into a spectrogram to work with, or cut it into discrete "audio tokens" so that generation works more like a text model.

:::tip[💡 Tip]
When you record a meeting or use speech-to-text, remember to tell the people involved why you are recording and get their consent, and check whether the audio will be uploaded to a cloud service. For meetings with sensitive content, avoid free tools that may store your data.
:::

:::warning[⚠️ Common mistakes]
"Speech-to-text only gets a few words wrong" — a recognition error can change the meaning of a sentence, especially with names, technical terms, numbers and negatives. Important records (medical or legal, for example) should be checked by a person.
:::

:::example[📝 Example 1: What harm can a speech recognition error do?]
**Question**: A meeting transcript hears "not recommended" as "recommended". What problems can that cause, and how can you avoid them?

**Steps**:

1. The negative is lost and the meaning becomes the exact opposite.
2. That can lead to the wrong decision.
3. Ways to improve it: have a person review the key passages, choose a better model, speak more slowly, or use a custom vocabulary list.

**Answer**: It can cause serious misunderstanding; important passages should be confirmed by a person, and the system should support a custom vocabulary.
:::

:::example[📝 Example 2: Legitimate and illegitimate uses of voice cloning]
**Question**: Give one legitimate use and one illegitimate use of voice cloning.

**Steps**:

1. Legitimate: preserving the original voice of people who have lost their voice, such as those with ALS, or reading educational material aloud.
2. Illegitimate: impersonating relatives or friends to commit fraud, or making a celebrity's voice without consent.

**Answer**: Legitimate uses include voice accessibility aids; illegitimate uses include impersonation fraud or creating disinformation.
:::

:::quiz[🧠 Quiz 8-1]
**1. What is the purpose of speech recognition (ASR)?**
- [x] Turning speech into text
- [ ] Turning text into speech
- [ ] Turning images into video

> Explanation: ASR is the technology that turns speech into text.

**2. What is a common application of text-to-speech (TTS)?**
- [x] Reading the news aloud and audiobooks
- [ ] Image classification
- [ ] Database backup

> Explanation: TTS turns text into natural speech; it is used for reading aloud, accessibility and voice assistants.

**3. Why does a speech-to-text result need checking by a person?**
- [x] Recognition errors can change the meaning (for example, a dropped negative)
- [ ] Because the system always gets everything wrong
- [ ] Because text cannot be edited

> Explanation: Accents, noise and similar-sounding words cause errors that can reverse the meaning.

**4. What is the main risk of voice cloning?**
- [x] It can be used to impersonate someone and commit fraud
- [ ] It slows down the internet
- [ ] It takes up too much storage

> Explanation: A small number of voice samples is enough to imitate a voice, so it is easily used for impersonation fraud.
:::

## 8-2 Video generation and AI dubbing

### How video generation works

Video is "a series of images". But generating video is much harder than generating images, because:

- The frames must stay consistent over time (a character cannot suddenly change face or have their clothes change colour).
- Motion must look natural (the way someone walks, how objects move).
- The amount of computation for a long video is enormous.

### Common approaches

| Approach | Idea |
| --- | --- |
| Video diffusion | Extending diffusion models to many frames, taking time relationships into account at the same time |
| Image-to-video | Give one starting image first, then generate the motion that follows |
| Text-to-video | Generate a video clip directly from a text description |
| Digital humans and lip sync | Making a person in a photo or video speak in time with new audio |

Modern video generation tools usually produce clips of a few seconds to a few tens of seconds, which the user then edits, joins together and dubs to make a complete work.

### AI dubbing and lip sync

- **Lip sync**: matching a piece of dubbing to the movement of a person's mouth.
- **Dubbing translation**: replacing the language in a video with another, keeping the original vocal qualities as far as possible.
- **Digital human (avatar)**: generating a talking image from a single photo or a virtual character.

### Techniques for generating speech

These concepts are often used to generate natural-sounding speech:

- **Vocoder**: turning acoustic features into an audible waveform.
- **Discrete audio tokens**: cutting sound into units and predicting them the way a language model does.
- **Voice cloning**: controlling the timbre with a vector taken from a reference voice (a speaker embedding).

:::tip[💡 Tip]
At present, video generation is better suited to supporting production with short clips and particular shots; it cannot necessarily handle a whole story in one go. A practical workflow is: storyboard → generate clips → edit → post-production and dubbing.
:::

:::warning[⚠️ Common mistakes]
"If AI generated the video, it must really have happened" — quite the opposite: generated video can conjure up any scene out of nothing. When you see a striking video, first check its source and whether there is original footage.
:::

:::example[📝 Example 1: What makes video generation harder than images?]
**Question**: List three difficulties that video generation has compared with image generation.

**Steps**:

1. The time dimension: things must stay consistent across many frames.
2. Plausible motion: people and objects must move naturally.
3. Computing resources: many frames means a high generation cost.

**Answer**: Temporal consistency, natural motion and huge computing demands.
:::

:::example[📝 Example 2: Uses and risks of lip sync technology]
**Question**: What can lip sync technology be used for? In what situations could it be misused?

**Steps**:

1. Uses: dubbing for video translation, producing educational content, multilingual marketing.
2. Risks: impersonating public figures to make statements, producing fake-news videos.
3. Countermeasures: clearly label the source and the fact that AI generated it, and check the original video.

**Answer**: Uses include dubbing and translation; the risk is that it is used to fabricate statements by others, which needs to be reduced through labelling and verification.
:::

:::quiz[🧠 Quiz 8-2]
**1. What makes video generation harder than image generation?**
- [x] You have to keep temporal consistency between frames
- [ ] Because video cannot be saved as a file
- [ ] Because video does not need a model

> Explanation: A video has to keep the people, background and motion consistent across many frames.

**2. Which of the following is an example of text-to-video?**
- [x] You enter a description and the model generates a video clip
- [ ] Converting a PDF into text
- [ ] Saving a web page as an image

> Explanation: Text-to-video synthesises moving images from a text description.

**3. Where can lip sync technology be applied?**
- [x] Video dubbing and language translation
- [ ] Computer antivirus
- [ ] File compression

> Explanation: Lip sync makes the dubbing match the mouth movements, and is commonly used for translation and dubbing production.

**4. What is the typical output size of current video generation tools?**
- [x] Clips of a few seconds to a few tens of seconds, which need editing and joining
- [ ] A complete two-hour movie in one go
- [ ] Only a single still image

> Explanation: Most tools currently produce short clips; in practice you storyboard, generate, and then edit.
:::

## 8-3 Multimodal models

### What is multimodality?

A **modality** is a form in which data is presented: text, images, sound, video. A **multimodal model** can handle more than one modality at the same time, for example:

- Look at an image and answer questions about it (visual question answering).
- Read a PDF that contains charts and summarise it.
- Listen to your speech and reply by voice (real-time voice conversation).

### Common architectures

| Approach | Description |
| --- | --- |
| A separate encoder + language model | The image or sound is first turned into a vector by an encoder, then fed into the language model |
| Native multimodality | Different modalities are handled in the same model from the start of training |
| Voice interface | Speech recognition → language model → text-to-speech (chained) |

### How an image becomes model input

An image is first cut into small patches or turned into a vector by a vision encoder, then enters the model together with the text tokens. That is how the model can answer questions such as "How many cats are in this picture?"

### Applications of multimodality

- Photograph a menu in a foreign language with your phone, translate it and get recommendations.
- Explain a picture, check a document, read a chart.
- A voice assistant can look (camera) and listen (microphone) at the same time and answer.

:::tip[💡 Tip]
When you upload an image to a model, check whether it can "really see" it: some chatbots first turn the image into a text summary (OCR) and work from that, while others are true vision models. You can test this by asking a question about a visual detail.
:::

:::warning[⚠️ Common mistakes]
"A multimodal model can always read a chart correctly" — a model may misread the numbers in a chart, misread the axes or get the legend wrong. Check important figures yourself.
:::

:::example[📝 Example 1: What a multimodal model is good for]
**Question**: Which of these tasks are suitable for a multimodal model? ① Look at a photo and describe the objects in it ② Multiply two large numbers ③ Listen to a meeting recording and list the action items.

**Steps**:

1. ① Needs visual understanding → suitable.
2. ② Calculation is better left to a calculator or a tool.
3. ③ Needs speech input and text output → suitable (depending on whether the model supports voice).

**Answer**: ① and ③ are suitable; arithmetic should be done with a tool.
:::

:::example[📝 Example 2: Chained versus native multimodality]
**Question**: One voice assistant works as "speech recognition → language model → text-to-speech"; another is "a speech-to-speech model directly". How do the two differ?

**Steps**:

1. Chained: each step can be replaced on its own and is easy to debug, but if recognition goes wrong in the middle, the error carries all the way through, and latency may be higher.
2. Native: it feels more natural and can preserve tone and pauses, but the intermediate results are harder to inspect.
3. Each has its own trade-offs.

**Answer**: The chained approach is easy to debug and combine; a native speech model is more natural but less transparent.
:::

:::quiz[🧠 Quiz 8-3]
**1. What is a "multimodal model"?**
- [x] A model that can handle one or more modalities such as text, images and speech
- [ ] A model that runs on several computers at the same time
- [ ] A model that can only answer multiple-choice questions

> Explanation: Multimodal means being able to receive or produce data in different forms.

**2. How is an image usually processed before it enters the language model?**
- [x] It is turned into vectors or patch tokens by a vision encoder
- [ ] It is stored directly as a file path
- [ ] It is changed into text and copied out by hand

> Explanation: A vision encoder turns the image into a vector or a sequence of patches that the model can process.

**3. What is one drawback of a chained voice assistant?**
- [x] A recognition error in an earlier step carries through to later answers
- [ ] It cannot speak
- [ ] It cannot connect to the internet

> Explanation: When speech recognition gets it wrong, the language model and the response after it are both affected.

**4. Which statement about multimodal models reading charts is most accurate?**
- [x] The model may misread numbers, axes or legends, so important data should still be checked by a person
- [ ] Any multimodal model is 100% accurate
- [ ] The model cannot look at images

> Explanation: Vision models can still misread chart details; key figures should be verified.
:::

## 8-4 Applications and risks

### New possible applications

| Field | Application |
| --- | --- |
| Accessibility | Live captions, voice input, screen reading and visual descriptions |
| Education | Speech practice, spoken conversation practice, producing video teaching material |
| Creative work | Video editing, dubbing, animation and digital humans |
| Customer service | Voice assistants, automatic summaries |

### The risks of misuse

- **Voice and video scams**: impersonating a relative, a manager or a friend to ask for a bank transfer.
- **Fake news and political propaganda**: videos that fabricate statements by public figures.
- **Non-consensual sexual content**: synthesising inappropriate images from photographs of real people (illegal in most places).
- **Identity and copyright disputes**: cloning someone else's voice or using someone else's likeness.

### Spotting and preventing it

1. **Agree on a code word**: family members can agree on a secret word (but remember that the word can leak too).
2. **Do not trust calls and video calls blindly**: when money is requested, call the person back on the number you already have.
3. **Verify the source**: for a suspicious video, look for official statements or reports from several news outlets.
4. **Watch for odd details**: mouth shapes, lighting, background, speaking rate and tone that do not look natural.
5. **Label AI content**: platforms and tools are increasingly requiring metadata and watermarks.

:::tip[💡 Tip]
If you get a video call or voice message from a "relative" asking for an urgent transfer, the most effective defence is to **hang up and call back on the number you already know**. Do not use the number or link the caller gives you.
:::

:::warning[⚠️ Common mistakes]
"Seeing is believing" — in the age of deepfake technology, neither voice nor video is reliable evidence any more. Make it a habit to verify the source.
:::

:::example[📝 Example 1: A suspicious voice call]
**Question**: You get a phone call in your sister's voice. She says her phone is broken and she urgently needs a bank account to transfer money to. What should you do?

**Steps**:

1. Do not transfer money as instructed.
2. Call your sister on the contact method you normally use to confirm.
3. You can contact other family members and ask them.
4. If you confirm it is a scam, report it to the police or call the anti-fraud hotline.

**Answer**: Hang up first, verify using your original contact method, and never act on the information the caller gives you.
:::

:::example[📝 Example 2: How should AI-generated content be labelled?]
**Question**: For a school assignment, you are asked to use AI-generated voice-over and visuals in a video. How should you label them?

**Steps**:

1. State in the video description or the end credits which parts were generated by AI.
2. Keep records of the generation tool (prompts, versions).
3. If you use material from others, check the licence.

**Answer**: Clearly indicate which parts were AI-generated and which tool was used, and respect copyright and licensing.
:::

:::quiz[🧠 Quiz 8-4]
**1. What is the best thing to do when a "relative" calls asking for an urgent transfer?**
- [x] Hang up and call back on the number you already know
- [ ] Transfer the money at once as instructed
- [ ] Give the caller your ID number

> Explanation: Voices and images can be forged; confirming through your own original contact method is the most reliable way.

**2. Which of the following is correct about deepfake technology?**
- [x] Both voices and images can be forged, so you cannot judge authenticity by them alone
- [ ] Deepfakes only appear in movie special effects
- [ ] If a video has subtitles it is real

> Explanation: Generation technology can now synthesise realistic voices and images, so you need to confirm with the person and check the source.

**3. Which of the following is a legitimate application of multimodal technology?**
- [x] Real-time speech captions and visual assistance
- [ ] Impersonating someone else
- [ ] Producing fake news

> Explanation: Applications such as accessibility and education are legitimate uses; impersonation and fake news are misuse.

**4. What is the purpose of labelling AI-generated content?**
- [x] It lets viewers know the content was generated by AI, avoiding misleading them
- [ ] It makes the video faster
- [ ] It increases the resolution

> Explanation: Labelling helps users judge how trustworthy the content is and keeps them from taking it for real footage.
:::

:::try[🧪 Try it]
Use your phone's voice input to dictate about five sentences, and watch for the situations where it easily gets things wrong (technical terms? Names? Background music?). Then try writing a few of the words as homophones and see how the system recognises them. Write down what you find: where are the weak points of speech recognition?
:::

:::challenge[🔥 Challenge]
Design a "family deepfake anti-fraud code": list five rules that family members can all follow (for example, a phone code word, calling back before transferring money, confirming by video at a set time, not clicking strange links), and think about how an attacker might get around each rule and how to strengthen it.
:::

:::key[🔑 Key terms]
**Speech recognition (ASR)**: the technology that turns speech into text. **Text-to-speech (TTS)**: the technology that turns text into natural-sounding speech. **Voice cloning**: synthesising speech with a similar timbre from a small amount of reference audio. **Spectrogram**: a representation of how the strength of sound at different frequencies changes over time. **Video generation**: generating successive frames (often based on diffusion models). **Lip sync**: matching mouth movements to a voice track. **Multimodal model**: a model that can handle several forms of data. **Vision encoder**: a component that turns an image into a vector the model can process. **Deepfake**: the technology of using AI to synthesise realistic images or voices. **Watermark**: a mark embedded in content to indicate its source or that it was AI-generated.
:::

:::exam[🏆 Chapter 8 exam]
**1. What is the function of speech recognition (ASR)?**
- [x] Turning speech into text
- [ ] Turning text into speech
- [ ] Turning video into images

> Explanation: ASR is speech-to-text: it turns spoken content into written text.

**2. What is a common application of text-to-speech?**
- [x] Audiobooks and reading the news aloud
- [ ] Image classification
- [ ] Firewall configuration

> Explanation: TTS is used to read content aloud, in voice assistants and in accessibility applications.

**3. What is the biggest risk of voice cloning?**
- [x] It is exploited to commit fraud
- [ ] It overheats computers
- [ ] Files cannot be deleted

> Explanation: A small amount of speech is enough to imitate a voice, so it is easily used to impersonate a relative in a scam.

**4. Why is video generation harder than image generation?**
- [x] It has to maintain temporal consistency across many frames
- [ ] Because video does not need a model
- [ ] Because video cannot be uploaded

> Explanation: Temporal consistency and natural motion are the extra difficulties of video generation.

**5. Where can lip sync technology be used?**
- [x] Matching mouth movements to translated dubbing
- [ ] Configuring a router
- [ ] Backing up files

> Explanation: Lip sync makes a person's mouth movements match new speech, and is often used for dubbed translation.

**6. What does "multimodal model" mean?**
- [x] A model that can handle several forms of data, such as text, images and speech, at the same time
- [ ] A model that only answers multiple-choice questions
- [ ] A model that runs on several phones at once

> Explanation: Multimodal means the model can handle several kinds of data.

**7. How is an image usually processed before it enters the language model?**
- [x] A vision encoder turns it into vectors or a sequence of small patches
- [ ] It is converted to MP3
- [ ] It is converted to an SQL query

> Explanation: A vision encoder turns the image into token-like vectors, which the model processes alongside the text.

**8. Which of the following effectively prevents a scam using a "relative's" voice?**
- [x] Hang up and call back on the number you already know to confirm
- [ ] Transfer the money at once so it is not too late
- [ ] Tell the caller your password

> Explanation: Calling the person back to confirm is the most direct and reliable method.

**9. What is the main purpose of labelling AI-generated content?**
- [x] To let recipients know the content may be synthesised and avoid misleading them
- [ ] To make images prettier
- [ ] To reduce file size

> Explanation: Labelling improves transparency and lets viewers assess the content correctly.

**10. In what situation is "seeing is believing" no longer reliable?**
- [x] When voices and images can be synthesised by generation technology
- [ ] It was never true
- [ ] Only when there is no camera

> Explanation: Deepfakes make images and voices forgeable, so sight and sound alone are no longer enough to be sure something is real.
:::

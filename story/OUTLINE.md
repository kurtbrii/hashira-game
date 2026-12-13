# Story outline

## Premise

- We are both Hashira. We should be on a date, but we have a mission: kill the demons.
- The places are real places we went to together. Nothing special happened there; we were just there together. Each world copies the real place so the memory comes back.
- The story in the game is new. Only the settings are real.

## The thread through the chapters

1. **School.** We go back to our school because it is our anniversary. We remember the place. Then the demons come, too many of them.
2. **Singapore, Thailand, Vietnam, Taiwan.** The demon did its research. It knows every place we went to, and it follows us there. Example line: "I can sniff Brii and the demon here."
3. **Final boss.** After the last fight, Brii says: "Now that the demons are dead, we can continue our date. Shall we?"

## Characters

- **J:** her. The player. Only J has controls. Her looks are the POC hero (`school/game/hero.json`).
- **Brii:** him. Also a Hashira. He follows J everywhere. The player does not control him, and he does not fight in normal fights. Older notes call him "K".
- **The biggest boss:** the demon that steals Brii at the end of chapter 1 and that J chases through every country.

## Forms (skills)

- J starts the game with 1 water form and 1 fire form.
- J gets new forms at the end of each stage (each place, not each chapter), from the Canteen to the Mekong River.
- At the end of Vietnam, J knows all 15 forms: 8 water and 7 fire. She has all of them in Taiwan. Her only new move there is the Final Form, in the final stage.
- The game saves J's new forms when she finishes a stage, so she keeps them in every later stage.
- The form names are the POC's (`CONFIG.techniques` in `school/game/index.html`). Weaker forms come first. The two dragons come last.

**How J learns them.** No pickup. When the stage's last demon dies (after its last words), a card shows **"You learned new skills!"**. Under it is one small card for each new form: blue for water, red for fire, with the short move name. The player clicks a form card to see it in detail: water or fire, and what the move does. The full title stays for the move's cinematic, so the card shows only the short name. The player closes the card and walks on.

| stage | new water form | new fire form | water / fire after |
|-------|----------------|---------------|--------------------|
| Start (school gate) | First Form: Water Surface Slash | Dance | 1 / 1 |
| Canteen | Second Form: Water Wheel, Third Form: Flowing Dance | none (water only) | 3 / 1 |
| Classroom Wing | Fourth Form: Striking Tide | Clear Blue Sky | 4 / 2 |
| Green building | none (no fight) | none | 4 / 2 |
| Gardens by the Bay | none | Raging Sun | 4 / 3 |
| Merlion | Sixth Form: Whirlpool | none | 5 / 3 |
| Marina Bay | none | Fire Wheel | 5 / 4 |
| Cruise | Seventh Form: Drop Ripple Thrust | none | 6 / 4 |
| Zoo | none | Sunflower Thrust | 6 / 5 |
| Grand Palace | Tenth Form: Constant Flux | none | 7 / 5 |
| Cu Chi Tunnels | none | Fake Rainbow | 7 / 6 |
| Mekong River | Eleventh Form: Dead Calm | Dragon Sun Halo Head Dance | 8 / 7 |
| Shifen and Jiufen | none (she knows all) | none | 8 / 7 |
| Final stage (Taiwan) | Final Form: 9 Years of Love (water and fire as one) | | all + final |

- **The final stage** is the last place in Taiwan. J has the POC's conversation with the Shutter Demon (`CONFIG.dialog` and `CONFIG.talk`), then the POC's climax cutscene (`CONFIG.cutscene`). After it, she unleashes the Final Form: 9 Years of Love (`CONFIG.finalForm`).

## Fights

- Every demon talks with J **before** the fight. J always answers.
- Every demon also talks **during** the fight, but only after the hits the outline names. The other hits have no line, so the fight does not feel too talky.
- The lines are static: the same line after the same hit, every time. The game never picks a line at random (the POC does).
- One exception: a line that names water or fire has two versions, and the game uses the one that matches J's last hit (so far only the Merfang Demon, hit 2).
- Every line is said by the time the demon dies. No line is left unsaid, except the version that did not match.
- Every demon has a fixed number of **hits**. The POC picks a random number from a range; the story does not. Dodges do not count as hits.

| demon | hits |
|-------|------|
| Leftover Demons (Canteen) | 1 (one splash kills all 15) |
| Chalk Demon (Classroom Wing) | 5 |
| Supertree Demon (Gardens by the Bay) | 5 |
| Merfang Demon (Merlion) | 6 |
| Light Show Demon (Marina Bay) | 7 |
| Shutter Demon, short fight at the end of a country's last stage | 2 |
| Shutter Demon, final boss (Taiwan) | 12 |

## Photos

Every photo that falls (a memory photo or a clue photo) lands a few metres away from J, not at her feet. It glows like a heart. J walks to it and picks it up, and then the game shows the photo. So J still walks at the end of each chapter.

## Chapters

See `WORLDS.md` for the places in each chapter.

### 1. School

1. Brii and J come back to the school for their anniversary. They remember the place.
2. Demons come. J fights them; Brii follows her.
3. Each place has a circle. J enters it to go inside:
   1. **Canteen**
   2. **Classroom Wing**
4. After J finishes both, the last circle appears at **the green building** (Mayor Amben S. Amante Bldg.). They enter it.
5. Inside, too many demons overwhelm them, and the biggest boss steals Brii.

#### Start

- J has only 1 water form and 1 fire form.
- Dialogue at the school gate:
  - J: "Wow, it brings back memories!"
  - Brii: "IKR!"
  - J: "Remember Kuya Chris' siomai?"
  - Brii: "How could I forget? I can still taste it."
  - Brii: "And I always went out to find you in your room."
  - J: "Hehe, I know. You never got lost."
  - J: "Nine years, and it still feels like yesterday."
  - Brii: "And I'd live every one of them again."
  - Brii: "Shall we, my love?"
- Two circles show at once: Canteen and Classroom Wing. J picks which one first.

#### Heart memories

Like the POC's hearts (`CONFIG.memories`): a floating red heart. J walks into it, and a card shows "A memory" and the text. Hearts are optional, and J can pick them up in any order. The text is Brii talking to J.

| where | text |
|-------|------|
| School: in front of the Main Classroom Building | "Remember when you gave me your SciHigh pants?" |
| School: by the Multipurpose Hall | "We attended the Global Youth Summit in 2018... with a lot of harot." |
| Canteen (inside): at the counter | "You used to buy me macaroons here at the canteen." |
| School: on the gate path, by the road | "We used to wait for each other at the paradahan ng tricycle. One time, we rode at the back of the tricycle." |

#### Canteen

1. Memory:
   - J: "Do you remember my favorite tinda?"
   - Brii: "Yes, I know, it's pineapple juice! I asked you before what your favorite tinda in the canteen was... and I'm glad I did, because I met you."
   - J: "Aww, so sweet."
2. 15 mini Leftover Demons appear. Before the fight:
   - Leftover Demon: "Fresh snacks... and they came to US!"
   - J: "Sorry, we're not on the menu."
   - Leftover Demon: "Give me your baon!"
   - Brii: "They look... expired."
   - J: "Shall we?"
3. Fight (1 hit). The mini demons run at J.
   - Leftover Demon: "Recess is over!"
   - J: "For you, it is."
   - In one splash, J unleashes her skill and kills them.
4. "We're done here!" J gets 2 new water forms (water only; see Forms).

**The Leftover Demons (look, for the image later)**

- Mini demons, about half J's height, short and round.
- Made of old canteen food nobody ate: rice, noodles and spilled juice, melted into one creature.
- Big hungry mouths, small eyes, a plastic food tray stuck to the back like a shell.

#### Classroom Wing

No memory here. The Canteen is warm; the Classroom Wing is quiet and creepy, so the scene does not feel the same twice.

1. Arrival. The hallway is empty. A chalkboard screech echoes.
   - Brii: "It's too quiet..."
   - J: "Stay close."
2. Before the fight. The Chalk Demon waits on the second-floor landing at the top of the stairs. It speaks first:
   - Chalk Demon: "You two are LATE for class!"
   - It jumps down from the landing to the courtyard in front of the wing. The ground shakes when it lands. The fight happens in the courtyard (the landing is too small for a demon this tall).
   - J: "Class ended years ago."
   - Chalk Demon: "Not for you. You still owe me a final exam."
   - Brii: "J... I don't think that's a real teacher."
   - J: "Then this is one test I'll pass."
   - Chalk Demon: "Books away. Swords out!"
3. Fight (5 hits): one strong demon. No talk after hits 1 and 3.
   - After hit 2: Chalk Demon: "Detention!" / J: "I never got detention. I won't start now."
   - After hit 4: Chalk Demon: "Zero out of a hundred!" / J: "Check your answer key again."
   - Hit 5: the Chalk Demon falls.
4. After it dies:
   - Chalk Demon: "Hehe... the master is waiting for you two... in the JHS building..."
   - J gets 1 new water form and 1 new fire form (see Forms).

**The Chalk Demon (look, for the image later)**

- Tall and very thin. It bends over to fit under the classroom ceiling.
- Chalk-white, dusty skin, cracked like an old blackboard.
- Long fingers that end in sticks of chalk.
- A torn, old teacher's uniform. A broken school ID hangs from its neck.
- No mouth: chalk words are scribbled on its face. Its eyes are two red circles, like a teacher's red marks on a test.

**Attacks**

- Chalk Needles: it throws chalk sticks.
- Chalk Dust: a white cloud that blinds J for a moment. It warns of the boss's demon flash.
- Screech: chalk on a blackboard, a shockwave.

#### The green building (JHS building) (boss stage)

No fight with the boss here, so no hits. It only steals Brii.

Inside the circle is a hallway of the green building.

1. J and Brii enter the hallway. A crowd of Leftover and Chalk Demons fills it from both ends, too many to fight. They do not attack: they only stand there and bounce in place. J does not fight them.
2. The light goes dark. The Shutter Demon steps out of the shadows.
   - Shutter Demon: "So... you're the famous couple."
   - Shutter Demon: "I've watched you for years. Every place you've been... I've been there too."
   - J: "Who are you?!"
   - Shutter Demon: "Smile for the camera!"
3. FLASH. The screen goes white.
   - Brii: "J—!"
4. J can see again. Brii is gone. A photo falls a few metres away (see Photos). J walks to it and picks it up: a real photo of Brii and J at Gardens by the Bay, Singapore (the clue photo). On the back: **"Catch me, Hashira."**
5. J: "Brii... I'll find you."

**The Shutter Demon (look, for the image later)**

The main villain of the whole game. It looks like a demon first; the photos are the only camera-like part. It collects memories as photos; that is how it "did its research" on every place Brii and J went to.

- Big, but not super tall: about 5 m, about three times J's height.
- Long, thin arms that reach the ground, like a gorilla's, with claw-tipped fingers.
- A cloak of thousands of stolen photos that flap in the wind. Some are photos of Brii and J.
- **Falling photos:** J fights it in a short fight at the end of every country. Each fight drops exactly one photo from its cloak, a few metres away; J walks to it and picks it up (see Photos). The final fight in Taiwan takes 12 hits but still drops only one photo. They are real photos of Brii and J, in `story/photos/` (the user adds them later).
- A real demon, not a camera: ash-gray skin, two curved black horns, a wide mouth full of sharp teeth, and long claws.
- Two red demon eyes, plus a third eye in the middle of its forehead. The third eye glows white before it opens; the demon flash comes from it.
- An old travel trunk on its back, covered in stickers: Singapore, Thailand, Vietnam, Taiwan.

### 2–5. The countries

- Each country starts the same way: J holds the clue photo, then follows Brii's scent. She says lines like "I can sniff Brii and the demon here."
- Every stage has its own demon. The Shutter Demon fight happens only at the end of the country's last stage.
- Each country ends almost the same way: J gets close to Brii, and they have a short, cute scene. Then the flash comes again, and the Shutter Demon takes Brii to the next country.
- **Hanging Brii:** in every country, Brii hangs from something at the place while J fights the Shutter Demon (Singapore: a palm tree at Marina Bay). It is funny, not dark.
  - A rope goes around his chest and arms, never his neck. He swings and kicks his legs during the fight.
  - His face is a panicked anime face: huge, uneven, bulging white eyes with red veins, tiny pupils that point different ways, a crooked open mouth with both rows of teeth, and sweat drops.
- In Singapore, Thailand and Vietnam, the Shutter Demon does not die: the flash comes after the fight, and it takes Brii to the next country.
- In Taiwan, J wins and the Shutter Demon dies. After it disappears, a button shows: **"Untie Brii"**. The player taps it, and J frees Brii for good:
  1. The rope snaps, and Brii falls flat on his face.
  2. He stands up, with his normal face again, as if nothing happened.
  3. Brii: "Now that the demons are dead, we can continue our date. Shall we?"
- School has no hanging scene: the Shutter Demon only steals Brii there.
- Two kinds of photo, never mixed up. J picks up both the same way (see Photos):
  - **Memory photo:** a real photo of Brii and J from that country. It falls off the Shutter Demon's cloak in the fight.
  - **Clue photo:** a real photo of Brii and J in the next country, best at its first place (the user adds it). The Shutter Demon leaves it after the flash, so J knows where to go.

### 2. Singapore

Order: Gardens by the Bay → Merlion → Marina Bay. One demon for each place. Each demon is a twisted version of its place.

**Start (Gardens by the Bay)**

- J holds the clue photo. J: "Gardens by the Bay... he's here."
- J: "I can sniff Brii... and the demon."

**Heart memories**

Every place in every chapter has hearts. They work as in School: Brii talks to J, and J can skip them.

| where | text |
|-------|------|
| Gardens by the Bay: in the open middle of the grove | "I remember watching the light show here with you. All the trees lit up at once, and we just kept looking up." |
| Gardens by the Bay: under the tall Supertree | "We took our picture right here, under the big purple tree." |
| Merlion: in front of the statue | "We said AHHH for the picture!" |
| Marina Bay: high up, or at the entrance | "God, I thought we were lost! It was too high and too confusing." |
| Marina Bay: at the escalator | "Remember that escalator? It was so, so high." |

**End (Marina Bay, at night, after the Light Show Demon falls)**

1. J finds Brii hanging from a palm tree by the water, with Marina Bay Sands behind him (see "Hanging Brii"). The bay's light show starts.
2. Cute scene:
   - Brii: "You came."
   - J: "Of course I came. Who else will buy me pineapple juice?"
   - Brii: "Look up, J."
   - They watch the lights for a moment.
   - Brii: "Even kidnapped... I still got to see this with you."
3. The Shutter Demon steps out of the dark. Before the fight:
   - Shutter Demon: "What a sweet moment. Let me keep it."
   - J: "You won't take him again."
   - Shutter Demon: "I already have the photo. Smile!"
   - **Cutscene:** before it can take the photo, J performs her latest Hinokami Kagura form (here: Fire Wheel, which she just learned from the Light Show Demon's stage). It plays by itself; the player does not pick a move.
4. Short fight (2 hits).
   - After hit 1: Shutter Demon: "Careful! You'll ruin my collection!" / J: "That's the plan."
   - Hit 2: a photo falls off its cloak. Shutter Demon: "Keep that one. I have more." Memory photo: a real photo of Brii and J at Marina Bay.
5. FLASH. Brii is gone. Clue photo: a real photo of Brii and J on the cruise in Thailand (the first stage of chapter 3).

**Gardens by the Bay: the Supertree Demon**

- Shaped like a Supertree: a purple metal trunk covered in vines, a glowing canopy for a head.
- Its roots crawl on the ground like legs.
- Attacks: Vine Whip, Blood Thorns (from the POC).
- Before the fight:
  - Supertree Demon: "Shh... the garden is sleeping."
  - J: "Then wake up. I want Brii back."
  - Supertree Demon: "He's close. You'll never reach him."
  - J: "Watch me."
- Fight (5 hits). No talk after hit 2.
  - After hit 1: Supertree Demon: "Stay a while... forever, in my roots!" / J: "I have a date to finish."
  - After hit 3: Supertree Demon: "My thorns never let go!" / J: "Neither do I."
  - After hit 4: Supertree Demon: "He's... with the lion... the one that spits water..." / J: "The Merlion. Got it."
  - Hit 5: the Supertree Demon falls.

**Merlion: the Merfang Demon**

- A twisted copy of the Merlion statue: a lion's head on a fish's body, cracked white stone skin.
- It stands on its tail, about twice J's height. Red eyes, sharp fangs where the statue's mouth is.
- Attacks: Water Spout (spits a jet like the real Merlion), Scale Lunge.
- Before the fight:
  - Merfang: "Who dares come to my bay?"
  - J: "I'm looking for Brii. Where is he?"
  - Merfang: "The one with the camera took him. I just guard the water."
  - J: "Then you're in my way."
- Fight (6 hits). No talk after hits 1, 3 and 4.
  - After hit 2, it depends on the form J used for that hit:
    - Water: Merfang: "Water against water? Cute." / J: "Mine has somewhere to be."
    - Fire: Merfang: "Fire? Against the sea? Cute." / J: "Then why are you steaming?"
  - After hit 5: Merfang: "He... went to the lights..." / J: "Thanks for the tip."
  - Hit 6: the Merfang falls.

**Marina Bay: the Light Show Demon**

- A body of glowing neon tubes in purple and blue, like the bay at night.
- Two spotlight eyes that sweep across the ground.
- Attacks: Laser Sweep, Neon Burst.
- Before the fight:
  - Light Show Demon: "Ladies and gentlemen... the main event!"
  - J: "Where is Brii?"
  - Light Show Demon: "Buy a ticket first. It costs... your life!"
  - J: "Then no refunds for you."
- Fight (7 hits). No talk after hits 1, 3 and 5.
  - After hit 2: Light Show Demon: "Enjoy the show... it's your last!" / J: "I've seen better shows."
  - After hit 4: Light Show Demon: "My bulbs! My beautiful bulbs!" / J: "Lights out."
  - After hit 6: Light Show Demon: "He's... right there... look up..." / J: "Thank you."
  - Hit 7: the Light Show Demon falls.

## Open

- Chapters 3–5: the story in each country.
- Final chapter: after J defeats the Shutter Demon, a lot of pictures show, maybe 10, in random order. Not decided: which photos, how they show, and if they come before or after the "Untie Brii" button.
- Thailand order: the Cruise is first (decided). Zoo second and Grand Palace last (boss fight) is a proposal, not decided.
- Thailand demons: draft only, not decided (Cruise: Naga Demon; Zoo: Beast Demon; Grand Palace: Yaksha Demon).
- J's name on screen: "J" or another name. (Him: Brii.)
- The final boss (12 hits): its lines during the fight. The POC's conversation covers only the talk before it.
- Thailand demons: their talk before and during the fight, and their hits, once the demons are decided.

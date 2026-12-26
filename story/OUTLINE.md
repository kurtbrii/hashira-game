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
- At the end of Vietnam, J knows all 23 forms: the 11 Water Breathing forms and the 12 Hinokami Kagura forms. She has all of them in Taiwan. Her only new move there is the Final Form, in the final stage.
- The game saves J's new forms when she finishes a stage, so she keeps them in every later stage.
- The form names are the POC's (`CONFIG.techniques` in `school/game/index.html`). Weaker forms come first. The two dragons come last.

**How J learns them.** No pickup. When the stage's last demon dies (after its last words), a card shows **"You learned new skills!"**. Under it is one small card for each new form: blue for water, red for fire, with the short move name. The player clicks a form card to see it in detail: water or fire, and what the move does. The full title stays for the move's cinematic, so the card shows only the short name. The player closes the card and walks on.

| stage | new water form | new fire form | water / fire after |
|-------|----------------|---------------|--------------------|
| Start (school gate) | First Form: Water Surface Slash | Dance | 1 / 1 |
| Canteen | Second Form: Water Wheel, Third Form: Flowing Dance | Flame Dance | 3 / 2 |
| Classroom Wing | Fourth Form: Striking Tide | Clear Blue Sky | 4 / 3 |
| Green building | none (no fight) | none | 4 / 3 |
| Gardens by the Bay | Fifth Form: Blessed Rain After the Drought | Raging Sun | 5 / 4 |
| Merlion | Sixth Form: Whirlpool | Burning Bones, Summer Sun | 6 / 5 |
| Marina Bay | none | Fire Wheel | 6 / 6 |
| Cruise | Seventh Form: Drop Ripple Thrust, Eighth Form: Waterfall Basin | Setting Sun Transformation | 8 / 7 |
| Zoo | Ninth Form: Splashing Water Flow, Turbulent, Tenth Form: Constant Flux | Sunflower Thrust | 10 / 8 |
| Cu Chi Tunnels | none | Fake Rainbow, Solar Heat Haze | 10 / 10 |
| Mekong River | Eleventh Form: Dead Calm | Beneficent Radiance, Dragon Sun Halo Head Dance | 11 / 12 |
| Yehliu | none (she knows all) | none | 11 / 12 |
| Final stage (Shifen and Jiufen) | Final Form: 9 Years of Love (water and fire as one) | | all + final |

- **The final stage** is the last place in Taiwan. J has the POC's conversation with the Shutter Demon (`CONFIG.dialog` and `CONFIG.talk`), then the POC's climax cutscene (`CONFIG.cutscene`). After it, she unleashes the Final Form: 9 Years of Love (`CONFIG.finalForm`).
  - The conversation, copied word for word from the POC:
    - Shutter Demon: "Hehehe… so the swordswoman finally caught up with me."
    - J: "Put him down. Now."
    - Shutter Demon: "This one? He's the most precious thing I've ever stolen. Even a demon can tell."
    - Brii: "Mmph! (I knew you'd come!)"
    - Shutter Demon: "Why should I give him back to you?"
    - Two buttons: “Because he's mine, and I'm his.” and her first form (the fight starts).
    - After the first button: Shutter Demon: "Ugh. Love makes you humans so annoyingly strong…" / J: "Last chance." / Shutter Demon: "Never! Come and take him, if you can!" Then only her first form (the fight starts).
  - The cutscene, copied word for word from the POC: J falls to her knees. Shutter Demon: "Water AND fire… and still not enough! Hehehe!" Three cards: "Every morning by the sea, I trained the water." / "Every night, I learned to hold the fire." / "Nine years of loving him made me this strong." She stands. J: "I've been training for this…" She shouts: "NOW I'LL SHOW YOU!" Water and fire spiral up around her.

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
| Naga Demon (Cruise) | 6 |
| Beast Demon (Zoo) | 7 |
| Tunnel Demon (Cu Chi Tunnels) | 7 |
| Catfish Demon (Mekong River) | 8 |
| Rock Queen Demon (Yehliu) | 8 |
| Lantern Demon (Shifen and Jiufen) | 9 |
| Shutter Demon, short fight at the end of a country's last stage | 2 |
| Shutter Demon, final boss (Taiwan) | 12 |

## Photos

Every photo that falls lands a few metres away from J, not at her feet. It glows like a heart. J walks to it and picks it up, and then the game shows the photo. So J still walks at the end of each chapter.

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

#### Opening cutscene (about 2 minutes, before the gate)

It plays once, when the game starts, like a movie: black bars, no buttons, and the lines go on by themselves (no taps). It shows how we met: the canteen, nine years ago, in sepia. We are students, not Hashira yet: J wears the SciHigh blouse and apple-green skirt, Brii the SciHigh polo and black pants.

1. Card: "Nine years ago."
2. J stands by a table in the canteen. Brii walks up to her, and they turn to each other.
   - Brii: "Survey lang po. Anong favorite mong tinda sa canteen?"
   - J: "Uhmm, pineapple juice."
3. J turns to go. Brii: "Hi po." She looks back at him. Then he runs off.
4. Fast forward, three cards: "Kuya Chris' siomai, after class." / "He always found her room." / "High school and college ended. They didn't."
5. Montage: three film shots, made for the camera (not the game's worlds), each with a card.
   - "Then they became Hashira." Water and fire spiral up around the two students, a flash, and they stand in their Hashira uniforms. Shout: "HASHIRA"
   - "They hunted demons together." A crowd of demons closes in at night. J cuts through them with water, Brii with fire, and they land back to back.
   - "They bonded so hard, they became inseparable." They walk side by side into a sunset.
6. Today, at the school gate, in colour. Then the gate dialogue (Start).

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
- **Falling photos:** J fights it in a short fight at the end of every country. Each fight leaves exactly one photo, a few metres away; J walks to it and picks it up (see Photos). In the final fight in Taiwan (12 hits), each of the first 10 hits knocks one photo off its cloak (see "Final fight"). They are real photos of Brii and J, in `story/photos/` (the user adds them later).
- A real demon, not a camera: ash-gray skin, two curved black horns, a wide mouth full of sharp teeth, and long claws.
- Two red demon eyes, plus a third eye in the middle of its forehead. The third eye glows white before it opens; the demon flash comes from it.
- An old travel trunk on its back, covered in stickers: Singapore, Thailand, Vietnam, Taiwan.

### 2–5. The countries

- Each country starts the same way: J holds the clue photo, then follows Brii's scent. She says lines like "I can sniff Brii and the demon here."
- Every stage has its own demon. The Shutter Demon fight happens only at the end of the country's last stage.
- Each country ends almost the same way: J gets close to Brii, and they have a short, cute scene. Then the flash comes again, and the Shutter Demon takes Brii to the next country.
- **Hanging Brii:** in every country, Brii hangs from something at the place while J fights the Shutter Demon (Singapore: a palm tree at Marina Bay; Thailand: a tree over the capybara pond at the zoo). It is funny, not dark.
  - A rope goes around his chest and arms, never his neck. He swings and kicks his legs during the fight.
  - His face is a panicked anime face: huge, uneven, bulging white eyes with red veins, tiny pupils that point different ways, a crooked open mouth with both rows of teeth, and sweat drops.
- In Singapore, Thailand and Vietnam, the Shutter Demon does not die: the flash comes after the fight, and it takes Brii to the next country.
- In Taiwan, J wins and the Shutter Demon dies. After it disappears, a button shows: **"Untie Brii"**. The player taps it, and J frees Brii for good:
  1. The rope snaps, and Brii falls flat on his face.
  2. He stands up, with his normal face again, as if nothing happened.
  3. Brii: "Now that the demons are dead, we can continue our date. Shall we?"
- School has no hanging scene: the Shutter Demon only steals Brii there.
- Only one photo falls at the end of a country: the **clue photo**. It is a real photo of Brii and J in the next country, best at its first place (the user adds it), so J knows where to go.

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
   - Shutter Demon: "But he looks so good up there. Like a postcard!"
   - J: "Give him back. He still owes me a date."
   - Shutter Demon: "I already have the photo. Smile!"
   - J: "Not without my make up on!"
   - **Cutscene:** before it can take the photo, J performs her latest Hinokami Kagura form (here: Fire Wheel, which she just learned from the Light Show Demon's stage). It plays by itself; the player does not pick a move.
   - Shutter Demon: "Hey! You ruined the shot!"
   - J: "Then delete it."
4. Short fight (2 hits).
   - After hit 1:
     - Shutter Demon: "Careful! You'll ruin my collection!"
     - J: "That's the plan."
     - Shutter Demon: "Do you know how long these took me? Years!"
     - J: "We were in those years. You only watched."
   - Hit 2: the Shutter Demon does not fall. Shutter Demon: "Ha ha ha! Nice try!"
5. FLASH. Brii and the Shutter Demon are gone.
   - J: "I failed to save him again..."
   - Shutter Demon (only its voice): "Keep that one, I have more..."
   - One photo falls, the only one in this stage. It is the clue photo: a real photo of Brii and J on the cruise in Thailand (the first stage of chapter 3).
   - After J sees the photo: J: "The cruise, then..."
   - A button shows: **"Continue to The Cruise"**. It opens chapter 3.

**Gardens by the Bay: the Supertree Demon**

- Shaped like a Supertree: a purple metal trunk covered in vines, a glowing canopy for a head.
- Its roots crawl on the ground like legs.
- Attacks: Vine Whip, Blood Thorns (from the POC).
- Before the fight:
  - Supertree Demon: "Shh... the garden is sleeping."
  - J: "Then wake up. I want Brii back."
  - Supertree Demon: "He's close. You'll never reach him."
  - J: "Watch me."
- Fight (5 hits). No talk after hits 2 and 4.
  - After hit 1: Supertree Demon: "Stay a while... forever, in my roots!" / J: "I have a date to finish."
  - After hit 3: Supertree Demon: "My thorns never let go!" / J: "Neither do I."
  - Hit 5: the Supertree Demon falls. Its last words: "He's... with the lion... the one that spits water..." / J: "The Merlion. Got it."

**Merlion: the Merfang Demon**

- A twisted copy of the Merlion statue: a lion's head on a fish's body, cracked white stone skin.
- It stands on its tail, about twice J's height. Red eyes, sharp fangs where the statue's mouth is.
- Attacks: Water Spout (spits a jet like the real Merlion), Scale Lunge.
- Before the fight:
  - Merfang: "Who dares come to my bay?"
  - J: "I'm looking for Brii. Where is he?"
  - Merfang: "The one with the camera took him. I just guard the water."
  - J: "Then you're in my way."
- Fight (6 hits). No talk after hits 1, 3, 4 and 5.
  - After hit 2, it depends on the form J used for that hit:
    - Water: Merfang: "Water against water? Cute." / J: "Mine has somewhere to be."
    - Fire: Merfang: "Fire? Against the sea? Cute." / J: "Then why are you steaming?"
  - Hit 6: the Merfang falls. Its last words: "He... went to the lights..." / J: "Thanks for the tip."

**Marina Bay: the Light Show Demon**

- A body of glowing neon tubes in purple and blue, like the bay at night.
- Two spotlight eyes that sweep across the ground.
- Attacks: Laser Sweep, Neon Burst.
- Before the fight:
  - Light Show Demon: "Ladies and gentlemen... the main event!"
  - J: "Where is Brii?"
  - Light Show Demon: "Buy a ticket first. It costs... your life!"
  - J: "Then no refunds for you."
- Fight (7 hits). No talk after hits 1, 3, 5 and 6.
  - After hit 2: Light Show Demon: "Enjoy the show... it's your last!" / J: "I've seen better shows."
  - After hit 4: the bulbs on its shoulders fall off. Light Show Demon: "My bulbs! My beautiful bulbs!" / J: "Lights out."
  - Hit 7: the Light Show Demon falls. Its last words: "He's... right there... look up..." / J: "Thank you."

### 3. Thailand

Order: Cruise (night) → Zoo (Safari World; day, sunset at the end). One demon for each place. Each demon is a twisted version of its place.

New in this chapter: the Shutter Demon gets annoyed, because its stolen photos do not make J forget anything.

**Start (Cruise)**

- J holds the clue photo. J: "A dinner cruise... he's here."
- J: "I can sniff Brii... and the demon. And the buffet."

**Heart memories**

| where | text |
|-------|------|
| Cruise: at the buffet, on the lower deck | "We ate so much at this buffet, we could barely stand up!" |
| Cruise: at the rail, on the top deck | "Remember the wind up here? I thought it would blow us away." |
| Cruise: in the open middle of the top deck | "The music played, the ship kept moving, and we just danced." |
| Zoo: by the capybaras | "So many animals here... and we never got to feed the capybara... Brii is still sad about it." |
| Zoo: at the elephant show | "Remember the elephant that could paint? And then it danced, too!" |
| Zoo: at the tiger cub corner | no text; shows the real photo |
| Zoo: at the giraffe terrace | no text; shows the real photo |
| Zoo: at the zebra field | no text; shows the real photo |

**End (Zoo, at sunset, after the Beast Demon falls)**

1. J finds Brii hanging from a tree over the capybara pond (see "Hanging Brii"). The capybaras sit below him and stare, very calm.
   - Brii: "J! The capybaras are judging me!"
   - J: "You're hanging over their pond. I'd judge you too."
   - Brii: "...Did you bring them any food?"
2. Cute scene. The sun sets on the pond, and it goes quiet.
   - Brii: "Next time, we feed them. You and me."
   - J: "Next time. It's a date."
3. The Shutter Demon steps out. Before the fight:
   - Shutter Demon: "I took your photos. Why do you still remember?!"
   - J: "Because I was there. You only have the paper."
   - Shutter Demon: "Then I'll take a better one. Smile!"
   - J: "Oh no, you don't!"
   - **Cutscene:** before it can take the photo, J performs her latest Hinokami Kagura form (here: Sunflower Thrust, which she just learned at the Zoo). It plays by itself, as in Singapore.
4. Short fight (2 hits).
   - After hit 1: Shutter Demon: "Watch the lens!" / J: "Watch the sword."
   - Hit 2: a photo falls off its cloak. Shutter Demon: "Take it! It's blurry anyway!" Clue photo: a real photo of Brii and J at the Cu Chi Tunnels, Vietnam.
5. FLASH. Brii is gone.

**Cruise: the Naga Demon**

- A long river serpent with dark scales and a gold crest. Its scales glow purple and pink, like the ship's lights.
- Its body wraps around the ship, and its head rises over the top deck.
- Attacks: River Coil, Tidal Bite.
- J starts on the lower deck, at the dinner tables. She climbs to the top deck for the fight.
- Before the fight:
  - Naga: "Good evening. Table for one?"
  - J: "Table for two. He's just late."
  - Naga: "He isssn't coming. You are the dinner."
  - J: "I hope you like it spicy."
- Fight (6 hits). No talk after hits 1, 3 and 5.
  - After hit 2: Naga: "I will pull thisss ship under!" / J: "Not before dessert."
  - After hit 4: Naga: "Ssstop rocking the boat!" / J: "You're the one hugging it."
  - Hit 6: the Naga falls into the river. Its last words: "He's... with the animalsss... behind the barsss..." / J: "The zoo. Enjoy your swim."

**Zoo: the Beast Demon**

- Several animals stitched into one: a tiger's body, an elephant's trunk, a crocodile's tail.
- A zookeeper's cap sits on its head, and a ring of keys hangs from its neck. It is the keeper, and people are the exhibit.
- Attacks: Pounce, Trunk Slam.
- Before the fight:
  - Beast: "Welcome! Please do not feed the humans."
  - J: "Where's Brii?"
  - Beast: "The loud one? He kept waving at the animals."
  - J: "...Yeah, that's him."
  - Beast: "I have an empty cage. Just your size."
- Fight (7 hits). No talk after hits 1, 3, 5 and 6.
  - After hit 2: Beast: "Bad human! Sit!" / J: "You first."
  - After hit 4: Beast: "Feeding time!" / J: "Kitchen's closed."
  - Hit 7: the Beast falls. Its last words: "He's... by the pond... with the capybaras..." / J: "Good boy."

### 4. Vietnam

Order: Cu Chi Tunnels → Mekong River. One demon for each place. Each demon is a twisted version of its place.

**Start (Cu Chi Tunnels)**

- J holds the clue photo. J: "The Cu Chi Tunnels... he's here."
- J: "I can sniff Brii... and a lot of dirt."

**Heart memories**

| where | text |
|-------|------|
| Cu Chi Tunnels: inside a narrow tunnel | "We almost got suffocated in there!" |
| Cu Chi Tunnels: on the long walk | "So much walking... my legs almost gave up." |
| Cu Chi Tunnels: in front of the photo's arch | "It's amazing how the Vietnamese dug all of this." |
| Mekong River: on the boat | "Remember our little boat? We just sat close and watched the river go by." |
| Mekong River: at the fruit table | "You loved those fruits so much. You just kept eating!" |
| Mekong River: at the lambanog jar | "I tried the lambanog with the serpent inside... Yuck." |

**End (Mekong River, at sunset, after the Catfish Demon falls)**

1. J finds Brii hanging under a bamboo monkey bridge, his feet just above the water (see "Hanging Brii").
   - Brii: "J! Something keeps nibbling my shoes!"
   - J: "Then lift your feet."
   - Brii: "I've been lifting them for an hour!"
2. Cute scene, on a small boat.
   - Brii: "Three countries, and you still came."
   - J: "I'd come for a hundred."
3. The Shutter Demon steps out, desperate. Before the fight:
   - Shutter Demon: "New plan. If you won't forget him, I'll keep him forever."
   - J: "You can't even keep a photo."
   - **Cutscene:** before it can take the photo, J performs her latest Hinokami Kagura form (here: Dragon Sun Halo Head Dance, which she just learned at the Mekong). It plays by itself, as in Singapore.
4. Short fight (2 hits).
   - After hit 1:
     - Shutter Demon: "My photos! Three countries, and you still remember him?!"
     - J: "Nine years don't fit in your camera."
     - Brii (still tied, flopping on the deck): "Go, J! ...And then untie me, please!"
   - Hit 2: the Shutter Demon does not fall.
     - Shutter Demon: "Hehehe... You won't let go of him, will you?"
     - J: "Not in this life."
     - Shutter Demon: "Then I'll take him where it all ends. Smile!"
5. FLASH.
   - Brii (during the flash): "Find me, J—!"
   - Brii and the Shutter Demon are gone.
   - J: "Not again..."
   - Shutter Demon (only its voice): "Last stop, Hashira. Come say goodbye to him."
   - One photo falls: the clue photo, a real photo of Brii and J at Yehliu, Taiwan.
   - J: "Taiwan. This ends there."

**Cu Chi Tunnels: the Tunnel Demon**

- A huge mole-centipede made of red clay and roots, with glowing eyes and shovel claws. Only about the earth: no war imagery.
- J fights it inside the tunnels.
- Attacks: Cave In, Root Grab.
- Before the fight:
  - Tunnel Demon: "Who is stomping on my roof?"
  - J: "Someone looking for Brii."
  - Tunnel Demon: "Down here, nobody finds anybody."
  - J: "Good thing I have a good nose."
- Fight (7 hits). No talk after hits 1, 3, 5 and 6.
  - After hit 2: Tunnel Demon: "Lost yet, little one?" / J: "I'm just small enough to fit."
  - After hit 4: Tunnel Demon: "I'll bury you!" / J: "Not after our date!"
  - Hit 7: the Tunnel Demon falls. Its last words: "He's... where the water is brown... and the boats are small..." / J: "The Mekong."

**Mekong River: the Catfish Demon**

- A giant muddy catfish with long whiskers and a broken boat stuck on its back.
- Attacks: Whisker Lash, Mud Wave.
- Before the fight:
  - Catfish Demon: "No boat crosses my river."
  - J: "I'm not crossing. I'm collecting my boyfriend."
  - Catfish Demon: "The noisy one? He scared away my dinner."
  - J: "..."
  - J: "Yeah... That's him."
- Fight (8 hits). No talk after hits 1, 3, 4, 6 and 7.
  - After hit 2: Catfish Demon: "You're getting wet!" / J: "I use Water Breathing."
  - After hit 5: Catfish Demon: "My whiskers! I just grew those!" / J: "Wait until I cut your head."
  - Hit 8: the Catfish Demon falls. Its last words: "He's... under the little bridge..." / J: "Thanks. Stay down."

### 5. Taiwan

Order: Yehliu (day, by the sea) → Shifen and Jiufen (night, final stage). One demon for each place. Each demon is a twisted version of its place.

**Start (Yehliu)**

- J holds the clue photo. J: "Yehliu... he's here."
- J: "I can sniff Brii... and the sea."

**Heart memories**

| where | text |
|-------|------|
| Yehliu: by the Queen's Head | "We never got our picture with the Queen's Head. The line was so long! It's okay, though." |
| Yehliu: in the open, by the sea | "Sunny, then rainy, then sunny again. Remember that weather?" |
| Yehliu: on the muddy path | "Sooo much walking, and so much mud! But we got sooo many good pictures." |

**Yehliu: the Rock Queen Demon**

- A twisted version of the Queen's Head rock, with a stone crown and mushroom-rock fists.
- Attacks: Stone Fists, Sea Spray.
- Before the fight:
  - Rock Queen: "Bow to the queen."
  - J: "I only came for my boyfriend."
  - Rock Queen: "I've waited thousands of years. He can wait too."
  - J: "He really can't. He gets hungry."
- Fight (8 hits). No talk after hits 1, 3, 4, 6 and 7.
  - After hit 2: Rock Queen: "Careful, my neck is delicate!" / J: "Thanks for telling me."
  - After hit 5: Rock Queen: "You're ruining a national treasure!" / J: "You started it."
  - Hit 8: the Rock Queen falls. Its last words: "He's... where the wishes fly..." / J: "Shifen."

**Shifen and Jiufen: the Lantern Demon**

- J arrives. J: "Shifen... the last one. I can feel it."
- Heart memories (the user's words, as J remembers them):

| where | text |
|-------|------|
| Jiufen: on the lantern steps | "So many stairs, so many people... but Brii held my hand the whole way." |
| Jiufen: at the top, by the view | "The view from up here... definitely looked like a movie." |
- A giant torn sky lantern with a burning mouth and long paper arms.
- Attacks: Falling Embers, Paper Storm.
- Before the fight:
  - Lantern Demon: "Make a wish, little swordswoman."
  - J: "I wish you'd move."
  - Lantern Demon: "Wishes here go up... and never come back."
  - J: "Then I'll go up and get him."
- Fight (9 hits). No talk after hits 1, 3, 4, 6, 7 and 8.
  - After hit 2: Lantern Demon: "You're burning with worry!" / J: "I've got water for that."
  - After hit 5: Lantern Demon: "My paper! You tore my paper!" / J: "Should've used thicker paper."
  - Hit 9: the Lantern Demon falls. Its last words: "He's... up there... with the one who takes pictures..." / J: "Then that's where I'm going."

**Final fight (Shifen and Jiufen): the Shutter Demon**

1. Brii hangs from a giant sky lantern, just high enough to keep him kicking (see "Hanging Brii").
2. The talk before the fight: the POC's conversation (see "The final stage").
3. Fight (12 hits).
   - After hit 2: Shutter Demon: "I have every memory of you!" / J: "You have pictures. I have him."
   - After hit 4: Shutter Demon: "Nine years? I'll erase every one!" / J: "Try."
   - After hit 6: Brii: "J! I'm getting dizzy up here!" / J: "Almost done!"
   - After hit 8: Shutter Demon: "Why won't you give up?!" / J: "You watched us. You should know."
   - Hits 1 to 10: each hit breaks a piece of its armor. One photo flies off its cloak and lands on the ground near it, and the cloak gets smaller. The photos stay on the ground, in order: `story/photos/ending/01.jpg` to `10.jpg`, square copies of the user's photos in `story/photos/10-images/` (both kept off git: the repo is public).
   - After hit 11: J falls to her knees, the POC's cutscene plays, and she uses the Final Form: 9 Years of Love (hit 12).
4. The Shutter Demon breaks apart. A button shows: **"Collect All Images"**. The player taps it: the 10 photos fly to J, then an album shows them one polaroid at a time, with a counter ("3 / 10"). The player turns them with the ◀ ▶ buttons (or the arrow keys, or a swipe); after the last photo comes the first again. Only the **"Finished Looking"** button closes the album.
5. The "Untie Brii" button shows (see "Hanging Brii").

**After (the end of the game)**

From "Untie Brii" on, it plays like a movie, as the opening does; only walking up the steps is playable.

1. She walks up and unties him. Brii: "Now that the demons are dead, we can continue our date. Shall we?"
   - J: "Yes! I'm so excited!"
   - She takes his hand, and Brii follows her again.
2. They walk together up the lantern steps of Jiufen. The player can still walk; no demons, no fights.
3. At the top, they let go of a sky lantern together. Words on it: "9 years. Many more."
4. Ending cutscene (about 1 minute). It mirrors the opening: this time, he stays.
   - The camera follows the lantern up and pulls back over Jiufen at night.
   - One film shot per card, made for the camera (not the game's worlds): "A canteen survey." (the two students by a canteen table, in sepia) / "Singapore." (the Merlion and Marina Bay Sands at night) / "Thailand." (a long-tail boat, Wat Arun at sunset) / "Vietnam." (a small boat on the misty Mekong, under conical hats) / "Taiwan." (sky lanterns rise over the Shifen railway)
   - Back to the two of them at the lookout. Brii walks up and turns to her, nervous like nine years ago.
   - Brii: "Survey lang po."
   - J: "Again?"
   - Brii: "Anong favorite mong tinda sa canteen?"
   - J: "Pineapple juice. Still."
   - Brii: "Hi, my love."
   - He doesn't run this time. Card: "This time, he stayed."
5. The ending card (the POC's `CONFIG.ending`): **Happy anniversary.** "You found me at school, you found me again today, and I hope you keep finding me for the rest of our lives."
6. A "Play again" button. It starts the whole game again, from the opening cutscene.

## Open

- Final chapter: the 10 real photos for the end (the user sends them later).
- J's name on screen: "J" or another name. (Him: Brii.)

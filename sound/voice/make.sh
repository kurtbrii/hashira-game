#!/bin/sh
# The recorded voices: J's (each technique's full title and each shout, VOICEVOX's 暁記ミタマ, angry style) and the
# demons' (laughs, attack calls and grunts, VOICEVOX's ちび式じい), made free and offline (credits in the README). The game plays these files, so a hosted game needs no
# VOICEVOX. The kana give the anime's readings, phrase by phrase as fight.js shows them. To remake them after a title
# changes, start the VOICEVOX engine (it listens on 127.0.0.1:50021), then run:  sh sound/voice/make.sh
set -e
cd "$(dirname "$0")"
API=http://127.0.0.1:50021 SPEAKER=123  # 暁記ミタマ, 怒り
tmp="${TMPDIR:-/tmp}/hashira-voice.wav"
line() {  # line <file name> <text>: the engine reads the text, faster, with short pauses and more feeling, then speaks it
  curl -sf -X POST -G --data-urlencode "text=$2" "$API/audio_query?speaker=$SPEAKER" \
    | python3 -c 'import json, sys; q = json.load(sys.stdin); q.update(speedScale=1.3, pauseLengthScale=0.4, intonationScale=1.5, volumeScale=1.3); print(json.dumps(q))' \
    | curl -sf -X POST -H "Content-Type: application/json" --data-binary @- "$API/synthesis?speaker=$SPEAKER" -o "$tmp"
  afconvert -f m4af -d aac "$tmp" "$1.m4a"
}
line water-surface-slash "ぜんしゅうちゅう、みずのこきゅう、いちのかた、みなもぎり！"
line water-wheel "ぜんしゅうちゅう、みずのこきゅう、にのかた、みずぐるま！"
line flowing-dance "ぜんしゅうちゅう、みずのこきゅう、さんのかた、りゅうりゅうまい！"
line striking-tide "ぜんしゅうちゅう、みずのこきゅう、しのかた、うちしお！"
line blessed-rain-after-the-drought "ぜんしゅうちゅう、みずのこきゅう、ごのかた、かんてんのじう！"
line whirlpool "ぜんしゅうちゅう、みずのこきゅう、ろくのかた、ねじれうず！"
line drop-ripple-thrust "ぜんしゅうちゅう、みずのこきゅう、しちのかた、しずくはもんづき！"
line waterfall-basin "ぜんしゅうちゅう、みずのこきゅう、はちのかた、たきつぼ！"
line splashing-water-flow-turbulent "ぜんしゅうちゅう、みずのこきゅう、くのかた、すいりゅうしぶき、らん！"
line constant-flux "ぜんしゅうちゅう、みずのこきゅう、じゅうのかた、せいせいるてん！"
line dead-calm "ぜんしゅうちゅう、みずのこきゅう、じゅういちのかた、なぎ！"
line dance "ひのかみかぐら、えんぶ！"
line flame-dance "ひのかみかぐら、えんぶ！"
line clear-blue-sky "ひのかみかぐら、へきらのてん！"
line raging-sun "ひのかみかぐら、れつじつこうきょう！"
line burning-bones-summer-sun "ひのかみかぐら、しゃっこつえんよう！"
line fire-wheel "ひのかみかぐら、かしゃ！"
line setting-sun-transformation "ひのかみかぐら、しゃようてんしん！"
line sunflower-thrust "ひのかみかぐら、ようかとつ！"
line fake-rainbow "ひのかみかぐら、げんにちこう！"
line solar-heat-haze "ひのかみかぐら、ひりんかげろう！"
line beneficent-radiance "ひのかみかぐら、ききおんこう！"
line dragon-sun-halo-head-dance "ひのかみかぐら、にちうんのりゅう、かぶりまい！"
line nine-years-of-love "ぜんしゅうちゅう、こうちょうのこきゅう、ついのかた、きゅうねんのあい！"
line hashira "はしら！"
line now-i-ll-show-you "ナウ、アイル、ショウ、ユー！"  # the English shout, in her voice
SPEAKER=42  # the demons: ちび式じい
line demon-laugh-1 "ふはははは！"
line demon-laugh-2 "ひっひっひっひ…"
line demon-laugh-3 "くっくっく…"
line demon-art "けっきじゅつ！"
line demon-attack "くらえっ！"
line demon-hurt-1 "ぐあっ！"
line demon-hurt-2 "ぐうっ！"
line demon-hurt-3 "がはっ！"
# shortcut: 1.3x speed fits a water title (3.3-3.8 s) to its strike at 3.4 s; time each line to fight.js B if it must land exactly
rm -f "$tmp"

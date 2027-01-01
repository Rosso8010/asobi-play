/* あそびのくに offline cache */
var CACHE = 'asobi-v167-play-r1' + self.registration.scope;
var ASSETS = [
  './studio167.js','./studio167.css','./studio166.js','./studio166.css',
  './fieldbook.css','./fieldbook.js','./footprints.css','./footprints.js', './tinker.css','./tinker.js', './curator.css', './curator.js', './paint-lab.css', './paint-lab.js', './tile-trace.js','./tile-trace.css', './number-walk.js','./number-walk.css', './star-counter.js','./star-counter.css', './key-stage.css', './key-stage.js', './pitch-room.js', './pitch-room.css', './music-room.css', './pad-table.js', './pad-table.css',
  './numbers160.css','./workshop.css','./workshop.js','./letters.css','./letters.js',
  './play-lab.js','./play-lab.css',
  './garden-toys.webp','./garden.js','./garden.css','./trail-lands.webp','./kana-son.mp4',
  './playroom.css','./playroom.js','./play-toys.webp','./music-toys.webp','./kana-pair.mp4','./words-one.webp','./words-two.webp',
  './audio/book-v1.bin','./rush-art/toy0.webp','./rush-art/toy1.webp','./rush-art/toy10.webp','./rush-art/toy11.webp','./rush-art/toy12.webp','./rush-art/toy13.webp','./rush-art/toy14.webp','./rush-art/toy15.webp','./rush-art/toy2.webp','./rush-art/toy3.webp','./rush-art/toy4.webp','./rush-art/toy5.webp','./rush-art/toy6.webp','./rush-art/toy7.webp','./rush-art/toy8.webp','./rush-art/toy9.webp',
  './rush-art/book-apple.webp','./rush-art/book-bite.webp','./rush-art/book-core.webp','./rush-art/book-glasses.webp','./rush-art/book-hen.webp','./rush-art/book-house.webp','./rush-art/book-mittens.webp','./rush-art/book-parasol.webp','./rush-art/book-wings.webp',
  './rush-book.js','./rush-book.css','./rush-art/five.mp4','./rush-art/window.webp',
  './rush-art/book-bud.webp','./rush-art/book-cake.webp','./rush-art/book-chick.webp','./rush-art/book-egg.webp','./rush-art/book-flower.webp','./rush-art/book-nest.webp','./rush-art/book-rocket.webp','./rush-art/book-ruby.webp','./rush-art/book-sprout.webp',
  './koro.js','./koro.css','./koro-worlds.webp','./koro-smile.webp',
  './songbook-v1.webp','./duet-v1.webp','./charms-v1.webp',
  './vistas-v1.webp',
  './',
  './index.html',
  './audio/capsule-roll.mp3', './audio/capsule-open.mp3',
  './audio/paint-drop.mp3', './audio/paint-rub.mp3', './audio/paint-wash.mp3', './audio/paint-score.mp3',
  './spark-demo1.mp4',
  './spark-forest.webp','./spark-timber.webp','./spark-glade.webp','./spark-sky.webp',
  './studio158.css','./studio158.js','./studio157.css','./studio157.js','./sky.svg','./touch.js','./islands.js','./islands.css','./island.webp','./touch.css','./discovery.css','./discovery.js','./spark.js', './spark.css', './travel-world.js', './journey.js', './journey.css', './play-icons.js', './wet-paint.js', './atelier.js', './atelier.css', './world-core.js',
  './play-stars.js',
  './clock-game.js',
  './clock-game.css',
  './clock-workshop.webp',
  './rush-experience.css',
  './audio/trail-v1.bin','./audio/friends-v1.bin','./mode-coach.js','./audio/coach-v1.bin','./voice-coach.js','./audio/zunda-v1.bin','./rush-studio.js','./rush-meadow.webp','./audio/rush-pick.mp3','./audio/rush-try.mp3','./audio/rush-beat.mp3','./audio/rush-enter.mp3','./audio/rush-win.mp3','./audio/rush-five.mp3',
  './minigame-preview.html',
  './number-art.js',
  './quest.js',
  './museum.js',
  './museum.css',
  './museum-room.webp',
  './museum-skeleton.webp',
  './capsule.js','./motion.js','./bakery.css','./bakery.js','./bakery-counter.js','./polish.js','./polish.css','./audio/counter-v1.bin','./audio/bakery-fx.wav','./play-guide.js','./audio/guide-v1.bin','./audio/bakery-v1.bin',
  './museum-planets.webp',
  './museum-fossils.webp',
  './quest.css',
  './japan-map.js',
  './redesign.css',
  './redesign.js',
  './play-next.js','./play-next.css','./studio.js','./studio-kana-dictionary.json','./studio-kana-dictionary-LICENSE.txt','./studio-card-sparkle.webp','./studio-card-filigree.webp',
  './backup.js',
  './manifest.webmanifest',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  './home-world.webp',
  './home-mode-icons-v1.png',
  './mode-math.webp',
  './mode-motion.webp',
  './mode-learning.webp',
  './mode-creative.webp',
  './piano-stage-art.webp',
  './audio/piano/C3.mp3',
  './audio/piano/Ds3.mp3',
  './audio/piano/Fs3.mp3',
  './audio/piano/A3.mp3',
  './audio/piano/C4.mp3',
  './audio/piano/Ds4.mp3',
  './audio/piano/Fs4.mp3',
  './audio/piano/A4.mp3',
  './audio/piano/C5.mp3',
  './kanji-studio-art.webp',
  './controls.js','./controls.css','./romaji.js','./romaji.css','./coloring.css','./coloring.js','./coloring-atlas-v1.png',
  './rush-world.webp',
  './rush-world-candy.webp',
  './rush-world-space.webp',
  './rush-animals.webp',
  './rush-objects-a.webp',
  './rush-objects-b.webp',
  './rush-props.webp',
  './rush-success.png',
  './rush-paper.png',
  './rush-bin.png',
  './mofu-wars/',
  './mofu-wars/index.html',
  './mofu-wars/redesign.css',
  './mofu-wars/battle-worlds.webp',
  './mofu-wars/battle-worlds-2.webp',
  './mofu-wars/battle-impact-v12.webp',
  './mofu-wars/battle-bases-v13.webp',
  './mofu-wars/mofu-new-heroes.webp',
  './mofu-wars/mofu-war-v5-hero.webp',
  './mofu-wars/mofu-base-v5.webp',
  './mofu-wars/mofu-gacha-v5.webp',
  './mofu-wars/mofu-sprite-mofu.webp',
  './mofu-wars/mofu-sprite-tama.webp',
  './mofu-wars/mofu-sprite-usa.webp',
  './mofu-wars/mofu-sprite-buta.webp',
  './mofu-wars/mofu-sprite-nezu.webp',
  './mofu-wars/mofu-sprite-hachi.webp',
  './mofu-wars/mofu-sprite-hebi.webp',
  './mofu-wars/mofu-sprite-doron.webp',
  './mofu-wars/mofu-sprite-kyojin.webp',
  './mofu-wars/mofu-sprite-dragon.webp',
  './mofu-wars/mofu-sprite-oni.webp',
  './mofu-wars/mofu-sprite-majin.webp',
  './mofu-wars/mofu-sprite-gearboss.webp',
  './mofu-wars/mofu-sprite-whale.webp',
  './mofu-wars/mofu-sprite-ryu.webp',
  './mofu-wars/mofu-sprite-uni.webp',
  './mofu-wars/mofu-sprite-lion.webp',
  './mofu-wars/mofu-sprite-majo.webp',
  './mofu-wars/mofu-sprite-hoshi.webp',
  './mofu-wars/mofu-sprite-niji.webp',
  './mofu-wars/mofu-sprite-fenix.webp',
  './mofu-wars/mofu-sprite-lumina.webp',
  './mofu-wars/mofu-sprite-sol.webp',
  './mofu-wars/mofu-sprite-tanuki.webp',
  './mofu-wars/mofu-sprite-haku.webp',
  './mofu-wars/mofu-sprite-komet.webp',
  './mofu-wars/mofu-sprite-tako.webp',
  './mofu-wars/mofu-sprite-same.webp',
  './mofu-wars/mofu-sprite-robo.webp',
  './mofu-wars/mofu-sprite-fuku.webp',
  './mofu-wars/mofu-sprite-panda.webp',
  './mofu-wars/mofu-sprite-hari.webp',
  './mofu-wars/mofu-sprite-kame.webp',
  './mofu-wars/mofu-sprite-kuma.webp',
  './mofu-wars/mofu-sprite-tori.webp',
  './mofu-wars/mofu-sprite-kaeru.webp',
  './mofu-wars/mofu-sprite-pen.webp',
  './mofu-wars/mofu-sprite-kitsu.webp',
  './mofu-wars/mofu-sprite-risu.webp',
  './mofu-wars/mofu-sprite-kapu.webp',
  './mofu-wars/mofu-sprite-luna.webp',
  './mofu-wars/mofu-sprite-mogu.webp',
  './mofu-wars/mofu-sprite-goat.webp',
  './mofu-wars/mofu-sprite-otter.webp',
  './mofu-wars/mofu-sprite-koala.webp',
  './mofu-wars/mofu-sprite-shika.webp',
  './mofu-wars/mofu-sprite-hamu.webp',
  './mofu-wars/mofu-sprite-kani.webp',
  './mofu-wars/mofu-sprite-obake.webp',
  './mofu-wars/mofu-sprite-karasu.webp',
  './mofu-wars/mofu-sprite-dokuro.webp',
  './mofu-wars/mofu-sprite-gaki.webp',
  './mofu-wars/mofu-sprite-drill.webp',
  './mofu-wars/mofu-sprite-haguru.webp',
  './mofu-wars/mofu-sprite-batto.webp',
  './mofu-wars/mofu-sprite-shell.webp',
  './mofu-wars/mofu-sprite-moon.webp',
  './mofu-wars/mofu-sprite-coral.webp',
  './mofu-wars/mofu-sprite-jelly.webp',
  './mofu-wars/mofu-sprite-abyss.webp',
  './mofu-wars/manifest.webmanifest',
  './mofu-wars/sw.js',
  './rush-art/apple.webp',
  './rush-art/baby-chick.webp',
  './rush-art/ball.webp',
  './rush-art/balloon.webp',
  './rush-art/basket.webp',
  './rush-art/bear.webp',
  './rush-art/box.webp',
  './rush-art/butterfly.webp',
  './rush-art/cake.webp',
  './rush-art/candle.webp',
  './rush-art/car.webp',
  './rush-art/cat.webp',
  './rush-art/chest.webp',
  './rush-art/chick.webp',
  './rush-art/child.webp',
  './rush-art/cow.webp',
  './rush-art/dog.webp',
  './rush-art/egg.webp',
  './rush-art/elephant.webp',
  './rush-art/fish.webp',
  './rush-art/flag.webp',
  './rush-art/flower.webp',
  './rush-art/fly.webp',
  './rush-art/frog.webp',
  './rush-art/hole.webp',
  './rush-art/lion.webp',
  './rush-art/mole.webp',
  './rush-art/net.webp',
  './rush-art/panda.webp',
  './rush-art/pig.webp',
  './rush-art/rabbit.webp',
  './rush-art/rocket.webp',
  './rush-art/sprout.webp',
  './rush-art/star.webp',
  './rush-art/umbrella.webp',
  './rush-art/key.webp',
  './rush-art/drum.webp',
  './rush-art/bell.webp',
  './rush-art/crown.webp',
  './rush-art/wand.webp',
  './audio/playlist.json',
  './audio/きらきらぼし.mp3',
  './audio/よろこびのうた.mp3',
  './audio/かえるのうた.mp3',
  './audio/メリーさんのひつじ.mp3',
  './audio/エリーゼのために.mp3',
  './audio/トルコこうしんきょく.mp3',
  './audio/パターン1.mp3',
  './audio/パターン2.mp3',
  './audio/パターン3.mp3',
  './audio/パターン4.mp3',
  './audio/パターン5.mp3'
];
// REUSE-START. Only large static assets are eligible. The app shell always comes from this release.
// Regenerate this table from the exact file bytes with qa/asset-map164.cjs.
const verifiedAssets={"./garden-toys.webp":"PfUWa6IkYQgHQ4LszUO7ejOIhAg2NNxSXyOiuMf5e+Q=","./trail-lands.webp":"IiRRYkDZGp8A7Y2Xswqh+IRit9x8wupFn+e2oy+t4O4=","./play-toys.webp":"z9xYvoGjWN2alDxuHkRt7KpQO4JI3olvPPLfk0H0C4k=","./music-toys.webp":"huT7ynooSAkxDRTThDyPl84zk9pldsfLMK32VFEsEpg=","./words-one.webp":"BCse/wMygXnKWswyQVRLXv9quS/wE/JEzbBfBV2QqK4=","./words-two.webp":"cX4AoPrbRsGAKY3tmkd5LNhU7Am20izb6nXIWAp8jr0=","./audio/book-v1.bin":"awtaOTC9y7LCe1cZYKlHXP4TvTILw/D4y6yKO+UoZxk=","./rush-art/five.mp4":"r2QTsrp5AETFqVyA6IksSkTS5iaiOgcmJgSOVTkWX9w=","./rush-art/window.webp":"8vaQRGWb7tgINEuhTzmZi7b3CCgtFsi+SqOooEU3pSM=","./rush-art/book-flower.webp":"YZUx5msel6ZSaOUXgUkhK9iy7lU6VcysO1W5SuvsIlY=","./rush-art/book-nest.webp":"rSuMaMJWy2LbqIX1r2CJt044o/xYHjhPAyZ27aQxpi0=","./koro-worlds.webp":"GF7rDBzNnny2YUfiPUIh4s1T9LyYqLNpAsuTxt6RkO0=","./koro-smile.webp":"xBKJ1BtJ4cV/hYFNu6OyxzCfZnD1YeVX+cmAJYA2Qv8=","./songbook-v1.webp":"hSXUYqzPn96OeJYsgmVJiyYDqyWmY7WGm2aU+BX4QQw=","./duet-v1.webp":"GxEmWvBaHyyTs/pdgv1OQ0JtZwhd5RhU7jmOtZnqbbQ=","./charms-v1.webp":"Mu73XQ88p2BfSa4HY71TsYsQQFCXWZnEiGNtm7fvh5w=","./vistas-v1.webp":"3DmY4cFwqKhyLiSSgPfIYNoOgpbmcsh2zeZCCHEdjQU=","./spark-demo1.mp4":"jowIhJHgHIni0RVCOkPHvQXnXSnAhpXZ3xgLjERmlZg=","./spark-forest.webp":"MlmiZnDL2gQdhAZ1HWUW1caSuA9cVi/V1f4cmqgd9EE=","./spark-timber.webp":"4sVpnT4uto/aDjghaBdVQ7JCAIZBvnVjSFsTWei0FIA=","./spark-glade.webp":"cTdlo8rPWuBolUiuzU/6l9ce5RU118fir4hhtQdYlkQ=","./spark-sky.webp":"GLxn6FDSu4hPDuZpWvsL7dRE8iPSochrQ4CQcLLf+9Q=","./island.webp":"EQXGmM89+P3JBIH/QOeTAR9lc4X8xKfBCMo/tDiM3bg=","./clock-workshop.webp":"kePitx9gYyM3oZuxW5sHWE0JqHkYUsV2VetatirMsWs=","./audio/trail-v1.bin":"IkTU2kY+Dv2aipKKNOQoiie5+OMd1xxP2tmTWsyzEVE=","./audio/friends-v1.bin":"t5drgeQIK2HFooVFHP+LyD6GJrYKrYOQSVHosQ8LsMQ=","./audio/coach-v1.bin":"QBdf+YAy2vifhR43lOTng+jYRG0663aXYW3JG5jM5uY=","./audio/zunda-v1.bin":"3DS/cfJrbZrsoPyHVRmXK9tZReN6sjODpYsAtLpfAso=","./rush-meadow.webp":"+dCnatzAd0s+z6BOc1OjyQRvuRu3piJquOMY1arkGi0=","./museum-room.webp":"EpmlkBoUW3ipVtj/gJ+xmdpIdgzH4hMV/7ZZFr27mVM=","./museum-skeleton.webp":"UCORWJnaIo8cRlnu+NZ2PCer537WNdcXMGgmas8wGP8=","./audio/counter-v1.bin":"mCPh93iVV1S6ldKOsgFvXnUoUOuAHBBWk+Ut4nhiHKs=","./audio/bakery-fx.wav":"5qMNskI9JbmCueHwasNr2jDLFAxf9ccnnBieZNVghu4=","./audio/guide-v1.bin":"DrjHiowJjOt/wDWFN7g4zCxL1EPMCOMooB7VprZR5HE=","./audio/bakery-v1.bin":"Jdd9mISwsPntH6+QAqG5MvfLsJG7/kpy8J0JPhUuVd4=","./museum-planets.webp":"z02nFI1cCsZlQHTZKFCUtluMpgpGZ+Jdi5nYrlK4/+w=","./museum-fossils.webp":"Pmx/TIqkmrcqXz9+4anlR86MNbneDtuW6yLK5TeI/WQ=","./studio-kana-dictionary.json":"eZKPM82bgYOd6eP6i7bpwrrI5wZv1UiVfmt326FMvYs=","./studio-card-filigree.webp":"S3FfwmmQyf4PRFr6zA+LBAvUpgkTi5+gcK7FrQ9qg1c=","./icon-512.png":"f4fYdwDGabmM4KLY7XYpsnIAxQIaxh4x34jUsTzPcOg=","./home-world.webp":"yHisOuF5jARgM+L66H27s1vHsBPNFxHc3fnyOgs65E0=","./home-mode-icons-v1.png":"9+Nhh3RgHP9XToDXuzTCAcCV/wxExh8nzqX1YHVaLOk=","./mode-math.webp":"asiQPT7YnWvNYWnjoPrtIUqCUsqC+9uWznqzPno5lSw=","./mode-motion.webp":"hbQowk4NointdsvvJe+ZWwZkofQKBsDiaDeq4lypu5w=","./mode-learning.webp":"KVQLHp68+d9mjaEA8POnSfZVxM9lPM6gaADjKGRoOCE=","./mode-creative.webp":"2XUHlrYrI8v4e4Q16tm3x4okszuWe3HMcbqtSDitWZ8=","./piano-stage-art.webp":"T95qVpsNI1QhL/iy93rOBSPj1+adTFTsIX9nEXQ2yDk=","./audio/piano/C3.mp3":"u3Ddkh2Bs92lYcGbXAKSkq5ab7oZR+NkvydCGM4ZqdE=","./audio/piano/Ds3.mp3":"T+c+o/LFmh2/s1z/HZ2KnjjLEu85qRoTCDcpVEza/tU=","./audio/piano/Fs3.mp3":"lg/v2Q9WYIt+35WNrf7KiTz/V0SrkDTWHkGUAf5Fzpw=","./audio/piano/A3.mp3":"jhCP4ijjTjL2tOYe//cy7sUwWKnm8FqNjnGVmLEyxPk=","./audio/piano/C4.mp3":"aJ6qTC/X8poswOOG7sRiFW1SOofXASaeXiRY5mBW9PY=","./audio/piano/Ds4.mp3":"Zj6Ls+LQ+iOjBSbc16sOQmCcGTwHAlZH70a63PgewhE=","./audio/piano/Fs4.mp3":"YTZS9cluNXNs5qRrxN22uhB20fsWo1pMIsFOZ+/d5Xw=","./audio/piano/A4.mp3":"pi3ySiyEzqjRjB+orKfBjId7ordqAKWRJW+nTTzlSsM=","./audio/piano/C5.mp3":"L1sPdCIGMBD7N55oS/3y2qORHc0iUUE9efoqUwKf3DA=","./kanji-studio-art.webp":"JkxVePjOOtuffvcTm+q86xLhBfV6TIcbu8xQWzxWsHk=","./coloring-atlas-v1.png":"5m/izoMGBmLQI8Mhg4zN8jvY84q7Mmn+rsg0AcPyHPs=","./rush-world.webp":"ZrU7TmGT7cCgcxjFbnMfWstihzFDql/lkH++TlIAw4U=","./rush-world-candy.webp":"fn8lUaw21WfiOe/5FDrR842YOppbqjMR/k4vf/Nxiyw=","./rush-world-space.webp":"mdxK+euu4BPFRy6jDCnDzLo+Y1XG6ttdascfyqC7MmA=","./rush-animals.webp":"+quio9BXEIT6AekVb021oSz1wSsVpcIjv1aWyKAT30Y=","./rush-objects-a.webp":"CjVLIQTpgOOVS8DmX/11XudGNIYoH417UL3YxktTWtY=","./rush-objects-b.webp":"aLrchU6uD4+elLiZPcZGmFLMf+dpcD2hVcPNKlz5CyE=","./rush-props.webp":"hJwtiyRCLkJxWWrCahr+WmPWZ6oof20Ebc4pL3exvCQ=","./rush-success.png":"/n+nrW7boNb/hALTpuW2F9Denkvt6zCSzicCxgXjHjE=","./rush-paper.png":"SyCqIAMPXPobc2eOumiIM0dKpclQw9x8Yh7oacZScUk=","./rush-bin.png":"6I8RetqTx9dcmWi49QNUOo2PIN29e3XW3FyYj1aBP0w=","./mofu-wars/battle-worlds.webp":"d4MocuYF0JtnEqnIAdFc0jJr+iK1L98x5a3Wi0OYYy0=","./mofu-wars/battle-worlds-2.webp":"T5YX3KLPpriypxX6vEyW4LEk0hBgBqHyqdsVqU4X9ZM=","./mofu-wars/battle-impact-v12.webp":"t+U74Ci8fy3qVhAFNDa3jInfjNJbzpvrUCUQuckPw28=","./mofu-wars/battle-bases-v13.webp":"UHuuHUJXnI8lhcZxW/EzRWi/cQrlOsDQe01x3HioxXM=","./mofu-wars/mofu-new-heroes.webp":"12IMYVfoRb2Z3hLhsnGiETghcMWhaWAgiN1+hRX8JPA=","./mofu-wars/mofu-war-v5-hero.webp":"c4nb0eO1Kbkm4CLWraxOSSBF/Go0vhfogJIupCH9i/E=","./mofu-wars/mofu-base-v5.webp":"5ByuzUKh6VAboDqGfEoWWwILBBmAmFIfeD+tnv5z+kQ=","./mofu-wars/mofu-gacha-v5.webp":"V6LkQYJg5ELzfacDFNHVVX25QtJbu1jlNj5DOiIz9Sg=","./mofu-wars/mofu-sprite-mofu.webp":"0Yo3KgirQaJRSfQASUzoQyoy18IrIIOZWjo0nY6J4Y8=","./mofu-wars/mofu-sprite-tama.webp":"fpQM4KSa2/CZ9ZE4Wh8LDTU3IHMoMwzuDnGj+wciepI=","./mofu-wars/mofu-sprite-usa.webp":"ThcOmcEMIBo6VQcML+4P+Ub0pFpU2U1Me8FOwxGdO7g=","./mofu-wars/mofu-sprite-buta.webp":"gJRoICwAzC9N2eZT8ZqlGo4HGyZwBOxJBY/5A3B/s3k=","./mofu-wars/mofu-sprite-nezu.webp":"DSJNY5M9znIPTWcxzgfKjhyrdV/3jHdp7u4dwSWWFL0=","./mofu-wars/mofu-sprite-hachi.webp":"4/cnjmetHpE7d89cgPso1d00o7QZGJr67y1r5REa6TE=","./mofu-wars/mofu-sprite-hebi.webp":"QtKxJHaZmhRxHjB5Yrx7H3uuZTJ1dXqfy0mVc+aLXB0=","./mofu-wars/mofu-sprite-doron.webp":"/WbSA62sRD6S9FpV/Y0w+hxv3au3xnXGpBN8VMTFxTI=","./mofu-wars/mofu-sprite-kyojin.webp":"Kh5Z+WxmuIOH+9sBNdSuXazVFRCHz0G2UIRoqr1SVF0=","./mofu-wars/mofu-sprite-dragon.webp":"ZlpFI9HuvLHfFIy4p3b1dKBtrwgExT4NGYZbVjkxRMI=","./mofu-wars/mofu-sprite-oni.webp":"oO2p6Wl/XmBY8tD+HeU6Z9/YjGuOSyLrgF/jk0o/RFs=","./mofu-wars/mofu-sprite-majin.webp":"vwLaJF5iu/iBnOO4qjUT+oJK+whxGvn85a7evZw/qAM=","./mofu-wars/mofu-sprite-gearboss.webp":"c4iLHqeLbLn3l1YwNtTAxEEBhkr/EL31kCCZseE28WU=","./mofu-wars/mofu-sprite-whale.webp":"TzoEICXHaTbH6wQ5nnlBKFLIV82TCUlIyzIh9U3Dq+E=","./mofu-wars/mofu-sprite-ryu.webp":"QWLQxa/A7+nTTG69e0P7cHLjyVfEV7hpFFGLTpXppGU=","./mofu-wars/mofu-sprite-uni.webp":"ZygEfcDMAyrOwV4rrQD98L9Wdrctc+Bed+cqUuat8dk=","./mofu-wars/mofu-sprite-lion.webp":"gp/JrxLtrT+AllAgEX9roW+Lm+p8RL1Vddb/z/NqTTw=","./mofu-wars/mofu-sprite-majo.webp":"8XwEqhqgxiapSHa9xTdAr3VQQh7tiOQlboti6CJpjXc=","./mofu-wars/mofu-sprite-hoshi.webp":"E3QjknfVTalT0OUTGSdvZNdcW48tOCdyd2KSQQwLkTw=","./mofu-wars/mofu-sprite-niji.webp":"J9540Vl2Lvgnu0CNE1Ujw+zGRNecOy/jEdXN4LyMwZY=","./mofu-wars/mofu-sprite-fenix.webp":"Ni59pFM5+LdCmXNgvYiSwkRHFv4zDCw9L4VJGPRJ44o=","./mofu-wars/mofu-sprite-lumina.webp":"N6WpXbpOREQmR42LH0DxtdqYPor6EAVvJwm6JzPVFJg=","./mofu-wars/mofu-sprite-sol.webp":"QZkFw8d1+87eQitm1XBAoptakKx9HFAxLgtNXvYziZQ=","./mofu-wars/mofu-sprite-tanuki.webp":"2wF23FxQ5Rcm5Wja4dajOkMafMlIDwn/TkZ6iSVBV7s=","./mofu-wars/mofu-sprite-haku.webp":"6CFAyJsg3V2dbcJ0JCz6wX1SrYtOHlFnTgR3xKdzCJY=","./mofu-wars/mofu-sprite-komet.webp":"cZlcoxgd7WZy5q+Pq3ioBgQSg9PDjXsGAVGGXvtJdO8=","./mofu-wars/mofu-sprite-tako.webp":"ETLVJeAmzZLy6YHXF0umpOVcD0wrxIXsZxQhAKTk08A=","./mofu-wars/mofu-sprite-same.webp":"wUQ7Fm8rA8Qxtvgr22RRCrtlXsXXwQ4iHzhAm0cGqOo=","./mofu-wars/mofu-sprite-robo.webp":"dxKacxmMGRhAUybxnMW7OhlGkm7oDNA79k2bJVxh02o=","./mofu-wars/mofu-sprite-fuku.webp":"uzfc5/6WVo3zeJToJ/oppmSqaVxbQn9y7iIvyg88Av8=","./mofu-wars/mofu-sprite-panda.webp":"GYAYkcKCYSXaGYbefS6eP0pkRgYhiwz7mpmipOtb/rM=","./mofu-wars/mofu-sprite-hari.webp":"+8lBsn0kdoLlMSaEoQB4gEQ/hwxLkd+c1NM01WH6YOc=","./mofu-wars/mofu-sprite-kame.webp":"9ey0/pyPj0EMX6ppcdZA3eClK/bcpuXWzLBw+wBpDog=","./mofu-wars/mofu-sprite-kuma.webp":"EIb1oD54fAvqg80dS5pnM2FqLySJimyOEVUE07pcQTc=","./mofu-wars/mofu-sprite-tori.webp":"JJRugQf3QUS+3/HvlVo+BoDiUAPJCajvB72Z9vvMXp0=","./mofu-wars/mofu-sprite-kaeru.webp":"TiuMxCoiIuQybg0wVp6RetbdCuCKHFEK1h1HfGe2zOs=","./mofu-wars/mofu-sprite-pen.webp":"qkPzZ5HiUjoqYVl+jc0OPz2bK1baRppDRkvZSVxkuGs=","./mofu-wars/mofu-sprite-kitsu.webp":"OOpdcYIW6JgcLN0jLF1oI2CeoqHOsLODtaMlASS7y8o=","./mofu-wars/mofu-sprite-risu.webp":"9RhZzQzlqfQ8956CspDhlJ55Khz00cTMU47c8RXaJc0=","./mofu-wars/mofu-sprite-kapu.webp":"1uccxxW87zMFhwg8jZBwzKVGZOYnWXV1R8XicptvIV4=","./mofu-wars/mofu-sprite-luna.webp":"KVIS91HygcWUNg2uvrf5FTuat/4ue/kxRXJ37h3mKls=","./mofu-wars/mofu-sprite-mogu.webp":"EkB9VNMaY48ltZhaiJ7xJtSlRUTxNUQR5TegVhZsf2I=","./mofu-wars/mofu-sprite-goat.webp":"AnESmRp4+tVDES+93fIsfl1d/gcv9Yy1MZNmpjRL2Mg=","./mofu-wars/mofu-sprite-otter.webp":"BUEDVIvoKY7aSH5T7Qlnv6NJyjQNDyyPnnqxC0Me24Y=","./mofu-wars/mofu-sprite-koala.webp":"/Av5+8i8hg5WsU9iVbOOM4e2s1YQdvA7ia6m/TpNooU=","./mofu-wars/mofu-sprite-shika.webp":"Tn5QSX2ZARIVH2G2DspIaQu8Mz2E7d7oKzhGJdZfqUI=","./mofu-wars/mofu-sprite-hamu.webp":"qjg+ADBDwsGva1/EjPDJ6Eq+ixgRRxqmVnfXYiwXkK0=","./mofu-wars/mofu-sprite-kani.webp":"+MdICD8LCaQIq97aNHVk1kd0DcQ4ox4OCYAkIsce6k8=","./mofu-wars/mofu-sprite-obake.webp":"3ibck8Fs2vhJoqmUtMfxVt3lCq8P58u1i+glKX7XauA=","./mofu-wars/mofu-sprite-karasu.webp":"28YifMjYSGSPvO9zaK2Iz/7bo+3g3Zl7eYvpz4JM2w0=","./mofu-wars/mofu-sprite-dokuro.webp":"6ovmhZRbxaNtd89Ri6SQlXO7qKG58UId7UNW55mjV7k=","./mofu-wars/mofu-sprite-gaki.webp":"aX0wBeeFPvn9x66LyBKK+tIrjoBbsVwe/1UAgA2MWgY=","./mofu-wars/mofu-sprite-drill.webp":"Yd39YmBbgJ4SCpBVTKj+jSAJOH3KPAqKblMDqMr3mZ0=","./mofu-wars/mofu-sprite-haguru.webp":"AZtfn7OwKz4tr6LdCER3hfLaEkCoM/N4X2Q7G9KveZI=","./mofu-wars/mofu-sprite-batto.webp":"YD4iasBtP23P7H8cPhKG3d1KORQ70MawMHs7nF3PSNc=","./mofu-wars/mofu-sprite-shell.webp":"SybZtgGMxL2JoGFbdjkv2hu0sSG+Y/J6kb0avoNUaGQ=","./mofu-wars/mofu-sprite-moon.webp":"05ZA3GlUeJmY9sUbH1J8QrOXnjxj0qu1sFixnmYQASs=","./mofu-wars/mofu-sprite-coral.webp":"MR84CsgtYZaQPBRWYKWudpqv4yhXlBwjQhdmnYnhGrc=","./mofu-wars/mofu-sprite-jelly.webp":"jQ+xMkp4Mr0eknHaSqcSG/0pZfeDFlffemDjhHTWxn4=","./mofu-wars/mofu-sprite-abyss.webp":"Eswn67IsFWhHizPOP+DrMb46h7iRjOs475yUkHzqLCk=","./audio/きらきらぼし.mp3":"l4bd86ML8v6wf2LlyCesIFU6rQTS5QjS+zHKXQuNp0Y=","./audio/よろこびのうた.mp3":"c8hKvozbWIoUAzFdvKDzIUY6c+4/ryFu2deBuStHv+U=","./audio/かえるのうた.mp3":"eA3ewO6boKTsh2b0X2KQcsne0OpfA0dTdlcB1/ih/n4=","./audio/メリーさんのひつじ.mp3":"8NhQl2hzKOFvN71vZcflgRIgdBVq+HmFieCJrLYCRJw=","./audio/エリーゼのために.mp3":"iTZ1YCIQhmdI9VdEsKTKdOO+9/chXs0Y6QrkJayroVo=","./audio/トルコこうしんきょく.mp3":"A1Gq39Hv/H+iRQdNTLhohhi/1UdzcTvq0H1EX4THfZI=","./audio/パターン1.mp3":"tePXnE7GoSTplEcKn9x6+fWCIeniak2E6OisL/2aFTo=","./audio/パターン2.mp3":"VP4R1qS+1I9K4uSz5Wd8cVWNjhncDcw9QgxNNw8qco0=","./audio/パターン3.mp3":"cA0xEuI3O/d+ofnAUE2MucE356IV/lGg2Y4t0c5Xfv0=","./audio/パターン4.mp3":"DHt4c3iC3lWAKcm/Kl2vw4YCnCvAoM69UBVb3HyJUxo=","./audio/パターン5.mp3":"HxT9Q6sCLLDP1hnSHPzgfNCBEKCQc1Q5NOcCcI0LdtI="};
const fresh=url=>new Request(encodeURI(url),{cache:'reload'});
async function matchesAsset(response,expected){
  if(!response||response.status!==200||response.type==='opaque')return false;
  try{
    const data=await response.clone().arrayBuffer();
    const digest=await crypto.subtle.digest('SHA-256',data);
    return btoa(String.fromCharCode(...new Uint8Array(digest)))===expected;
  }catch{return false}
}
async function fillSnapshot(){
  const names=await caches.keys(),existing=names.includes(CACHE);
  const prior=names.reverse().find(k=>k!==CACHE&&k.startsWith('asobi-v')&&k.endsWith(self.registration.scope));
  const dest=await caches.open(CACHE);
  // First installation and an already active same-version cache both need an atomic addAll.
  if(!prior||existing||!self.crypto?.subtle)return dest.addAll(ASSETS.map(fresh));
  try{
    const source=await caches.open(prior);
    await dest.addAll(ASSETS.filter(x=>!verifiedAssets[x]).map(fresh));
    const missing=[];
    // Keep at most one large response in the digest step at a time.
    for(const url of ASSETS){
      const expected=verifiedAssets[url];if(!expected)continue;
      const request=fresh(url);
      const hit=await source.match(request).catch(()=>null);
      if(await matchesAsset(hit,expected))await dest.put(request,hit);
      else missing.push(request)
    }
    if(missing.length)await dest.addAll(missing);
    const present=new Set((await dest.keys()).map(q=>q.url));
    if(!ASSETS.every(u=>present.has(fresh(u).url)))throw Error('incomplete offline snapshot')
  }catch(err){
    // Never modify the active snapshot or claim its clients on a failed update.
    await caches.delete(CACHE).catch(()=>false);throw err
  }
}
self.addEventListener('install',e=>e.waitUntil(fillSnapshot()));
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k.indexOf('asobi-') === 0 && k !== CACHE && k.endsWith(self.registration.scope); })
        .map(function (k) { return caches.delete(k); })).then(async function(){
          const old='asobi-v123-song-garden-20261216';
          if(keys.includes(old) && await (await caches.open(old)).match(self.registration.scope))await caches.delete(old);
        });
    }).then(function () { return self.clients.claim(); })
  );
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  // A completed installation is an atomic snapshot. The PC may be off even on Wi-Fi.
  if(url.origin!==self.location.origin)return;
  // Use the exact active snapshot. A pending update can coexist with it.
  // A lookup should not create an empty cache if storage has been evicted.
  e.respondWith(caches.match(e.request,{cacheName:CACHE,ignoreSearch:true}).then(async function(hit){
    // iOS media elements can probe a short piece and then seek, including for local sound effects.
    // Slice a Blob from the saved response. Never store the partial response as the full file.
    const range=e.request.headers.get('Range');
    if(hit&&range&&/\.(mp4|mp3|wav|m4a)$/i.test(url.pathname)){
      const part=/^bytes=(\d*)-(\d*)$/i.exec(range.trim());
      const guard=e.request.headers.get('If-Range');
      const safe=!guard||guard===hit.headers.get('ETag')&&!guard.startsWith('W/')||guard===hit.headers.get('Last-Modified');
      if(part&&safe&&(part[1]||part[2])&&(!part[1]||!part[2]||Number(part[1])<=Number(part[2]))){
        const blob=await hit.blob(),size=blob.size;
        const start=part[1]?Number(part[1]):Math.max(0,size-Number(part[2]));
        const end=part[1]&&part[2]?Math.min(Number(part[2]),size-1):size-1;
        if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size,'Accept-Ranges':'bytes'}});
        const type=({mp4:'video/mp4',mp3:'audio/mpeg',wav:'audio/wav',m4a:'audio/mp4'})[url.pathname.split('.').at(-1).toLowerCase()];
        return new Response(blob.slice(start,end+1,type),{status:206,headers:{
          'Content-Type':type,'Accept-Ranges':'bytes','Content-Length':String(end-start+1),
          'Content-Range':'bytes '+start+'-'+end+'/'+size}});
      }
    }
    if(hit)return hit;
    try{return await fetch(e.request);}
    catch(err){return new Response('',{status:504,statusText:'Offline'});}
  }));
});
// Verify this exact cache, rather than treating network access as offline readiness.
self.addEventListener('message',function(e){
  if(e.data?.type==='ACTIVATE_UPDATE'){e.waitUntil(self.skipWaiting());return}
  if(e.data?.type!=='CHECK_OFFLINE'||!e.ports[0])return;
  e.waitUntil(caches.open(CACHE).then(c=>c.keys()).then(keys=>{
    const urls=new Set(keys.map(k=>k.url));
    const ready=ASSETS.every(u=>urls.has(new URL(encodeURI(u),self.registration.scope).href));
    e.ports[0].postMessage({ready,version:'2027.01.01-v167'});
  }).catch(()=>e.ports[0].postMessage({ready:false})));

});

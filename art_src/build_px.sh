#!/bin/bash
# Phaser 版建置：原版全部段落 + Phaser CDN + px.part（Phaser 繪製層）→ phaser/index.html
cd "$(dirname "$0")"
cat r1.part music.part art.part n2.part n2b.part n3.part vary.part n4.part n5.part n6.part n7.part life.part trade.part fx.part evo.part road.part big.part big2.part anim.part v39.part gx.part px.part n8.part \
 | sed -e '0,/<head>/s#<head>#<head><base href="../">#' -e '0,/<\/head>/s#</head>#<script src="https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js"></script></head>#' > ../phaser/index.html
node -e 'const h=require("fs").readFileSync("../phaser/index.html","utf8");for(const m of h.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);console.log("PX BUILD OK",h.length)'

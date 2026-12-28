#!/bin/bash
# 建置＋語法檢查：正式版（Phaser）→ ../index.html；原版繪製 → ../classic/index.html
cd "$(dirname "$0")"
A="r1.part music.part art.part n2.part n2b.part n3.part vary.part n4.part n5.part n6.part n7.part life.part trade.part fx.part evo.part road.part big.part big2.part anim.part v39.part branch.part plaza.part open.part"
cat $A gx.part px.part n8.part | sed -e '0,/<\/head>/s#</head>#<script src="lib/phaser-3.80.1.min.js"></script></head>#' > ../index.html
cat $A n8.part | sed -e '0,/<head>/s#<head>#<head><base href="../">#' > ../classic/index.html
for f in ../index.html ../classic/index.html; do node -e 'const f=process.argv[1],h=require("fs").readFileSync(f,"utf8");for(const m of h.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);console.log("BUILD OK",f,h.length)' $f; done

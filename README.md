<style>
.connections-list details {
  opacity: 0;
  transform: translateY(4px);
  animation: reveal-channel 0.5s ease-out 7s forwards;
}
.connections-list details:nth-of-type(2) { animation-delay: 7.4s; }
.connections-list details:nth-of-type(3) { animation-delay: 7.8s; }
.connections-list details:nth-of-type(4) { animation-delay: 8.2s; }
.conn-header {
  display: inline-grid;
  grid-template-columns: 22px 90px 110px 90px 110px 16px;
  gap: 14px;
  align-items: center;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.8px;
  color: #6e7681;
  text-transform: uppercase;
  padding: 4px 0 8px 0;
  border-bottom: 1px solid #d1d9e0;
  margin-bottom: 4px;
  opacity: 0;
  animation: reveal-channel 0.5s ease-out 6.5s forwards;
}
@keyframes reveal-channel {
  to { opacity: 1; transform: translateY(0); }
}
.connections-list details > summary {
  list-style: none;
  cursor: pointer;
  padding: 6px 0;
}
.connections-list details > summary::-webkit-details-marker { display: none; }
.conn-row {
  display: inline-grid;
  grid-template-columns: 22px 90px 110px 90px 110px 16px;
  gap: 14px;
  align-items: center;
  font-size: 14px;
}
.conn-row img.badge { height: 18px; vertical-align: middle; }
.conn-row .chevron {
  color: #6e7681;
  font-size: 11px;
  transition: transform 0.2s ease, color 0.2s ease;
  justify-self: end;
}
.conn-row:hover .chevron { color: #0969da; }
.connections-list details[open] > summary .conn-row .chevron {
  transform: rotate(90deg);
  color: #0969da;
}
.conn-hint {
  display: block;
  font-size: 11px;
  color: #6e7681;
  margin: 0 0 6px 36px;
  opacity: 0;
  animation: reveal-channel 0.5s ease-out 6.7s forwards;
}
.conn-hint .pulse {
  display: inline-block;
  animation: pulse-chevron 1.6s ease-in-out infinite;
}
@keyframes pulse-chevron {
  0%, 100% { transform: translateX(0); }
  50% { transform: translateX(3px); }
}
.conn-row code { font-size: 13px; }
.conn-row .service { font-weight: 600; }
.conn-row .port { color: #6e7681; }
.connections-list details[open] > summary .service { color: #0969da; }
</style>

<div align="center">

<a href="https://shakhbozmn-profile-clock.shakhbozmn.workers.dev/terminal" aria-label="Open interactive terminal">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://shakhbozmn-profile-clock.shakhbozmn.workers.dev/preview.gif?theme=dark&v=22">
    <source media="(prefers-color-scheme: light)" srcset="https://shakhbozmn-profile-clock.shakhbozmn.workers.dev/preview.gif?theme=light&v=22">
    <img alt="Live terminal autoplay preview" src="https://shakhbozmn-profile-clock.shakhbozmn.workers.dev/preview.gif?theme=dark&v=22" style="display:block;width:100%;max-width:760px;border-radius:12px;" />
  </picture>
</a>

</div>

## Stack

<p align="center">
  <a href="https://react.dev"><img src="https://cdn.simpleicons.org/react/61DAFB" alt="React" width="42" /></a>
  <a href="https://expo.dev"><img src="https://cdn.simpleicons.org/expo/000020" alt="Expo" width="42" /></a>
  <a href="https://reactnative.dev"><img src="https://cdn.simpleicons.org/react/61DAFB" alt="React Native" width="42" /></a>
  <a href="https://nextjs.org"><img src="https://cdn.simpleicons.org/nextdotjs/000000" alt="Next.js" width="42" /></a>
  <a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript"><img src="https://cdn.simpleicons.org/javascript/F7DF1E" alt="JavaScript" width="42" /></a>
  <a href="https://nodejs.org"><img src="https://cdn.simpleicons.org/nodedotjs/5FA04E" alt="Node.js" width="42" /></a>
  <a href="https://www.mongodb.com"><img src="https://cdn.simpleicons.org/mongodb/47A248" alt="MongoDB" width="42" /></a>
  <a href="https://www.docker.com"><img src="https://cdn.simpleicons.org/docker/2496ED" alt="Docker" width="42" /></a>
  <a href="https://traefik.io"><img src="https://cdn.simpleicons.org/traefikproxy/24A1C1" alt="Traefik" width="42" /></a>
  <a href="https://www.portainer.io"><img src="https://cdn.simpleicons.org/portainer/13BEF9" alt="Portainer" width="42" /></a>
  <a href="https://grafana.com"><img src="https://cdn.simpleicons.org/grafana/F46800" alt="Grafana" width="42" /></a>
  <a href="https://github.com/shakhbozmn"><img src="https://cdn.simpleicons.org/github/181717" alt="GitHub" width="42" /></a>
  <a href="https://code.visualstudio.com"><img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg" alt="VS Code" width="42" /></a>
  <a href="https://developer.apple.com/xcode"><img src="https://cdn.simpleicons.org/xcode/147EFB" alt="Xcode" width="42" /></a>
  <a href="https://developer.android.com/studio"><img src="https://cdn.simpleicons.org/android/3DDC84" alt="Android" width="42" /></a>
  <a href="https://www.figma.com"><img src="https://cdn.simpleicons.org/figma/F24E1E" alt="Figma" width="42" /></a>
  <a href="https://feathersjs.com"><img src="https://feathersjs.com/logo.svg" alt="FeathersJS" width="42" /></a>
  <a href="https://www.anthropic.com/claude"><img src="https://cdn.simpleicons.org/anthropic/D97757" alt="Claude Code" width="42" /></a>
  <a href="https://www.typescriptlang.org"><img src="https://cdn.simpleicons.org/typescript/3178C6" alt="TypeScript" width="42" /></a>
</p>

## Currently learning

<p align="center">
  <a href="https://ai.google.dev/gemini-api/sdk"><img src="https://cdn.simpleicons.org/googlegemini/8E75B2" alt="Gemini SDK" width="42" /></a>
  <a href="https://swift.org"><img src="https://cdn.simpleicons.org/swift/F05138" alt="Swift (native)" width="42" /></a>
  <a href="https://kotlinlang.org"><img src="https://cdn.simpleicons.org/kotlin/7F52FF" alt="Kotlin (native)" width="42" /></a>
  <a href="https://www.anthropic.com/claude"><img src="https://cdn.simpleicons.org/anthropic/D97757" alt="Claude Code" width="42" /></a>
</p>

## Shipped

- **[feathers-board](https://github.com/shakhbozmn/feathers-board)** — FeathersJS v5 playground.
  <img src="https://cdn.simpleicons.org/typescript/3178C6" alt="TypeScript" height="20" /> <img src="https://feathersjs.com/logo.svg" alt="FeathersJS" height="20" /> · [repo](https://github.com/shakhbozmn/feathers-board) · [npm](https://www.npmjs.com/package/feathers-playground)
- **[4work](https://github.com/shakhbozmn/4work)** — Two-sided portfolio marketplace.
  <img src="https://cdn.simpleicons.org/nextdotjs/000000" alt="Next.js" height="20" /> <img src="https://cdn.simpleicons.org/typescript/3178C6" alt="TypeScript" height="20" /> · [repo](https://github.com/shakhbozmn/4work)
- **[Scrap Fortress](https://github.com/shakhbozmn/scrap-fortress)** — Unity tower defense.
  <img src="https://cdn.simpleicons.org/unity/FFFFFF" alt="Unity" height="20" /> <img src="https://cdn.simpleicons.org/dotnet/512BD4" alt="C#" height="20" /> · [repo](https://github.com/shakhbozmn/scrap-fortress)
- **[flight-delay-prediction](https://github.com/shakhbozmn/flight-delay-prediction)** — U.S. flight delay risk classifier.
  <img src="https://cdn.simpleicons.org/python/3776AB" alt="Python" height="20" /> <img src="https://cdn.simpleicons.org/scikitlearn/F7931E" alt="scikit-learn" height="20" /> <img src="https://cdn.simpleicons.org/streamlit/FF4B4B" alt="Streamlit" height="20" /> · [repo](https://github.com/shakhbozmn/flight-delay-prediction)

## Latest

<!-- FLIGHT_RECORDER:START -->
**Latest public transmission:** [feathers-board](https://github.com/shakhbozmn/feathers-board) · JavaScript · updated 2026-07-19
<!-- FLIGHT_RECORDER:END -->
## Connections

<div align="center">

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=14&duration=1500&pause=800&color=FFFFFF&center=true&vCenter=true&multiline=true&repeat=false&width=460&height=70&lines=%24+ping+shakhbozms+--channels+-v;scanning+open+ports...;4+channels+found" alt="typing" />

<div class="conn-header">
<span></span>
<span>PORT</span>
<span>SERVICE</span>
<span>STATE</span>
<span>LATENCY</span>
<span></span>
</div>

<small class="conn-hint">click any row to expand <span class="pulse">▸</span></small>

<div class="connections-list">

<details>
<summary>
<span class="conn-row">
<img src="https://cdn.simpleicons.org/telegram/26A5E4" width="18" height="18" />
<code class="port">9000/tcp</code>
<span class="service">telegram</span>
<img class="badge" src="https://img.shields.io/badge/OPEN-26A5E4?style=flat-square&logo=telegram&logoColor=white" />
<img class="badge" src="https://img.shields.io/badge/%E2%89%A42h-26A5E4?style=flat-square&logo=clockify&logoColor=white" />
<span class="chevron">▸</span>
</span>
</summary>
<br>

fastest lane — quick questions, async back-and-forth, just saying hi.
**[→ open chat](https://t.me/shakhbozms)** · `t.me/shakhbozms`
</details>

<details>
<summary>
<span class="conn-row">
<img src="https://cdn.simpleicons.org/gmail/EA4335" width="18" height="18" />
<code class="port">0025/tcp</code>
<span class="service">email</span>
<img class="badge" src="https://img.shields.io/badge/OPEN-EA4335?style=flat-square&logo=gmail&logoColor=white" />
<img class="badge" src="https://img.shields.io/badge/%E2%89%A424h-EA4335?style=flat-square&logo=clockify&logoColor=white" />
<span class="chevron">▸</span>
</span>
</summary>
<br>

best for detail — proposals, longer technical asks, formal intros.
**[→ send email](mailto:shakhbozmn@gmail.com)** · `shakhbozmn@gmail.com`
</details>

<details>
<summary>
<span class="conn-row">
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linkedin/linkedin-original.svg" width="18" height="18" />
<code class="port">0443/tcp</code>
<span class="service">linkedin</span>
<img class="badge" src="https://img.shields.io/badge/OPEN-0A66C2?style=flat-square&logo=linkedin&logoColor=white" />
<img class="badge" src="https://img.shields.io/badge/by%20appt-0A66C2?style=flat-square&logo=clockify&logoColor=white" />
<span class="chevron">▸</span>
</span>
</summary>
<br>

work-facing — roles, collabs, recommendations. Slower here on purpose.
**[→ connect](https://linkedin.com/in/shakhbozms)** · `/in/shakhbozms`
</details>

<details>
<summary>
<span class="conn-row">
<img src="https://cdn.simpleicons.org/googlechrome/4285F4" width="18" height="18" />
<code class="port">0080/tcp</code>
<span class="service">website</span>
<img class="badge" src="https://img.shields.io/badge/OPEN-34A853?style=flat-square&logo=googlechrome&logoColor=white" />
<img class="badge" src="https://img.shields.io/badge/long--form-34A853?style=flat-square&logo=clockify&logoColor=white" />
<span class="chevron">▸</span>
</span>
</summary>
<br>

writeups, project deep-dives — the stuff too long for a chat message.
**[→ visit](https://shahbozms.uz)** · `shahbozms.uz`
</details>

</div>

<!-- LAST_PING:START -->
<sub>last transmission: <b>live</b> · [open interactive terminal](https://shakhbozmn-profile-clock.shakhbozmn.workers.dev/terminal) · Asia/Tashkent</sub>
<!-- LAST_PING:END -->

</div>
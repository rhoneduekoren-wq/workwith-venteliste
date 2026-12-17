// Opens the explainer video on top of the page. Closing (X, Esc, tap outside, phone back button or the
// video ending) just removes the overlay, so the visitor is exactly where they were.
const player = document.getElementById("player");
const video = document.getElementById("video");

function openVideo(button) {
  const box = button.getBoundingClientRect();
  player.style.setProperty("--ox", `${box.left + box.width / 2}px`);
  player.style.setProperty("--oy", `${box.top + box.height / 2}px`);
  player.showModal();
  history.pushState({ video: true }, "");
  if (video.ended) video.currentTime = 0;
  video.play().catch(() => {});
}

function closeVideo() {
  if (player.open) player.close();
}

document.querySelectorAll("[data-video]").forEach((button) => button.addEventListener("click", () => openVideo(button)));
document.getElementById("player-close").addEventListener("click", closeVideo);
player.addEventListener("click", (event) => { if (event.target === player) closeVideo(); });
player.addEventListener("close", () => {
  video.pause();
  if (history.state?.video) history.back();
});
window.addEventListener("popstate", closeVideo);
video.addEventListener("ended", () => setTimeout(closeVideo, 700));

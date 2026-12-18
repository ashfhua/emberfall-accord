// Emberfall Accord — mouse and keyboard input, delegated to the controller.

export function attachInput({ stage, onHandCard, onSlot, onBoardCard, onHero, onKey }) {
  stage.addEventListener("click", (event) => {
    const handCard = event.target.closest(".player-hand .card");
    if (handCard) { onHandCard(Number(handCard.dataset.handIndex)); return; }
    const boardCard = event.target.closest(".slot .card");
    if (boardCard) { onBoardCard(boardCard.dataset.side, Number(boardCard.dataset.lane)); return; }
    const slot = event.target.closest(".slot");
    if (slot) { onSlot(slot.dataset.side, Number(slot.dataset.lane)); return; }
    const hero = event.target.closest("[data-hero]");
    if (hero) onHero(hero.dataset.hero);
  });

  window.addEventListener("keydown", (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright", "tab"].includes(key)) {
      event.preventDefault();
    }
    onKey(key);
  });
}

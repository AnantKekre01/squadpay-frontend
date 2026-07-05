import confetti from "canvas-confetti";

export function celebrate() {
  const colors = ["#8b3dff", "#ff5fb8", "#4ee8d5", "#a566ff", "#ffb946"];

  confetti({
    particleCount: 90,
    spread: 70,
    origin: { y: 0.6 },
    colors,
    startVelocity: 35,
    scalar: 1,
  });

  setTimeout(() => {
    confetti({
      particleCount: 50,
      angle: 60,
      spread: 60,
      origin: { x: 0, y: 0.7 },
      colors,
    });
    confetti({
      particleCount: 50,
      angle: 120,
      spread: 60,
      origin: { x: 1, y: 0.7 },
      colors,
    });
  }, 150);
}

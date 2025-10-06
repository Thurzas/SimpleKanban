// Générateur de couleur aléatoire pastel pour Post-it
export const randomColor = (): string => {
  const colors = [
    "bgYellow",
    "bgGreen",
    "bgPink",
    "bgBlue",
    "bgPurple",
    "bgOrange"
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

export const randomPinColor = () => {
  const colors = ["red", "blue", "green", "yellow", "black"];
  return colors[Math.floor(Math.random() * colors.length)];
};
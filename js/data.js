"use strict";

/* GAME_DATA (mondes, persos, events, monstres) */
window.GAME_DATA = {
  /* Worlds */
  worlds: [
    { id: "monde-1", name: "Monde I — Ruines" },
    { id: "monde-2", name: "Monde II — Forêt" },
    { id: "monde-3", name: "Monde III — Abysses" },
  ],

  /* Characters */
  characters: [
    {
      id: "p1",
      name: "Sage",
      role: "Grenouille",
      power: "Permet de restaurer 1 point de vie à soi ou aux alliés à portée",
      bio: "Sage est une vieille grenouille qui étudie les arts anciens, se déplaçant de temples en temples, observant les différentes pratiques religieuses et occultes du monde qu’il pouvait observer. Il s’est intéressé aux pratiques de médecine magique chinoise de ses comparses humains mais aussi au phénomène de disparition des animaux. Mystère et guérison, Sage est vraiment une victime de ces portails ? Ou bien a directement décidé de plonger dans cette aventure dangereuse..",
      image: "assets/characters/sage.png",
      baseStats: {
        force: 2,
        magic: 4,
      },
    },
    {
      id: "p2",
      name: "Freddy",
      role: "Ours",
      power: "Permet d’avoir 2 cœurs max de plus.",
      bio: "Freddy est un ours très débrouillard, fort et protecteur. Il est le grand frère de sa famille, ses parents se sont fait tuer par des chasseurs quand ils étaient adolescents et ses frères et sœurs encore bébé. Depuis il s’est fait la promesse de toujours prendre soin de ses frères et sœurs et de les protéger. Il doit à tout prix retourner dans son monde pour retourner auprès de sa famille. Il a peur qu’ils pensent qu’il les a abandonnés.",
      image: "assets/characters/Ours_Freddy_.png",
      baseStats: {
        force: 4,
        magic: 1,
      },
    },
    {
      id: "p3",
      name: "Vespa",
      role: "Frelon",
      power: "Permet d’avoir +1 de déplacement.",
      bio: "Vespa est un frelon très forte et intelligente et qui à le sens du devoir. Depuis toute petite, elle a toujours rêvé d’être un frelon accompli qui protégerait sa reine. Devenu adulte, c’est ce qu’elle est devenue, un frelon loyale et déterminée qui ne pense qu’à travailler et servir sa reine. Pour elle, être aspirée dans ce portail est comme avoir désertée ses devoirs. Elle fera tout pour retourner chez elle.",
      image: "assets/characters/Vespa.png",
      baseStats: {
        force: 3,
        magic: 2,
      },
    },
    {
      id: "p4",
      name: "Sauria",
      role: "Caméléon",
      power: "Si Sauria ne se déplace pas, les ennemis ne se dirigent pas sur lui.",
      bio: "Sauria est très solitaire, antisociale et antipathique. Il vit sa vie tranquille dans sa forêt et ne veut la compagnie de personne. Il est seul et veut le rester. Alors quand il est absorbé dans ce portail avec tous ces animaux, pour lui c’est un cauchemar. Il ne veut pas être en compagnie de ces derniers mais si c’est pour retrouver sa tranquillité et quitter plus vite ses compagnons d’infortune, alors peut être qu’il pourra faire des concessions et s’associer à eux. Cependant, cela ne l'empêchera pas d’être méprisant et plaintif avec eux.",
      image: "assets/characters/Sauria.png",
      baseStats: {
        force: 2,
        magic: 2,
      },
    },
    {
      id: "p5",
      name: "Hasel",
      role: "Lièvre",
      power: "Permet d’avoir +1 de déplacement.",
      bio: "Hasel n’a pas toujours été la hase la plus rapide de sa région. Elle se faisait souvent battre par ses pairs, pas assez rapide, pas assez féroce. Mais sa détermination n’a jamais failli. Elle regardait souvent les humains courir et s’entraîner pour leurs jeux olympiques. Elle en prit de la graine pour acquérir des compétences de courses inouïes. Mais le portail l’a absorbée avant qu’elle prouve sa valeur à ses adversaires durant la période des amours. Cependant, elle est prête à se battre, à aller plus vite que la lumière.",
      image: "assets/characters/Hasel.png",
      baseStats: {
        force: 3,
        magic: 2,
      },
    },
    {
      id: "p6",
      name: "Winny",
      role: "Chat",
      power: "Permet de jouer une partition en lançant le dé à 4 faces.",
      bio: "Winny est une chatte de compagnie tranquille et détendue. Elle fait partie d’une famille composée de 2 parents et 2 jumelles qui la gâtent et l’aiment. Elle vit une vie reposante, qu’elle chérit de tout son cœur. Quand elle est aspirée par le portail, Winny ne pense qu’à une chose, retrouver sa vie tranquille et facile, là où elle est traitée comme une princesse.",
      image: "assets/characters/Winny.png",
      baseStats: {
        force: 2,
        magic: 3,
      },
    },
  ],

  /* Events */
  events: [
    {
      id: "e1",
      title: "Téléportation",
      desc: "Les joueurs sur les cases risques sont téléportés sur les cases Portails",
    },
    { id: "e2", title: "Rien", desc: "Aucun événement ne se produit" },
    { id: "e3", title: "BOUM", desc: "Les cases risques EXPLOSENT" },
    {
      id: "e4",
      title: "Monstre",
      desc: "Un nouveau monstre apparai sur le plateau",
    },
    {
      id: "e5",
      title: "Ralentissement",
      desc: "Les joueurs sur les cases risques pertent -1 en déplacement",
    },
    {
      id: "e6",
      title: "Ouille",
      desc: "Les joueurs sur les cases risques pertent -1 de vie",
    },
    {
      id: "e7",
      title: "Gain",
      desc: "Les joueurs sur les cases risques gagnent une carte objet",
    },
    {
      id: "e8",
      title: "Malchance",
      desc: "Les joueurs sur les cases risques perdent -1 de force pendant 1 tour",
    },
  ],

  /* Monsters */
  monsters: [{ id: "m_base", name: "Monstre", maxHp: 5, threshold: 8 }],
};

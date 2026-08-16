// Extraits du domaine public (KJV 1611, Louis Segond 1910) pour amorcer la base.
// Utilise POST /api/admin/verses/import pour ajouter le reste des chapitres,
// ou branche un script d'import qui lit des fichiers JSON complets (voir README).

export const SAMPLE = {
  KJV: {
    GEN: {
      1: [
        { number: 1, text: "In the beginning God created the heaven and the earth." },
        { number: 2, text: "And the earth was without form, and void; and darkness was upon the face of the deep. And the Spirit of God moved upon the face of the waters." },
        { number: 3, text: "And God said, Let there be light: and there was light." },
        { number: 4, text: "And God saw the light, that it was good: and God divided the light from the darkness." },
        { number: 5, text: "And God called the light Day, and the darkness he called Night. And the evening and the morning were the first day." },
      ],
    },
    PSA: {
      23: [
        { number: 1, text: "The LORD is my shepherd; I shall not want." },
        { number: 2, text: "He maketh me to lie down in green pastures: he leadeth me beside the still waters." },
        { number: 3, text: "He restoreth my soul: he leadeth me in the paths of righteousness for his name's sake." },
        { number: 4, text: "Yea, though I walk through the valley of the shadow of death, I will fear no evil: for thou art with me; thy rod and thy staff they comfort me." },
        { number: 5, text: "Thou preparest a table before me in the presence of mine enemies: thou anointest my head with oil; my cup runneth over." },
        { number: 6, text: "Surely goodness and mercy shall follow me all the days of my life: and I will dwell in the house of the LORD for ever." },
      ],
    },
    JHN: {
      1: [
        { number: 1, text: "In the beginning was the Word, and the Word was with God, and the Word was God." },
        { number: 2, text: "The same was in the beginning with God." },
        { number: 3, text: "All things were made by him; and without him was not any thing made that was made." },
        { number: 14, text: "And the Word was made flesh, and dwelt among us, (and we beheld his glory, the glory as of the only begotten of the Father,) full of grace and truth." },
      ],
      3: [
        { number: 16, text: "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life." },
        { number: 17, text: "For God sent not his Son into the world to condemn the world; but that the world through him might be saved." },
        { number: 18, text: "He that believeth on him is not condemned: but he that believeth not is condemned already, because he hath not believed in the name of the only begotten Son of God." },
      ],
    },
  },
  LSG: {
    GEN: {
      1: [
        { number: 1, text: "Au commencement, Dieu créa les cieux et la terre." },
        { number: 2, text: "La terre était informe et vide: il y avait des ténèbres à la surface de l'abîme, et l'esprit de Dieu se mouvait au-dessus des eaux." },
        { number: 3, text: "Dieu dit: Que la lumière soit! Et la lumière fut." },
        { number: 4, text: "Dieu vit que la lumière était bonne; et Dieu sépara la lumière d'avec les ténèbres." },
        { number: 5, text: "Dieu appela la lumière jour, et il appela les ténèbres nuit. Ainsi, il y eut un soir, et il y eut un matin: ce fut le premier jour." },
      ],
    },
    PSA: {
      23: [
        { number: 1, text: "L'Éternel est mon berger: je ne manquerai de rien." },
        { number: 2, text: "Il me fait reposer dans de verts pâturages, il me dirige près des eaux paisibles." },
        { number: 3, text: "Il restaure mon âme, il me conduit dans les sentiers de la justice, à cause de son nom." },
        { number: 4, text: "Quand je marche dans la vallée de l'ombre de la mort, je ne crains aucun mal, car tu es avec moi: ta houlette et ton bâton me rassurent." },
        { number: 5, text: "Tu dresses devant moi une table, en face de mes adversaires; tu oins d'huile ma tête, et ma coupe déborde." },
        { number: 6, text: "Oui, le bonheur et la grâce m'accompagneront tous les jours de ma vie, et j'habiterai dans la maison de l'Éternel jusqu'à la fin de mes jours." },
      ],
    },
    JHN: {
      1: [
        { number: 1, text: "Au commencement était la Parole, et la Parole était avec Dieu, et la Parole était Dieu." },
        { number: 2, text: "Elle était au commencement avec Dieu." },
        { number: 3, text: "Toutes choses ont été faites par elle, et rien de ce qui a été fait n'a été fait sans elle." },
        { number: 14, text: "Et la parole a été faite chair, et elle a habité parmi nous, pleine de grâce et de vérité; et nous avons contemplé sa gloire, une gloire comme la gloire du Fils unique venu du Père." },
      ],
      3: [
        { number: 16, text: "Car Dieu a tant aimé le monde qu'il a donné son Fils unique, afin que quiconque croit en lui ne périsse point, mais qu'il ait la vie éternelle." },
        { number: 17, text: "Dieu, en effet, n'a pas envoyé son Fils dans le monde pour qu'il juge le monde, mais pour que le monde soit sauvé par lui." },
        { number: 18, text: "Celui qui croit en lui n'est point jugé; mais celui qui ne croit pas est déjà jugé, parce qu'il n'a pas cru au nom du Fils unique de Dieu." },
      ],
    },
  },
};

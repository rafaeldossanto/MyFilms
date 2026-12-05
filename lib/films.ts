export interface Service {
  id: string;
  name: string;
  mark?: string;
  color?: string;
  logo?: string;
}

export interface Offer {
  service: string;
  url: string;
}

export interface FreeVideo {
  url: string;
  source: string;
  credit: string;
}

export interface Film {
  id: string;
  title: string;
  original?: string;
  year?: number;
  genre?: string;
  runtime?: number;
  description?: string;
  image?: string;
  offers: Offer[];
  video?: FreeVideo;
}

export const services: Service[] = [
  { id: "netflix", name: "Netflix", mark: "N", color: "#ef4252" },
  { id: "prime", name: "Prime Video", mark: "pv", color: "#77d4fc" },
  { id: "disney", name: "Disney+", mark: "D+", color: "#a3acfa" },
  { id: "hbo", name: "HBO Max", mark: "H", color: "#bea7ff" },
  { id: "paramount", name: "Paramount+", mark: "P+", color: "#82b7ff" },
  { id: "apple", name: "Apple TV", mark: "tv", color: "#f6f4ee" },
  { id: "globoplay", name: "Globoplay", mark: "G" },
];

export const defaultServices = ["netflix", "prime", "disney"];

const sampleArtwork: Record<string, string> = {
  "82040265": "https://occ-0-1017-1740.1.nflxso.net/dnm/api/v6/6AYY37jfdO6hpXcMjf9Yu5cnmO0/AAAABUIClh-QMpV3k7ODviVWa1rF6oloq_6QbKz-hi4E1h_CnDzclAXBmmu40ac5QxXamSg1H_b0Xvp9LxDlBaShCWBBJIta1UCYAXhG.jpg?r=df6",
  "80183187": "https://occ-0-7976-185.1.nflxso.net/dnm/api/v6/6AYY37jfdO6hpXcMjf9Yu5cnmO0/AAAABcEoSkdcymLIo4OZBDnNhp0SO0wWBHsks94CIStD97iopHDug3u-AUO3emgzcqH-FwukKr0sEj-DzRVevsAiMwjdVELxyfvAS_Yg.jpg?r=332",
  "80200047": "https://occ-0-7976-185.1.nflxso.net/dnm/api/v6/6AYY37jfdO6hpXcMjf9Yu5cnmO0/AAAABbfDUwVJFX3VZd96IK1aOf4eZ0wQBWBN1FLpvIsVEPZ0NTM2-XG6pAClYSp3d9lRj5K-JBq2cAijONCKwnahIHBSPcTFcdcbsE08.jpg?r=e13",
  "80218455": "https://occ-0-3012-3997.1.nflxso.net/dnm/api/v6/6AYY37jfdO6hpXcMjf9Yu5cnmO0/AAAABc7FVkfBZe0lL42t8B69jOftUrvpcvXw63fqWx0JXJEwAztMpKFve8RhsMNN3_KiQ5HHNNyVPElW_197OzT82ClcgiTMu8KdCCSW.jpg?r=9d5",
  "80230399": "https://occ-0-3012-1009.1.nflxso.net/dnm/api/v6/6AYY37jfdO6hpXcMjf9Yu5cnmO0/AAAABRz43rlnKDNAr78UlRbm6W3d0GSjPucSr7SW2C7VhQ3g2ociXxjoZ5-GdNBwwQoZvCc5Cw_NEY-n5MwZNhDKmRiRqkByQzmBqbF0.jpg?r=775",
  "81309354": "https://occ-0-3012-2433.1.nflxso.net/dnm/api/v6/6AYY37jfdO6hpXcMjf9Yu5cnmO0/AAAABXkuLOdCDhn5RagCG9hTK5Yk1A0XEAp8rNpW6D_7tb1KxrOA2ZR3r4cjuwSNv0wMDXS90AnwyH5foLkJvS7nrgC1m9IUuaMOAt2J.jpg?r=1c4",
  "81444554": "https://occ-0-3012-2433.1.nflxso.net/dnm/api/v6/6AYY37jfdO6hpXcMjf9Yu5cnmO0/AAAABbQ5Fp522S4_sGFVXak3aovdFle47iD8JjQz-LNm5EmSm2izAFA9z_TqoSJYWyudtXS8ykBvZnsRN93FVxmHlg2gI1C9e05wzX8e.jpg?r=8fa",
  "0GOMWWJZ9N7U3TUWB6XRYSNKPS": "https://m.media-amazon.com/images/S/pv-target-images/2c2d49f54ac23f0281bf5f5d98bda99a769882c7a09003f646a3198175d7cb69._SX1080_FMjpg_.jpg",
  "0FC3O0LQUX1IKRA19XD4UKJASF": "https://m.media-amazon.com/images/S/pv-target-images/b019e6c940288d2d0455bd417fe85ce889b9515bda6d33d275bd6182d6e483eb._SX1080_FMjpg_.jpg",
  "0RUKC4SBCMVYTLG6SFGLEXLQTV": "https://m.media-amazon.com/images/S/pv-target-images/d605aac7d9c1f3aed5be76b612d5ecc97caa1162bce64df74a20ea4dac02347c._SX1080_FMjpg_.jpg",
  "0HU8NSAWO6AEW0DH1RNPMTRGLP": "https://m.media-amazon.com/images/S/pv-target-images/a5a3efb4d668406d479db5388d56e6b94833f5f2c25a73ecb66a127a6ee72afc._SX1080_FMjpg_.jpg",
  "0G09O3U0SEXYXD3GGQIDZEH32I": "https://m.media-amazon.com/images/S/pv-target-images/52b3a8daece2b987d37ab2978eee5d515d872d291951384e5ba418716e1a9f7a._SX1080_FMjpg_.jpg",
  "328b0ec7-6e50-4ead-aa7f-c8bb92e6f08a": "https://disney.images.edge.bamgrid.com/ripcut-delivery/v2/variant/disney/01aed374-f7f9-4fb0-9283-4389bf7ffee8/compose?format=webp&width=640",
  "f28b825f-c207-406b-923a-67f85e6d90e0": "https://disney.images.edge.bamgrid.com/ripcut-delivery/v2/variant/disney/01cb31a6-664c-437b-997b-bdd420834b87/compose?format=webp&width=640",
  "280395a4-d5ef-4dd0-bd09-d91c31593d3d": "https://disney.images.edge.bamgrid.com/ripcut-delivery/v2/variant/disney/cfdb52fd-a3da-4cb4-b71b-7f262158916c/compose?format=webp&width=640",
  "e8896bfa-1052-41f7-ae2e-00255d77cf05": "https://disney.images.edge.bamgrid.com/ripcut-delivery/v2/variant/disney/5d472805-e54e-4e23-938f-be92ca654773/compose?format=webp&width=640",
  "8904b1b5-da2c-4ff1-b389-dc81825559fd": "https://disney.images.edge.bamgrid.com/ripcut-delivery/v2/variant/disney/71d52eae-ad33-44c4-b196-8bac9d28dbaa/compose?format=webp&width=640",
  "5f055dc5-cc07-43f2-839e-bf073b16a823": "https://disney.images.edge.bamgrid.com/ripcut-delivery/v2/variant/disney/5914c529-42f8-47e5-be22-5bfce2361e67/compose?format=webp&width=640",
  "c29f81d8-8c51-4fe7-bb0c-13f099ad3e90": "https://disney.images.edge.bamgrid.com/ripcut-delivery/v2/variant/disney/09c05aab-e3b9-4115-8ae0-d303bbf5de75/compose?format=webp&width=640"
};

type Sample = [id: string, title: string, original: string, year: number, genre: string, additionalOffers?: Offer[]];

function fromProvider(service: string, link: (id: string) => string, titles: Sample[]): Film[] {
  return titles.map(([id, title, original, year, genre, additionalOffers = []]) => ({
    id: `${service}-${id}`, title, original, year, genre, image: sampleArtwork[id],
    offers: [{ service, url: link(id) }, ...additionalOffers],
  }));
}

const samplePriority = new Map([
  ["netflix-81309354", 0],
  ["prime-0RUKC4SBCMVYTLG6SFGLEXLQTV", 1],
  ["disney-328b0ec7-6e50-4ead-aa7f-c8bb92e6f08a", 2],
]);

export const sampleFilms: Film[] = [
  ...fromProvider("netflix", (id) => `https://www.netflix.com/br/title/${id}`, [
    ["82040265", "Ainda Estou Aqui", "I'm Still Here", 2024, "Drama", [
      { service: "globoplay", url: "https://globoplay.globo.com/ainda-estou-aqui/t/rJrXxvJ2s8/" },
    ]],
    ["80183187", "Klaus", "Klaus", 2019, "Animação"],
    ["81309354", "O Projeto Adam", "The Adam Project", 2022, "Ficção científica"],
    ["80230399", "Resgate", "Extraction", 2020, "Ação"],
    ["81444554", "Nimona", "Nimona", 2023, "Animação"],
    ["80200047", "O Menino que Descobriu o Vento", "The Boy Who Harnessed the Wind", 2019, "Drama"],
    ["80218455", "Pinóquio por Guillermo del Toro", "Guillermo del Toro’s Pinocchio", 2022, "Animação"],
  ]),
  ...fromProvider("prime", (id) => `https://www.primevideo.com/-/pt/detail/${id}?tr=br`, [
    ["0GOMWWJZ9N7U3TUWB6XRYSNKPS", "Uma Ideia de Você", "The Idea of You", 2024, "Romance"],
    ["0FC3O0LQUX1IKRA19XD4UKJASF", "Matador de Aluguel", "Road House", 2024, "Ação"],
    ["0RUKC4SBCMVYTLG6SFGLEXLQTV", "Saltburn", "Saltburn", 2023, "Suspense"],
    ["0HU8NSAWO6AEW0DH1RNPMTRGLP", "AIR: A História por Trás do Logo", "Air", 2023, "Drama"],
    ["0G09O3U0SEXYXD3GGQIDZEH32I", "Vermelho, Branco & Sangue Azul", "Red, White & Royal Blue", 2023, "Romance"],
  ]),
  ...fromProvider("disney", (id) => `https://www.disneyplus.com/pt-br/browse/entity-${id}`, [
    ["328b0ec7-6e50-4ead-aa7f-c8bb92e6f08a", "Encanto", "Encanto", 2021, "Animação"],
    ["f28b825f-c207-406b-923a-67f85e6d90e0", "Luca", "Luca", 2021, "Animação"],
    ["280395a4-d5ef-4dd0-bd09-d91c31593d3d", "WALL-E", "WALL-E", 2008, "Ficção científica"],
    ["e8896bfa-1052-41f7-ae2e-00255d77cf05", "Moana: Um Mar de Aventuras", "Moana", 2016, "Aventura"],
    ["8904b1b5-da2c-4ff1-b389-dc81825559fd", "Pantera Negra", "Black Panther", 2018, "Ação"],
    ["5f055dc5-cc07-43f2-839e-bf073b16a823", "Soul", "Soul", 2020, "Animação"],
    ["c29f81d8-8c51-4fe7-bb0c-13f099ad3e90", "Operação Big Hero", "Big Hero 6", 2014, "Aventura"],
  ]),
].sort((left, right) => (samplePriority.get(left.id) ?? samplePriority.size) - (samplePriority.get(right.id) ?? samplePriority.size));

function commonsVideo(path: string, file: string, thumb: number, resolution: number, author: string) {
  const base = "https://upload.wikimedia.org/wikipedia/commons";
  const transcode = `${base}/transcoded/${path}/${file}/${file}`;
  return {
    image: `https://thumb.wikimedia.org/wikipedia/commons/thumb/${path}/${file}/${thumb}px-${file}.jpg`,
    video: {
      url: `${transcode}.${resolution}p.vp9.webm`,
      source: `https://commons.wikimedia.org/wiki/File:${file}`,
      credit: `${author} · Domínio público`,
    },
  };
}

export const freeFilms: Film[] = [
  {
    id: "viagem-a-lua", title: "Viagem à Lua", original: "Le Voyage dans la Lune",
    year: 1902, genre: "Ficção científica", runtime: 13,
    description: "Um grupo de astrônomos embarca numa cápsula lançada por um canhão e parte para explorar a Lua.",
    offers: [],
    ...commonsVideo("6/6d", "Le_Voyage_dans_la_Lune_%281902%29.webm", 960, 480, "Georges Méliès"),
  },
  {
    id: "nosferatu", title: "Nosferatu", original: "Nosferatu, eine Symphonie des Grauens",
    year: 1922, genre: "Terror", runtime: 84,
    description: "Um corretor visita o castelo de um conde e descobre que seu anfitrião esconde um segredo sinistro.",
    offers: [],
    ...commonsVideo("0/02", "Nosferatu_%281922%2C_English_titles_1947%29.webm", 500, 360, "F. W. Murnau"),
  },
  {
    id: "grande-roubo-do-trem", title: "O grande roubo do trem", original: "The Great Train Robbery",
    year: 1903, genre: "Faroeste", runtime: 12,
    description: "Um bando de assaltantes toma um trem e foge com o dinheiro, perseguido por homens da região.",
    offers: [],
    ...commonsVideo("4/42", "The_Great_Train_Robbery_%281903%29_-_yt.webm", 330, 240, "Edwin S. Porter"),
  },
  {
    id: "steamboat-willie", title: "Steamboat Willie", original: "Steamboat Willie",
    year: 1928, genre: "Animação", runtime: 8,
    description: "Mickey trabalha em um barco a vapor e improvisa uma apresentação musical a bordo.",
    offers: [],
    ...commonsVideo("5/5f", "Steamboat_Willie_%281928%29_by_Walt_Disney.webm", 960, 360, "Walt Disney e Ub Iwerks"),
  },
  {
    id: "gabinete-caligari", title: "O gabinete do Dr. Caligari", original: "The Cabinet of Dr. Caligari",
    year: 1920, genre: "Terror", runtime: 75,
    description: "Um hipnotizador chega a uma feira com seu sonâmbulo, e crimes começam a assustar a cidade.",
    offers: [],
    ...commonsVideo("8/88", "The_Cabinet_of_Dr._Caligari_%281920%29.webm", 960, 360, "Robert Wiene"),
  },
  {
    id: "castelo-assombrado", title: "O castelo assombrado", original: "Le Château hanté",
    year: 1897, genre: "Fantasia",
    description: "Aparições e truques de ilusionismo tomam conta de um castelo em um dos primeiros filmes de Méliès.",
    offers: [],
    ...commonsVideo("b/bf", "Le_ch%C3%A2teau_hant%C3%A9_%281897%29.webm", 500, 240, "Georges Méliès"),
  },
];


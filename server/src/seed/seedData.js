require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const Hero = require('../models/Hero.model');
const heroesData = require('./heroesData.json');
const connectDB = require('../config/db');

// Wikipedia page titles for each hero (used to fetch real images)
const WIKI_TITLES = {
  "Marie Curie": "Marie_Curie",
  "Rosalind Franklin": "Rosalind_Franklin",
  "Lise Meitner": "Lise_Meitner",
  "Chien-Shiung Wu": "Chien-Shiung_Wu",
  "Alice Ball": "Alice_Ball",
  "Katherine Johnson": "Katherine_Johnson",
  "Tu Youyou": "Tu_Youyou",
  "Nettie Stevens": "Nettie_Stevens",
  "Cecilia Payne-Gaposchkin": "Cecilia_Payne-Gaposchkin",
  "Hedy Lamarr": "Hedy_Lamarr",
  "Harriet Tubman": "Harriet_Tubman",
  "Rosa Parks": "Rosa_Parks",
  "Wangari Maathai": "Wangari_Maathai",
  "Savitribai Phule": "Savitribai_Phule",
  "Sirimavo Bandaranaike": "Sirimavo_Bandaranaike",
  "Constance Markievicz": "Constance_Markievicz",
  "Leymah Gbowee": "Leymah_Gbowee",
  "Funmilayo Ransome-Kuti": "Funmilayo_Ransome-Kuti",
  "Rigoberta Menchu": "Rigoberta_Menchú",
  "Emily Wilding Davison": "Emily_Davison",
  "Frida Kahlo": "Frida_Kahlo",
  "Zora Neale Hurston": "Zora_Neale_Hurston",
  "Artemisia Gentileschi": "Artemisia_Gentileschi",
  "Virginia Woolf": "Virginia_Woolf",
  "Toni Morrison": "Toni_Morrison",
  "Georgia O'Keeffe": "Georgia_O'Keeffe",
  "Chimamanda Ngozi Adichie": "Chimamanda_Ngozi_Adichie",
  "Louise Bourgeois": "Louise_Bourgeois",
  "Isadora Duncan": "Isadora_Duncan",
  "Miriam Makeba": "Miriam_Makeba",
  "Ada Lovelace": "Ada_Lovelace",
  "Grace Hopper": "Grace_Hopper",
  "Radia Perlman": "Radia_Perlman",
  "Annie Easley": "Annie_Easley",
  "Maryam Mirzakhani": "Maryam_Mirzakhani",
  "Sophie Germain": "Sophie_Germain",
  "Emmy Noether": "Emmy_Noether",
  "Fei-Fei Li": "Fei-Fei_Li",
  "Anita Borg": "Anita_Borg",
  "Sister Mary Kenneth Keller": "Mary_Kenneth_Keller",
  "Wilma Rudolph": "Wilma_Rudolph",
  "Junko Tabei": "Junko_Tabei",
  "Ruth Bader Ginsburg": "Ruth_Bader_Ginsburg",
  "Mary Seacole": "Mary_Seacole",
  "Valentina Tereshkova": "Valentina_Tereshkova",
  "Amelia Earhart": "Amelia_Earhart",
  "Madam C.J. Walker": "Madam_C._J._Walker",
  "Sojourner Truth": "Sojourner_Truth",
  "Sybil Ludington": "Sybil_Ludington",
  "Diana Nyad": "Diana_Nyad",
};

async function fetchWikipediaImage(title) {
  try {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
    const response = await fetch(url);
    if (!response.ok) return null;
    const data = await response.json();
    return data.thumbnail?.source || data.originalimage?.source || null;
  } catch {
    return null;
  }
}

const seedHeroes = async () => {
  try {
    await connectDB();
    await Hero.deleteMany({});
    console.log('🗑️  Cleared existing heroes\n');
    console.log('📸 Fetching real photos from Wikipedia...\n');

    let count = 0;
    for (const heroData of heroesData) {
      const wikiTitle = WIKI_TITLES[heroData.name];
      let portrait = '';

      if (wikiTitle) {
        portrait = await fetchWikipediaImage(wikiTitle);
        if (portrait) {
          console.log(`  📷 ${heroData.name} — photo found`);
        } else {
          console.log(`  ⚠️  ${heroData.name} — no photo, using placeholder`);
        }
      }

      // Fallback placeholder
      if (!portrait) {
        const name = encodeURIComponent(heroData.name);
        portrait = `https://ui-avatars.com/api/?name=${name}&background=ec4899&color=fff&size=400&bold=true`;
      }

      heroData.images = { portrait, banner: '', gallery: [] };

      const hero = new Hero(heroData);
      await hero.save();
      count++;
    }

    console.log(`\n🌸 Successfully seeded ${count} heroes with real photos!`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    process.exit(1);
  }
};

seedHeroes();
